const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');

const PORT = 4173;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

let mainWindow = null;
let staticServer = null;
let backendProcess = null;

function getBrowserDistPath() {
  return path.join(__dirname, '..', 'dist', 'task-manager-portal', 'browser');
}

function createStaticServer(rootDir) {
  return http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(rootDir, safePath === path.sep ? 'index.html' : safePath);

    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        filePath = path.join(rootDir, 'index.html');
      }

      fs.readFile(filePath, (readErr, data) => {
        if (readErr) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
  });
}

function startBackendIfConfigured() {
  const backendCmd = process.env.TASK_MANAGER_BACKEND_CMD;
  if (!backendCmd) {
    return;
  }

  backendProcess = spawn(backendCmd, {
    shell: true,
    cwd: process.env.TASK_MANAGER_BACKEND_CWD || process.cwd(),
    stdio: 'ignore',
    windowsHide: true,
  });

  backendProcess.on('error', (error) => {
    console.error('Backend failed to start:', error.message);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Task Manager Portal',
    icon: path.join(__dirname, '..', 'taskmanager.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadURL(`http://127.0.0.1:${PORT}`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function startApp() {
  const distPath = getBrowserDistPath();
  if (!fs.existsSync(path.join(distPath, 'index.html'))) {
    console.error(`Angular build missing at: ${distPath}`);
    console.error('Run "npm run build" before starting Electron.');
    app.quit();
    return;
  }

  startBackendIfConfigured();

  staticServer = createStaticServer(distPath);
  await new Promise((resolve, reject) => {
    staticServer.once('error', reject);
    staticServer.listen(PORT, '127.0.0.1', resolve);
  });

  createWindow();
}

function shutdown() {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
    backendProcess = null;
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
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', shutdown);
