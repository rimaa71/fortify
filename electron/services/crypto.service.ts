import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { safeStorage } from 'electron';

const ENC_PREFIX = 'enc:v1:';
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;

export function randomSalt(bytes = 16): Buffer {
  return crypto.randomBytes(bytes);
}

export function deriveKeyFromPin(pin: string, salt: Buffer): Buffer {
  return crypto.scryptSync(pin.normalize('NFKC'), salt, 32, SCRYPT_PARAMS);
}

export function hashPin(pin: string, salt: Buffer): string {
  return crypto.scryptSync(pin.normalize('NFKC'), salt, 64, SCRYPT_PARAMS).toString('hex');
}

export function verifyPinHash(pin: string, salt: Buffer, expectedHash: string): boolean {
  const actual = hashPin(pin, salt);
  const a = Buffer.from(actual, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** AES-256-GCM. Output layout: [12-byte IV][16-byte auth tag][ciphertext] */
export function encryptWithKey(plainText: string, key: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ENC_PREFIX + Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptWithKey(payload: string, key: Buffer): string {
  if (!payload.startsWith(ENC_PREFIX)) return payload;
  const raw = Buffer.from(payload.slice(ENC_PREFIX.length), 'base64');
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const data = raw.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

export function isEncrypted(value: string): boolean {
  return value.startsWith(ENC_PREFIX);
}

/**
 * The data-encryption-key (DEK) is random per install. It is protected by
 * either the user's PIN (scrypt -> AES-GCM) or by Windows DPAPI through
 * Electron's safeStorage, which is backed by the logged-in Windows account.
 */
export class KeyStore {
  private readonly file: string;

  constructor(userDataDir: string) {
    this.file = path.join(userDataDir, 'key.bin');
  }

  async available(): Promise<boolean> {
    try {
      return await safeStorage.isAsyncEncryptionAvailable();
    } catch {
      return false;
    }
  }

  async loadWithDpapi(): Promise<Buffer | null> {
    if (!fs.existsSync(this.file)) return null;
    try {
      const raw = fs.readFileSync(this.file);
      const { result, shouldReEncrypt } = await safeStorage.decryptStringAsync(raw);
      const dek = Buffer.from(result, 'base64');
      if (shouldReEncrypt) {
        const rotated = await safeStorage.encryptStringAsync(result);
        fs.writeFileSync(this.file, rotated, { mode: 0o600 });
      }
      return dek;
    } catch {
      return null;
    }
  }

  async saveWithDpapi(dek: Buffer): Promise<boolean> {
    if (!(await this.available())) return false;
    const blob = await safeStorage.encryptStringAsync(dek.toString('base64'));
    fs.writeFileSync(this.file, blob, { mode: 0o600 });
    return true;
  }

  removeDpapiCopy(): void {
    try {
      if (fs.existsSync(this.file)) fs.unlinkSync(this.file);
    } catch {
      /* ignore */
    }
  }
}
