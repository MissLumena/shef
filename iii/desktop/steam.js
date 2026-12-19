const fs = require('fs');
const path = require('path');

const APP_ID_FILE = 'steam_appid.txt';
const TEST_APP_ID = 480;

function readAppId(app) {
  const envId = Number(process.env.STEAM_APP_ID);
  if (Number.isInteger(envId) && envId > 0) return envId;

  const candidates = [
    path.join(process.cwd(), APP_ID_FILE),
    path.join(app.getAppPath(), APP_ID_FILE),
    path.join(process.resourcesPath || app.getAppPath(), APP_ID_FILE),
  ];

  for (const candidate of candidates) {
    try {
      const id = Number(fs.readFileSync(candidate, 'utf8').trim());
      if (Number.isInteger(id) && id > 0) return id;
    } catch {}
  }

  return TEST_APP_ID;
}

function createSteam(app) {
  const appId = readAppId(app);
  let client = null;
  let steamworks = null;

  try {
    steamworks = require('steamworks.js');
    client = steamworks.init(appId);
    steamworks.electronEnableSteamOverlay();

    if (client.localplayer) {
      client.localplayer.setRichPresence('steam_display', '#StatusMainMenu');
      client.localplayer.setRichPresence('status', 'В досье');
    }
  } catch (error) {
    return {
      appId,
      connected: false,
      error: error.message,
      activateAchievement: () => false,
      isAchievementActivated: () => false,
      setStat: () => false,
      storeStats: () => false,
      readCloudSave: () => null,
      writeCloudSave: () => false,
      setPresence: () => {},
    };
  }

  return {
    appId,
    connected: true,
    error: null,
    activateAchievement(name) {
      return Boolean(client.achievement?.activate(name));
    },
    isAchievementActivated(name) {
      return Boolean(client.achievement?.isActivated(name));
    },
    setStat(name, value) {
      return Boolean(client.stats?.setInt(name, value));
    },
    storeStats() {
      return Boolean(client.stats?.store());
    },
    readCloudSave(name) {
      if (!client.cloud?.isEnabledForAccount() || !client.cloud?.isEnabledForApp()) return null;
      if (!client.cloud.fileExists(name)) return null;
      return client.cloud.readFile(name);
    },
    writeCloudSave(name, content) {
      if (!client.cloud?.isEnabledForAccount() || !client.cloud?.isEnabledForApp()) return false;
      return Boolean(client.cloud.writeFile(name, content));
    },
    setPresence(status) {
      client.localplayer?.setRichPresence('status', status);
    },
  };
}

module.exports = { createSteam };
