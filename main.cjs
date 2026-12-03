const { app, BrowserWindow, Menu, MenuItem } = require('electron')
const log = require('electron-log/main')
const config = require("./config.json");
const { autoUpdater } = require("electron-updater");
const npmPackage = require("./package.json");

const handleQuickNavigationClick = async (menuItem, focusedWindow, _) => {
  await focusedWindow.loadURL(config.navigation[menuItem.id]);
};

// TODO Debug logging for auto-update, auto-update itself, and default sessionData to be snake-case
// TODO Get auto-update working by packaging locally each time, forcing dev-mode is unnecessary

log.initialize();

autoUpdater.logger = log
autoUpdater.logger.transports.file.level = "info"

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

    const appMenu = Menu.getApplicationMenu();

    // Add quick navigation menu item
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

    // Add about box
    const helpMenu = new MenuItem({
      label: 'Help',
      id: 'help',
      submenu: [
        {
          id: 'version',
          label: `Version: ${npmPackage.version}`,
          enabled: false
        }
      ]
    });
    appMenu.append(helpMenu);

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
  autoUpdater.checkForUpdatesAndNotify();
});

app.on('window-all-closed', () => {
  app.quit();
});

log.info("Session data (inc. logged in account) stored in: " + app.getPath("sessionData"));

