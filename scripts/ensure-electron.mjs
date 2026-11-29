/**
 * Electron 45 no longer downloads its binary during `npm install` - it ships a
 * separate `install-electron` entry point. This makes sure the runtime exists
 * after a fresh clone so `npm run dev` and `npm run package` just work.
 */
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'node_modules', 'electron', 'dist');
const binary = process.platform === 'win32' ? 'electron.exe' : 'electron';

if (existsSync(path.join(dist, binary))) {
  console.log('[fortify] electron runtime present');
} else {
  const installer = path.join(root, 'node_modules', 'electron', 'install.js');
  if (!existsSync(installer)) {
    console.warn('[fortify] electron package not found - run npm install again');
    process.exit(0);
  }
  console.log('[fortify] downloading the electron runtime...');
  const result = spawnSync(process.execPath, [installer], { stdio: 'inherit', cwd: root });
  if (result.status !== 0) {
    console.warn('[fortify] electron runtime download failed - run `npx install-electron` manually');
  }
}
