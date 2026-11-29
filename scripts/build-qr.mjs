/**
 * Renders the donation QR code at build time so the app never needs a QR
 * library at runtime and never makes a network request.
 *
 * The code is rendered dark-on-white because phone cameras are unreliable at
 * reading inverted codes.
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'src', 'assets');
mkdirSync(outDir, { recursive: true });

const { DONATION } = await import('../electron/shared/donate.ts').catch(async () => {
  // Node cannot import TS directly - fall back to a tiny inline read.
  const fs = await import('node:fs');
  const source = fs.readFileSync(path.join(root, 'electron', 'shared', 'donate.ts'), 'utf8');
  const match = source.match(/address:\s*'([^']+)'/);
  return { DONATION: { address: match?.[1] ?? '' } };
});

if (!DONATION.address) {
  console.error('[fortify] could not read the donation address');
  process.exit(1);
}

await QRCode.toFile(path.join(outDir, 'donate-qr.png'), DONATION.address, {
  errorCorrectionLevel: 'M',
  margin: 1,
  width: 512,
  color: { dark: '#0a0a0a', light: '#ffffff' },
});

console.log(`[fortify] donation QR written for ${DONATION.address}`);
