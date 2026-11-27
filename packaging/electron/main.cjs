/**
 * Desktop (Steam) shell — skeleton, NOT yet built or verified.
 * Requires: npm i -D electron electron-builder (and steamworks.js for achievements / overlay).
 * Loads the built web game from ../../dist, stores the save in the user-data folder
 * (which Steam Cloud can sync), and never opens external windows.
 */
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { join } = require('node:path');
const fs = require('node:fs');

const savePath = (key) => join(app.getPath('userData'), `${key.replace(/[^a-z0-9-]/gi, '_')}.json`);
ipcMain.handle('storage:get', (_e, key) => (fs.existsSync(savePath(key)) ? JSON.parse(fs.readFileSync(savePath(key), 'utf8')) : undefined));
ipcMain.handle('storage:set', (_e, key, value) => {
  const tmp = savePath(key) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, savePath(key)); // atomic replace: a crash never leaves half a save
});

function create() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 640, backgroundColor: '#2a1a12', autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(({ url }) => (shell.openExternal(url), { action: 'deny' }));
  win.loadFile(join(__dirname, '../../dist/index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
