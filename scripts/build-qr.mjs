/**
 * Renders the donation QR codes at build time so the app never needs a QR
 * library at runtime and never makes a network request.
 *
 * One code per receiving address: EVM chains share one address, Tron has its
 * own, and Bitcoin has its own. Codes are dark-on-white because phone cameras
 * are unreliable at reading inverted codes.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'src', 'assets');
mkdirSync(outDir, { recursive: true });

const addresses = JSON.parse(
  readFileSync(path.join(root, 'electron', 'shared', 'donate.addresses.json'), 'utf8'),
);

for (const [id, address] of Object.entries(addresses)) {
  if (!address) {
    console.error(`[fortify] missing donation address for ${id}`);
    process.exit(1);
  }
  const file = path.join(outDir, `donate-${id}-qr.png`);
  await QRCode.toFile(file, address, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 512,
    color: { dark: '#0a0a0a', light: '#ffffff' },
  });
  console.log(`[fortify] QR written: ${path.relative(root, file)}`);
}
