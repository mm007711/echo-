// 最简单的 Electron 应用
try {
  const { app, BrowserWindow } = require('electron');
  
  console.log('Electron app object:', typeof app);
  console.log('Electron BrowserWindow:', typeof BrowserWindow);
  
  if (app && app.whenReady) {
    app.whenReady().then(() => {
      console.log('App is ready!');
      const win = new BrowserWindow({ width: 800, height: 600 });
      win.loadURL('https://electronjs.org');
      console.log('Window created successfully!');
    });
  } else {
    console.error('Electron API not available. app:', app);
  }
} catch (error) {
  console.error('Error loading Electron:', error);
}
