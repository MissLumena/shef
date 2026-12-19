const path = require('path');
const fs = require('fs');
const { app, BrowserWindow, ipcMain } = require('electron');

const gameHandler = require('../api/game');
const { createSteam } = require('./steam');

let steam = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadFile(path.join(__dirname, '..', 'public', 'index.html'));
}

function invokeGame(body) {
  return new Promise((resolve) => {
    const req = {
      method: 'POST',
      body,
      headers: { 'x-forwarded-for': 'desktop-local' },
    };
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ ok: this.statusCode >= 200 && this.statusCode < 300, status: this.statusCode, data: payload });
      },
    };
    Promise.resolve(gameHandler(req, res)).catch((error) => {
      resolve({ ok: false, status: 500, data: { error: error.message || 'Desktop game error' } });
    });
  });
}

ipcMain.handle('game:action', (_event, body) => invokeGame(body));

const savePath = () => path.join(app.getPath('userData'), 'save.json');

ipcMain.handle('save:load', () => {
  try {
    const local = fs.readFileSync(savePath(), 'utf8');
    if (!steam?.connected) return JSON.parse(local);

    const cloud = steam.readCloudSave('shef-save.json');
    if (!cloud) return JSON.parse(local);

    const localSave = JSON.parse(local);
    const cloudSave = JSON.parse(cloud);
    return (cloudSave.updatedAt || 0) >= (localSave.updatedAt || 0) ? cloudSave : localSave;
  } catch {
    return null;
  }
});

ipcMain.handle('save:write', (_event, save) => {
  fs.mkdirSync(path.dirname(savePath()), { recursive: true });
  const content = JSON.stringify(save, null, 2);
  fs.writeFileSync(savePath(), content, 'utf8');
  if (steam?.connected) steam.writeCloudSave('shef-save.json', content);
  return true;
});

ipcMain.handle('steam:status', () => ({
  appId: steam?.appId,
  connected: steam?.connected || false,
  error: steam?.error || null,
}));

ipcMain.handle('steam:achievement', (_event, name) => steam?.activateAchievement(name) || false);
ipcMain.handle('steam:achievement:status', (_event, name) => steam?.isAchievementActivated(name) || false);
ipcMain.handle('steam:set-presence', (_event, status) => {
  steam?.setPresence(status);
  return true;
});

ipcMain.handle('steam:record-progress', (_event, progress) => {
  if (!steam?.connected) return false;

  const completed = progress.completed || 0;
  const clean = progress.clean || 0;
  steam.setStat('CASES_COMPLETED', completed);
  steam.setStat('CASES_CLEAN', clean);
  steam.storeStats();

  const result = progress.results || [];
  result.forEach((value, index) => {
    if (value) steam.activateAchievement(`CASE_${index + 1}_${value.toUpperCase()}`);
  });

  if (completed >= 5) steam.activateAchievement('CAMPAIGN_COMPLETED');
  if (clean >= 5) steam.activateAchievement('ALL_CASES_CLEAN');

  return true;
});

app.whenReady().then(() => {
  steam = createSteam(app);
  createWindow();
});
app.on('window-all-closed', () => app.quit());
