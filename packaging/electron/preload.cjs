/** Exposes file-backed storage to the game; src/persistence/db.ts › setStorageAdapter picks it up. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nativeStorage', {
  get: (key) => ipcRenderer.invoke('storage:get', key),
  set: (key, value) => ipcRenderer.invoke('storage:set', key, value),
});
