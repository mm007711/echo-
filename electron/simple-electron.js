// 最简单的 Electron 主进程文件
// 直接加载开发服务器

// 清除 ELECTRON_RUN_AS_NODE 环境变量
if (process.env.ELECTRON_RUN_AS_NODE) {
  console.log('Clearing ELECTRON_RUN_AS_NODE environment variable');
  delete process.env.ELECTRON_RUN_AS_NODE;
}

const { app, BrowserWindow } = require('electron');
const path = require('path');

console.log('Starting Electron app...');
console.log('ELECTRON_RUN_AS_NODE:', process.env.ELECTRON_RUN_AS_NODE);
console.log('app type:', typeof app);
console.log('BrowserWindow type:', typeof BrowserWindow);

// 检查 Electron API 是否可用
if (!app || !BrowserWindow) {
  console.error('Electron API not available!');
  console.error('app:', app);
  console.error('BrowserWindow:', BrowserWindow);
  process.exit(1);
}

let mainWindow = null;

function createWindow() {
  console.log('Creating browser window...');
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 960,
    minWidth: 1200,
    minHeight: 800,
    backgroundColor: '#111111',
    title: 'ECHO Narrative Editor (Dev)',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  // 总是加载开发服务器
  mainWindow.loadURL('http://localhost:5173');
  console.log('Loading dev server at http://localhost:5173');
  
  // 打开开发者工具
  mainWindow.webContents.openDevTools({ mode: 'detach' });
  
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  console.log('App is ready!');
  createWindow();
  
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

console.log('Electron app setup complete.');
