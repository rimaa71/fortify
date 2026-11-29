import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { dialog, app } from 'electron';
import { getStreakSummary } from '../db/streaks.repo';
import type { ApiResult, ExportResult, PartnerShare } from '../shared/types';

const ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // Crockford-ish, no I/L/O/U/0/1

function toBase32(bytes: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function fromBase32(input: string): Buffer {
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of input) {
    const index = ALPHABET.indexOf(char);
    if (index === -1) throw new Error('The code contains an invalid character.');
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function checksum(payload: string): string {
  return crypto.createHash('sha256').update(`fortify.v1|${payload}`).digest('hex').slice(0, 8);
}

export function generateShare(displayName: string): PartnerShare {
  const streak = getStreakSummary();
  const now = Date.now();
  const body = {
    n: displayName.trim() || 'A Fortify user',
    cs: streak.days,
    bs: streak.bestDays,
    tr: streak.relapseCount,
    tc: streak.totalCleanDays,
    g: now,
    e: now + 30 * 86_400_000,
  };
  const bodyJson = JSON.stringify(body);
  const full = JSON.stringify({ ...body, k: checksum(bodyJson) });
  const encoded = toBase32(Buffer.from(full, 'utf8'));
  const grouped = encoded.match(/.{1,6}/g)?.join('-') ?? encoded;

  return {
    code: `FORTIFY-${grouped}`,
    displayName: body.n,
    currentStreakDays: body.cs,
    bestStreakDays: body.bs,
    totalRelapses: body.tr,
    totalCleanDays: body.tc,
    generatedAt: body.g,
    expiresAt: body.e,
    signatureValid: true,
  };
}

export function importShare(code: string): ApiResult<PartnerShare> {
  try {
    const cleaned = code.toUpperCase().replace(/[^A-Z0-9-]/g, '').replace(/^FORTIFY-?/, '');
    const compact = cleaned.replace(/-/g, '');
    const json = fromBase32(compact).toString('utf8');
    const parsed = JSON.parse(json) as Record<string, unknown>;
    const { k, ...body } = parsed as { k?: string } & Record<string, unknown>;
    const bodyJson = JSON.stringify(body);
    const valid = typeof k === 'string' && k === checksum(bodyJson);
    if (!valid) return { ok: false, error: 'That code looks damaged or incomplete.' };
    if (typeof body.e === 'number' && body.e < Date.now()) {
      return { ok: false, error: 'That code has expired. Ask for a fresh one.' };
    }
    return {
      ok: true,
      data: {
        code: `FORTIFY-${compact.match(/.{1,6}/g)?.join('-') ?? compact}`,
        displayName: String(body.n ?? 'A Fortify user'),
        currentStreakDays: Number(body.cs ?? 0),
        bestStreakDays: Number(body.bs ?? 0),
        totalRelapses: Number(body.tr ?? 0),
        totalCleanDays: Number(body.tc ?? 0),
        generatedAt: Number(body.g ?? Date.now()),
        expiresAt: Number(body.e ?? Date.now()),
        signatureValid: true,
      },
    };
  } catch (error) {
    return { ok: false, error: 'That does not look like a Fortify progress code.' };
  }
}

export async function exportReport(): Promise<ExportResult> {
  const share = generateShare('A Fortify user');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Fortify progress</title>
<style>
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0b1020; color: #e6ebff; padding: 48px; }
  .card { max-width: 560px; margin: 0 auto; background: #121a33; border: 1px solid #26314f; border-radius: 24px; padding: 32px; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  .muted { color: #9aa7c7; margin: 0 0 24px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .stat { background: #0e1428; border-radius: 16px; padding: 16px; }
  .stat b { display: block; font-size: 28px; }
  .stat span { color: #9aa7c7; font-size: 13px; }
  code { display: block; margin-top: 24px; padding: 12px; background: #0e1428; border-radius: 12px; word-break: break-all; }
  footer { margin-top: 24px; color: #6f7c9c; font-size: 12px; }
</style>
</head>
<body>
  <div class="card">
    <h1>Fortify progress</h1>
    <p class="muted">Shared voluntarily. Numbers only - no journal content, no history.</p>
    <div class="grid">
      <div class="stat"><b>${share.currentStreakDays}</b><span>day streak right now</span></div>
      <div class="stat"><b>${share.bestStreakDays}</b><span>longest streak</span></div>
      <div class="stat"><b>${share.totalCleanDays}</b><span>clean days logged</span></div>
      <div class="stat"><b>${share.totalRelapses}</b><span>resets logged</span></div>
    </div>
    <code>${share.code}</code>
    <footer>Generated ${new Date(share.generatedAt).toLocaleString()} - expires ${new Date(
      share.expiresAt,
    ).toLocaleDateString()}.</footer>
  </div>
</body>
</html>`;

  const result = await dialog.showSaveDialog({
    title: 'Export progress summary',
    defaultPath: path.join(app.getPath('documents'), 'fortify-progress.html'),
    filters: [{ name: 'HTML', extensions: ['html'] }],
  });
  if (result.canceled || !result.filePath) return { ok: false, error: 'cancelled' };
  try {
    fs.writeFileSync(result.filePath, html, 'utf8');
    return { ok: true, path: result.filePath };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}
