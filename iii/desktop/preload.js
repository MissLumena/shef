const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('shefDesktop', {
  action: (body) => ipcRenderer.invoke('game:action', body),
  loadSave: () => ipcRenderer.invoke('save:load'),
  writeSave: (save) => ipcRenderer.invoke('save:write', save),
  steamStatus: () => ipcRenderer.invoke('steam:status'),
  activateAchievement: (name) => ipcRenderer.invoke('steam:achievement', name),
  achievementStatus: (name) => ipcRenderer.invoke('steam:achievement:status', name),
  setSteamPresence: (status) => ipcRenderer.invoke('steam:set-presence', status),
  recordSteamProgress: (progress) => ipcRenderer.invoke('steam:record-progress', progress),
});
