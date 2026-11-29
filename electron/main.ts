import path from 'node:path';
import fs from 'node:fs';
import { BrowserWindow, app, globalShortcut, nativeImage, screen, shell } from 'electron';
import { openDatabase } from './db/connection';
import { getSettings } from './db/settings.repo';
import { registerIpcHandlers, setMainWindow, applyDisguise } from './ipc';
import { session } from './services/session.service';
import { scheduleDailyReminder } from './services/notifications.service';
import { registerHotkey, unregisterHotkey } from './services/hotkey.service';
import { createTray, destroyTray } from './services/tray.service';

const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
let mainWindow: BrowserWindow | null = null;
let isQuitting = false;

function windowIcon(): Electron.NativeImage {
  const iconPath = path.join(app.getAppPath(), 'build', 'icon.ico');
  try {
    const image = nativeImage.createFromPath(iconPath);
    if (!image.isEmpty()) return image;
  } catch {
    /* ignore */
  }
  return nativeImage.createEmpty();
}

function createWindow(): BrowserWindow {
  const settings = getSettings();
  const { workAreaSize } = screen.getPrimaryDisplay();
  const width = Math.min(1220, workAreaSize.width - 48);
  const height = Math.min(840, workAreaSize.height - 48);
  // Developer aid: `electron . --demo=learn` opens straight into a screen.
  const demoArg = process.argv.find((arg) => arg.startsWith('--demo='));

  const window = new BrowserWindow({
    width,
    height,
    x: Math.round((workAreaSize.width - width) / 2),
    y: Math.round((workAreaSize.height - height) / 2),
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#0b1020',
    icon: windowIcon(),
    title: settings.disguiseEnabled ? settings.disguiseTitle || 'Notes' : 'Fortify',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      additionalArguments: demoArg ? [demoArg] : [],
    },
  });

  setMainWindow(window);

  window.once('ready-to-show', () => window.show());

  // Developer aid: `electron . --verbose` prints renderer console output.
  if (process.argv.includes('--verbose')) {
    window.webContents.on('console-message', (event) => {
      const params = event as unknown as { message?: string; sourceId?: string; lineNumber?: number };
      console.log(`[renderer] ${params.sourceId}:${params.lineNumber} ${params.message}`);
    });
    window.webContents.on('render-process-gone', (_event, details) => {
      console.log('[renderer] process gone', details.reason);
    });
    window.webContents.on('did-finish-load', () => {
      setTimeout(() => {
        void window.webContents
          .executeJavaScript(
            `(() => {
              const main = document.querySelector('main');
              const wrap = document.querySelector('main > div');
              const cs = wrap ? getComputedStyle(wrap) : null;
              const card = document.querySelector('main .surface');
              const ccs = card ? getComputedStyle(card) : null;
              const r = card ? card.getBoundingClientRect() : null;
              return JSON.stringify({
                wrapOpacity: cs?.opacity,
                wrapTransform: cs?.transform,
                cardOutline: ccs?.outline,
                cardOutlineColor: ccs?.outlineColor,
                cardBorder: ccs?.borderColor,
                cardShadow: ccs?.boxShadow?.slice(0, 80),
                cardRect: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null,
                mainScrollTop: main?.scrollTop,
                bodyBg: getComputedStyle(document.body).backgroundColor,
                mainText: (main?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 140),
                themePill: document.querySelector('header button')?.textContent,
              });
            })()`,
          )
          .then((result) => console.log('[renderer] probe', result))
          .catch((error: unknown) => console.log('[renderer] dom probe failed', String(error)));
      }, 2500);
    });
  }

  // Developer aid: `electron . --capture=shot.png` saves a screenshot of the
  // window itself (no screen recording) and exits.
  const captureArg = process.argv.find((arg) => arg.startsWith('--capture='));
  if (captureArg) {
    const target = captureArg.slice('--capture='.length);
    window.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const image = await window.webContents.capturePage();
          fs.writeFileSync(target, image.toPNG());
        } finally {
          app.exit(0);
        }
      }, 2500);
    });
  }

  window.on('close', (event) => {
    if (!isQuitting && trayActive) {
      event.preventDefault();
      window.hide();
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (DEV_SERVER_URL) {
    void window.loadURL(DEV_SERVER_URL);
  } else {
    void window.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'));
  }

  return window;
}

let trayActive = false;

async function bootstrap(): Promise<void> {
  const userData = app.getPath('userData');
  openDatabase(path.join(userData, 'fortify.db'));
  await session.init(userData);

  registerIpcHandlers();

  mainWindow = createWindow();

  try {
    createTray(
      () => mainWindow,
      () => {
        mainWindow?.show();
        mainWindow?.webContents.send('fortify:urge-hotkey');
      },
    );
    trayActive = true;
  } catch {
    trayActive = false;
  }

  const settings = getSettings();
  if (settings.globalHotkeyEnabled && settings.globalHotkey) {
    registerHotkey(settings.globalHotkey, () => {
      mainWindow?.show();
      mainWindow?.webContents.send('fortify:urge-hotkey');
    });
  }
  scheduleDailyReminder();
  applyDisguise(settings.disguiseEnabled, settings.disguiseTitle);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    void bootstrap();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && !trayActive) app.quit();
  });

  app.on('before-quit', () => {
    isQuitting = true;
    unregisterHotkey();
    globalShortcut.unregisterAll();
    destroyTray();
  });
}
