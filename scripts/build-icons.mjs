/**
 * Icon pipeline.
 *
 * Source of truth: `build/New/new icon.png` (the artwork shipped with the repo).
 * If that file is missing the script falls back to the procedural flame so the
 * build never breaks.
 *
 * Outputs
 *   build/icon.ico            multi-size Windows icon (16 -> 256)
 *   build/icon.png            512px logo
 *   build/tray.png            32px monochrome tray glyph (white on transparent)
 *   src/assets/fortify-logo.png   256px logo used by the renderer
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(root, 'build');
const assetsDir = path.join(root, 'src', 'assets');
const userSource = path.join(buildDir, 'New', 'new icon.png');

mkdirSync(buildDir, { recursive: true });
mkdirSync(assetsDir, { recursive: true });

/* ------------------------------ ICO writer ------------------------------- */

function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);

  const directory = Buffer.alloc(16 * entries.length);
  let offset = header.length + directory.length;

  entries.forEach((entry, index) => {
    const base = index * 16;
    directory[base] = entry.size >= 256 ? 0 : entry.size;
    directory[base + 1] = entry.size >= 256 ? 0 : entry.size;
    directory[base + 2] = 0;
    directory[base + 3] = 0;
    directory.writeUInt16LE(1, base + 4);
    directory.writeUInt16LE(32, base + 6);
    directory.writeUInt32LE(entry.data.length, base + 8);
    directory.writeUInt32LE(offset, base + 12);
    offset += entry.data.length;
  });

  return Buffer.concat([header, directory, ...entries.map((entry) => entry.data)]);
}

/* --------------------------- Procedural fallback ------------------------- */

function flameSdf(x, y) {
  const tipY = -0.66;
  const baseY = 0.16;
  const t = Math.min(1, Math.max(0, (y - tipY) / (baseY - tipY)));
  const halfWidth = 0.34 * Math.pow(t, 0.7);
  const lean = 0.13 * (1 - t);
  const tip = Math.max(Math.abs(x - lean) - halfWidth, Math.max(tipY - y, y - baseY));
  const disc = Math.hypot(x, y - 0.08) - 0.33;
  return Math.min(tip, disc);
}

async function renderFallbackLogo(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const teal = [38, 163, 150];
  const violet = [139, 92, 246];
  const white = [255, 255, 255];
  const samples = 3;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const x = ((px + (sx + 0.5) / samples) / size) * 2 - 1;
          const y = ((py + (sy + 0.5) / samples) / size) * 2 - 1;
          const plate = Math.hypot(Math.max(Math.abs(x) - 0.52, 0), Math.max(Math.abs(y) - 0.52, 0)) - 0.42;
          const alpha = Math.min(1, Math.max(0, 0.5 - plate * size * 0.09));
          if (alpha <= 0) continue;
          const t = Math.min(1, Math.max(0, (x + y + 2) / 4));
          let color = [
            teal[0] + (violet[0] - teal[0]) * t,
            teal[1] + (violet[1] - teal[1]) * t,
            teal[2] + (violet[2] - teal[2]) * t,
          ];
          const flame = flameSdf(x, y);
          const flameAlpha = Math.min(1, Math.max(0, 0.5 - flame * size * 0.09));
          if (flameAlpha > 0) {
            const core = flameSdf(x * 2.8, (y + 0.14) * 2.8);
            const coreAlpha = Math.min(1, Math.max(0, 0.5 - core * size * 0.2));
            color = coreAlpha > 0 ? color : white;
          }
          r += color[0] * alpha;
          g += color[1] * alpha;
          b += color[2] * alpha;
          a += alpha;
        }
      }
      const total = samples * samples;
      const offset = (py * size + px) * 4;
      if (a > 0) {
        rgba[offset] = Math.round(r / a);
        rgba[offset + 1] = Math.round(g / a);
        rgba[offset + 2] = Math.round(b / a);
        rgba[offset + 3] = Math.round((a / total) * 255);
      }
    }
  }
  return sharp(rgba, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
}

/* --------------------------------- Build --------------------------------- */

const hasUserArt = existsSync(userSource);
const source = hasUserArt ? userSource : null;

async function logoBuffer(size) {
  if (source) {
    return sharp(source)
      .resize(size, size, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer();
  }
  return renderFallbackLogo(size);
}

const sizes = [16, 24, 32, 48, 64, 128, 256];
const entries = [];
for (const size of sizes) {
  entries.push({ size, data: await logoBuffer(size) });
}

writeFileSync(path.join(buildDir, 'icon.ico'), buildIco(entries));
writeFileSync(path.join(buildDir, 'icon.png'), await logoBuffer(512));
writeFileSync(path.join(assetsDir, 'fortify-logo.png'), await logoBuffer(256));

/* Tray glyph: the small figure from the artwork, white on transparent. */
if (source) {
  const { data, info } = await sharp(source).grayscale().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bright = (x, y) => data[y * width + x] > 140;

  // The artwork stacks: figure, then a gap, then the script wordmark.
  // Find the first row of content inside the frame, then walk down until the gap.
  let minY = Infinity;
  for (let y = 40; y < height; y += 1) {
    for (let x = 45; x < width - 45; x += 1) {
      if (bright(x, y)) {
        minY = y;
        break;
      }
    }
    if (minY !== Infinity) break;
  }

  let figureBottom = minY;
  for (let y = minY; y < height; y += 1) {
    let count = 0;
    for (let x = 45; x < width - 45; x += 1) if (bright(x, y)) count += 1;
    if (count === 0) break;
    figureBottom = y;
  }

  let minX = Infinity;
  let maxX = -1;
  for (let y = minY; y <= figureBottom; y += 1) {
    for (let x = 45; x < width - 45; x += 1) {
      if (bright(x, y)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  const pad = 4;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const w = maxX - left + pad;
  const h = figureBottom - top + pad;

  await sharp(source)
    .extract({ left, top, width: w, height: h })
    .grayscale()
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(({ data: px, info }) => {
      const rgba = Buffer.alloc(info.width * info.height * 4);
      for (let i = 0; i < info.width * info.height; i += 1) {
        const v = px[i];
        rgba[i * 4] = 255;
        rgba[i * 4 + 1] = 255;
        rgba[i * 4 + 2] = 255;
        rgba[i * 4 + 3] = v;
      }
      return sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
        .png()
        .toFile(path.join(buildDir, 'tray.png'));
    });
} else {
  writeFileSync(path.join(buildDir, 'tray.png'), await renderFallbackLogo(32));
}

console.log(
  `[fortify] icons written to build/ and src/assets/ (source: ${
    hasUserArt ? 'build/New/new icon.png' : 'procedural fallback'
  })`,
);
