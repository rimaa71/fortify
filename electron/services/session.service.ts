import crypto from 'node:crypto';
import os from 'node:os';
import { getDb } from '../db/connection';
import {
  KeyStore,
  decryptWithKey,
  deriveKeyFromPin,
  encryptWithKey,
  hashPin,
  randomSalt,
  verifyPinHash,
} from './crypto.service';

export interface UserRow {
  id: number;
  mode: 'teen' | 'adult';
  pin_hash: string | null;
  pin_salt: string | null;
  wrapped_dek: string | null;
  why_note: string | null;
  why_updated_at: number | null;
  created_at: number;
  onboarded: number;
}

export class SessionLockedError extends Error {
  constructor() {
    super('The vault is locked.');
    this.name = 'SessionLockedError';
  }
}

/**
 * Owns the encryption lifecycle:
 *  - a random per-install data-encryption-key (DEK)
 *  - the DEK is unwrapped either with the user's PIN (scrypt) or with Windows DPAPI
 *  - all sensitive columns are encrypted with AES-256-GCM before they touch disk
 */
class SessionService {
  private dek: Buffer | null = null;
  private keyStore: KeyStore | null = null;
  private locked = false;
  private deviceSaltCache: Buffer | null = null;

  async init(userDataDir: string): Promise<void> {
    this.keyStore = new KeyStore(userDataDir);
    this.ensureUserRow();

    const row = this.userRow();
    if (row.pin_hash) {
      // A PIN protects the vault: it must be entered before anything is readable.
      this.locked = true;
      this.dek = null;
      return;
    }

    const stored = await this.keyStore.loadWithDpapi();
    if (stored) {
      this.dek = stored;
      this.locked = false;
      return;
    }

    const generated = randomSalt(32);
    this.dek = generated;
    this.locked = false;
    if (!(await this.keyStore.saveWithDpapi(generated))) {
      // DPAPI unavailable (very unusual on Windows) - fall back to a device-bound key.
      this.persistDeviceWrappedDek(generated);
    }
  }

  private ensureUserRow(): void {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE id = 1').get();
    if (existing) return;
    db.prepare(
      `INSERT INTO users (id, mode, created_at, onboarded) VALUES (1, 'adult', ?, 0)`,
    ).run(Date.now());
  }

  userRow(): UserRow {
    const row = getDb()
      .prepare(
        `SELECT id, mode, pin_hash, pin_salt, wrapped_dek, why_note, why_updated_at, created_at, onboarded
         FROM users WHERE id = 1`,
      )
      .get() as UserRow;
    return row;
  }

  private deviceSalt(): Buffer {
    if (!this.deviceSaltCache) {
      const row = getDb()
        .prepare(`SELECT value FROM settings WHERE key = 'device_salt'`)
        .get() as { value: string } | undefined;
      if (row?.value) {
        this.deviceSaltCache = Buffer.from(row.value, 'hex');
      } else {
        this.deviceSaltCache = randomSalt(16);
        getDb()
          .prepare(
            `INSERT INTO settings (key, value) VALUES ('device_salt', ?)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          )
          .run(this.deviceSaltCache.toString('hex'));
      }
    }
    return this.deviceSaltCache;
  }

  private deviceKey(): Buffer {
    return deriveKeyFromPin(
      `${os.hostname()}|${os.userInfo().username}|${this.deviceSalt().toString('hex')}`,
      Buffer.from('fortify-device-salt'),
    );
  }

  private persistDeviceWrappedDek(dek: Buffer): void {
    const wrapped = encryptWithKey(dek.toString('base64'), this.deviceKey());
    getDb()
      .prepare(
        `INSERT INTO settings (key, value) VALUES ('device_wrapped_dek', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      )
      .run(wrapped);
  }

  isLocked(): boolean {
    return this.locked;
  }

  unlock(pin: string): { ok: boolean; error?: string } {
    const row = this.userRow();
    if (!row.pin_hash) {
      return { ok: false, error: 'No PIN is set on this device.' };
    }
    if (!row.pin_salt || !row.wrapped_dek) {
      return { ok: false, error: 'This vault is incomplete and cannot be unlocked with a PIN.' };
    }
    const salt = Buffer.from(row.pin_salt, 'hex');
    if (!verifyPinHash(pin, salt, row.pin_hash)) {
      return { ok: false, error: 'That PIN did not match.' };
    }
    const key = deriveKeyFromPin(pin, salt);
    try {
      const dek = Buffer.from(decryptWithKey(row.wrapped_dek, key), 'base64');
      this.dek = dek;
      this.locked = false;
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not open the vault with that PIN.' };
    }
  }

  lock(): void {
    if (this.userRow().pin_hash) {
      this.dek = null;
      this.locked = true;
    }
  }

  async setPin(pin: string | null): Promise<{ ok: boolean; error?: string }> {
    const db = getDb();
    if (pin === null) {
      if (!this.dek) return { ok: false, error: 'Unlock Fortify first.' };
      const dek = this.dek;
      const saved = (await this.keyStore?.saveWithDpapi(dek)) ?? false;
      if (!saved) this.persistDeviceWrappedDek(dek);
      db.prepare(
        `UPDATE users SET pin_hash = NULL, pin_salt = NULL, wrapped_dek = NULL WHERE id = 1`,
      ).run();
      return { ok: true };
    }

    const trimmed = pin.trim();
    if (!/^\d{4,8}$/.test(trimmed)) {
      return { ok: false, error: 'Choose a PIN between 4 and 8 digits.' };
    }
    if (!this.dek) {
      // First-time PIN: create a DEK and wrap it with the PIN.
      const dek = randomSalt(32);
      const salt = randomSalt(16);
      const key = deriveKeyFromPin(trimmed, salt);
      db.prepare(
        `UPDATE users SET pin_hash = ?, pin_salt = ?, wrapped_dek = ? WHERE id = 1`,
      ).run(hashPin(trimmed, salt), salt.toString('hex'), encryptWithKey(dek.toString('base64'), key));
      this.keyStore?.removeDpapiCopy();
      this.dek = dek;
      this.locked = false;
      return { ok: true };
    }

    const salt = randomSalt(16);
    const key = deriveKeyFromPin(trimmed, salt);
    db.prepare(`UPDATE users SET pin_hash = ?, pin_salt = ?, wrapped_dek = ? WHERE id = 1`).run(
      hashPin(trimmed, salt),
      salt.toString('hex'),
      encryptWithKey(this.dek.toString('base64'), key),
    );
    this.keyStore?.removeDpapiCopy();
    return { ok: true };
  }

  encrypt(plainText: string | null | undefined): string | null {
    if (plainText === null || plainText === undefined || plainText === '') return null;
    if (!this.dek) throw new SessionLockedError();
    return encryptWithKey(plainText, this.dek);
  }

  decrypt(payload: string | null | undefined): string | null {
    if (payload === null || payload === undefined) return null;
    if (!this.dek) throw new SessionLockedError();
    try {
      return decryptWithKey(payload, this.dek);
    } catch {
      return null;
    }
  }

  fingerprint(): string {
    return crypto
      .createHash('sha256')
      .update(this.dek ?? Buffer.alloc(0))
      .digest('hex')
      .slice(0, 12);
  }
}

export const session = new SessionService();
