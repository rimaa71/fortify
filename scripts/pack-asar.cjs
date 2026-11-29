'use strict';

// Packs release\win-unpacked\resources\app.asar from dist + dist-electron + package.json.
//
// Fallback used when electron-builder cannot download the Electron zip:
// app.asar is created with the locally installed Electron runtime
// (node_modules\electron\dist) and the project's production files.
//
// Requires: run with `npm run` from the repo root (node_modules on the
// resolution path), e.g. `node scripts\pack-asar.cjs`.

const path = require('node:path');
const fs = require('node:fs');
const { createPackageFromFiles, listPackage, extractFile } = require('@electron/asar');
const { crawl } = require('@electron/asar/lib/crawlfs');

const root = path.resolve(__dirname, '..');
const src = root;
const dest = path.join(root, 'release', 'win-unpacked', 'resources', 'app.asar');

(async () => {
  const filenames = [];
  const metadata = {};
  for (const pattern of ['dist/**/*', 'dist-electron/**/*']) {
    const [files, meta] = await crawl(path.join(src, pattern), { dot: true });
    filenames.push(...files);
    Object.assign(metadata, meta);
  }
  const bs3 = path.join(src, 'node_modules', 'better-sqlite3');
  if (fs.existsSync(bs3)) {
    const [files, meta] = await crawl(path.join(bs3, '**', '*'), { dot: true });
    filenames.push(...files);
    Object.assign(metadata, meta);
  }
  // App resources: window icon + tray icon. main.ts and tray.service read
  // `app.getAppPath()/build/icon.ico` and `app.getAppPath()/build/tray.png`;
  // electron-builder also puts the `build/` folder inside the asar.
  const buildDir = path.join(src, 'build');
  if (fs.existsSync(buildDir)) {
    const [files, meta] = await crawl(path.join(buildDir, '**', '*'), { dot: true });
    filenames.push(...files);
    Object.assign(metadata, meta);
  }
  const pjPath = path.join(src, 'package.json');
  filenames.push(pjPath);
  metadata[pjPath] = { type: 'file', stat: fs.lstatSync(pjPath) };

  await createPackageFromFiles(src, dest, filenames, metadata);

  const listing = listPackage(dest, { isPack: true }).sort();
  console.log('packed ' + dest);
  console.log('entries: ' + listing.length);
  console.log(listing.slice(0, 10).map((f) => '  ' + f).join('\n'));

  let failed = false;
  for (const entry of ['dist/index.html', 'dist-electron/main.cjs', 'dist-electron/preload.cjs', 'package.json', 'node_modules\\better-sqlite3\\lib\\index.js', 'node_modules\\better-sqlite3\\prebuilds\\win32-x64.node']) {
    const disk = fs.readFileSync(path.join(src, entry));
    const packed = extractFile(dest, entry, false);
    const ok = disk.equals(packed);
    if (!ok) failed = true;
    console.log((ok ? 'OK    ' : 'DIFF  ') + entry + ' (' + disk.length + ' bytes)');
  }
  if (failed) process.exitCode = 1;
})().catch((e) => {
  console.error('pack-asar FAILED:', e);
  process.exit(1);
});
