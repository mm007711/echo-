const { app, BrowserWindow } = require('electron');

console.log('Electron app object:', app);
console.log('Electron BrowserWindow:', BrowserWindow);

if (app) {
  app.whenReady().then(() => {
    console.log('App is ready!');
    const win = new BrowserWindow({ width: 800, height: 600 });
    win.loadURL('https://electronjs.org');
    console.log('Window created');
  });
} else {
  console.error('app is undefined!');
}
