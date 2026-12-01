const { app, BrowserWindow, Menu, MenuItem } = require('electron')
const log = require('electron-log/main')
const config = require("./config.json");
const { autoUpdater } = require("electron-updater");
const path = require('node:path');

const handleQuickNavigationClick = async (menuItem, focusedWindow, _) => {
  await focusedWindow.loadURL(config.navigation[menuItem.id]);
};

// TODO Debug logging for auto-update, auto-update itself, and default sessionData to be snake-case
// TODO Get auto-update working by packaging locally each time, forcing dev-mode is unnecessary

log.initialize();

autoUpdater.logger = require("electron-log")
autoUpdater.logger.transports.file.level = "info"
autoUpdater.forceDevUpdateConfig = true
process.env.APPIMAGE = path.join(__dirname, 'dist', `app_name-${app.getVersion()}.AppImage`)
log.info('App starting...');

const createWindow = () => {
  const win = new BrowserWindow({
    width: config.windowWidth,
    height: config.windowHeight,
    show: false,
    icon: 'build/256x256.png',
  });

  // Same behaviour as win.webContents.loadURL(...)
  win.loadURL(config.appUrl);

  win.once('ready-to-show', () => {
    win.setTitle(config.title);

    // Add quick navigation menu item
    const appMenu = Menu.getApplicationMenu();
    const quickNavigationMenuItem = new MenuItem({
      label: 'Quick Navigation',
      id: 'quick-nav',
      submenu: [
        {
          id: 'drive',
          label: 'Drive',
          click: handleQuickNavigationClick,
        },
        {
          id: 'photos',
          label: 'Photos',
          click: handleQuickNavigationClick,
        },
        {
          id: 'keep',
          label: 'Keep',
          click: handleQuickNavigationClick,
        },
        {
          id: 'calendar',
          label: 'Calendar and Tasks',
          click: handleQuickNavigationClick,
        }
      ]
    });
    appMenu.append(quickNavigationMenuItem);
    Menu.setApplicationMenu(appMenu);

    win.show();
  })

  // Load contents of new windows in main window instead.
  // Avoids desktop clutter
  win.webContents.setWindowOpenHandler((details) => {
    win.loadURL(details.url);
    return {action: 'deny'};
  })
}

app.whenReady().then(() => {
  createWindow();
  autoUpdater.checkForUpdates();
});

app.on('window-all-closed', () => {
  app.quit();
});

log.info("Session data (inc. logged in account) stored in: " + app.getPath("sessionData"));

autoUpdater.on('checking-for-update', () => {
  log.info("checking for update...")
});

autoUpdater.on('update-available', (info) => {
  log.info("update available...");
  log.info(info);
});

autoUpdater.on('update-not-available', (info) => {
  log.info("update not available...");
  log.info(info);
});

autoUpdater.on('error', (err) => {
  log.info("update error...");
  log.info(err);
});

autoUpdater.on('download-progress', (progressObj) => {
  log.info("downloading...");
  log.info(progressObj.percent);
});

autoUpdater.on('update-downloaded', (info) => {
  log.info("progress...");
  autoUpdater.quitAndInstall();
});

