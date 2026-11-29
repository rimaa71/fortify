import path from 'node:path';
import { app, Tray, Menu, nativeImage, type BrowserWindow } from 'electron';

let tray: Tray | null = null;

function trayIcon(): Electron.NativeImage {
  const candidates = [
    path.join(app.getAppPath(), 'build', 'tray.png'),
    path.join(process.resourcesPath ?? '', 'build', 'tray.png'),
  ];
  for (const candidate of candidates) {
    try {
      const image = nativeImage.createFromPath(candidate);
      if (!image.isEmpty()) return image.resize({ width: 16, height: 16 });
    } catch {
      /* ignore */
    }
  }
  return nativeImage.createEmpty();
}

export function createTray(getWindow: () => BrowserWindow | null, onUrge: () => void): void {
  if (tray) return;
  try {
    tray = new Tray(trayIcon());
    tray.setToolTip('Fortify');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Open Fortify', click: () => getWindow()?.show() },
        { label: "I'm having an urge", click: () => onUrge() },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ]),
    );
    tray.on('click', () => getWindow()?.show());
  } catch {
    tray = null;
  }
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
