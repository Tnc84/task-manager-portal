const { app, BrowserWindow, shell, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./config');
const { BackendLauncher } = require('./backend-launcher');
const { createStaticServer, listen } = require('./static-server');

let config = null;
let mainWindow = null;
let staticServer = null;
let backendLauncher = null;

function createWindow() {
  const { window: windowConfig, frontend } = config;

  mainWindow = new BrowserWindow({
    width: windowConfig.width,
    height: windowConfig.height,
    minWidth: windowConfig.minWidth,
    minHeight: windowConfig.minHeight,
    title: windowConfig.title,
    icon: windowConfig.iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadURL(`http://${frontend.host}:${frontend.port}`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function startApp() {
  try {
    config = loadConfig();
  } catch (error) {
    dialog.showErrorBox('Invalid config', error.message);
    app.quit();
    return;
  }

  if (!fs.existsSync(path.join(config.frontend.distPath, 'index.html'))) {
    dialog.showErrorBox(
      'Frontend missing',
      'Angular build not found. Run "npm run build" before starting Electron.'
    );
    app.quit();
    return;
  }

  backendLauncher = new BackendLauncher(config.backend);
  const backendResult = await backendLauncher.ensureRunning();

  if (!backendResult.ok) {
    let message = 'Backend failed to start.';
    if (backendResult.reason === 'missing-root') {
      message = `Cannot find Task Manager API at:\n${backendResult.root}\n\nUpdate electron/backend.config.json (use an absolute path).`;
    } else if (backendResult.reason === 'missing-python') {
      message = `Python venv not found in:\n${backendResult.root}\\${backendResult.pythonRelativePath}`;
    } else if (backendResult.reason === 'unhealthy') {
      message = `API did not become ready on ${backendResult.url}`;
      if (backendResult.details) {
        message += `\n\n${backendResult.details}`;
      }
    }
    dialog.showErrorBox('Backend error', message);
    app.quit();
    return;
  }

  staticServer = createStaticServer(config.frontend.distPath);
  await listen(staticServer, config.frontend.host, config.frontend.port);
  createWindow();
}

function shutdown() {
  if (backendLauncher) {
    backendLauncher.stop();
    backendLauncher = null;
  }

  if (staticServer) {
    staticServer.close();
    staticServer = null;
  }
}

app.whenReady().then(startApp);

app.on('window-all-closed', () => {
  shutdown();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0 && config) {
    createWindow();
  }
});

app.on('before-quit', shutdown);
