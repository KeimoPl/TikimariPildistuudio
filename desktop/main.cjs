const { app, BrowserWindow, protocol, session } = require('electron');
const path = require('node:path');

const origin = 'tikimari://studio';

protocol.registerSchemesAsPrivileged([{
  scheme: 'tikimari',
  privileges: { standard: true, secure: true, supportFetchAPI: true },
}]);

app.whenReady().then(() => {
  protocol.registerSource('tikimari', {
    routes: [{
      match: { host: 'studio' },
      source: { type: 'directory', root: path.join(app.getAppPath(), 'dist') },
    }],
  });

  session.defaultSession.setPermissionRequestHandler((contents, permission, callback) => {
    const studio = contents?.getURL().startsWith(origin + '/');
    callback(studio && ['clipboard-sanitized-write', 'clipboard-read'].includes(permission));
  });

  const window = new BrowserWindow({
    width: 1360,
    height: 960,
    minWidth: 580,
    minHeight: 560,
    backgroundColor: '#f6f4ee',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#fffefa', symbolColor: '#24543c', height: 42 },
    autoHideMenuBar: true,
    icon: path.join(app.getAppPath(), 'dist', 'company-logo.png'),
  });

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (![`${origin}/studio.html`, `${origin}/old.html`].includes(url)) event.preventDefault();
  });
  window.loadURL(`${origin}/studio.html`);
});

app.on('window-all-closed', () => app.quit());

