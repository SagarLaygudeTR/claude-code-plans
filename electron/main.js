const { app, BrowserWindow, shell, utilityProcess } = require('electron');
const path = require('path');

const isDev = process.env.NODE_ENV === 'development';
let mainWindow;
let nextServer;

function createWindow() {
  const isMac = process.platform === 'darwin';

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 16 } : undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  const url = 'http://localhost:3090';
  mainWindow.loadURL(url);

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startNextServer() {
  return new Promise((resolve, reject) => {
    if (isDev) {
      // In dev mode, Next.js server is started separately via concurrently
      resolve();
      return;
    }

    // Production: run Next.js standalone server directly
    const isPackaged = app.isPackaged;
    // asar is disabled, so files are in the app folder
    const basePath = isPackaged
      ? path.join(process.resourcesPath, 'app', '.next', 'standalone')
      : path.join(__dirname, '..', '.next', 'standalone');

    const serverPath = path.join(basePath, 'server.js');

    // Set required env vars for standalone server
    const env = {
      ...process.env,
      PORT: '3090',
      HOSTNAME: 'localhost',
    };

    // Use Electron's utilityProcess to run the server
    nextServer = utilityProcess.fork(serverPath, [], {
      cwd: basePath,
      env,
      stdio: 'pipe',
    });

    nextServer.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`Next.js: ${output}`);
      if (output.includes('Ready') || output.includes('started server') || output.includes('Listening')) {
        resolve();
      }
    });

    nextServer.stderr.on('data', (data) => {
      console.error(`Next.js error: ${data}`);
    });

    nextServer.on('spawn', () => {
      console.log('Next.js server process spawned');
    });

    nextServer.on('exit', (code) => {
      console.log(`Next.js server exited with code ${code}`);
    });

    // Active polling - much faster than waiting for stdout
    const pollServer = async () => {
      const http = require('http');
      for (let i = 0; i < 50; i++) {  // 50 attempts = 5 seconds max
        try {
          await new Promise((res, rej) => {
            const req = http.get('http://localhost:3090', (response) => {
              if (response.statusCode === 200 || response.statusCode === 304) {
                res(true);
              } else {
                rej(new Error('Not ready'));
              }
            });
            req.on('error', rej);
            req.setTimeout(100, () => { req.destroy(); rej(new Error('timeout')); });
          });
          console.log('Next.js server ready via polling');
          resolve();
          return;
        } catch {
          await new Promise(r => setTimeout(r, 100));
        }
      }
      console.log('Server polling timeout, proceeding anyway');
      resolve();
    };

    // Start polling after a short delay to let server initialize
    setTimeout(pollServer, 500);
  });
}

app.whenReady().then(async () => {
  try {
    await startNextServer();
    createWindow();
  } catch (err) {
    console.error('Failed to start app:', err);
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (nextServer) {
    nextServer.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (nextServer) {
    nextServer.kill();
  }
});
