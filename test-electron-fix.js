// 测试修复 Electron 问题
console.log('Testing Electron fix...');
console.log('Before delete - ELECTRON_RUN_AS_NODE:', process.env.ELECTRON_RUN_AS_NODE);

// 删除环境变量
if (process.env.ELECTRON_RUN_AS_NODE) {
  delete process.env.ELECTRON_RUN_AS_NODE;
}

console.log('After delete - ELECTRON_RUN_AS_NODE:', process.env.ELECTRON_RUN_AS_NODE);

// 尝试 require electron
try {
  const electron = require('electron');
  console.log('require("electron") returned:', typeof electron);
  console.log('Value:', electron);
  
  // 尝试解构
  if (electron && typeof electron === 'object') {
    console.log('Electron has app property:', 'app' in electron);
    console.log('Electron has BrowserWindow property:', 'BrowserWindow' in electron);
    
    const { app, BrowserWindow } = electron;
    console.log('app:', typeof app);
    console.log('BrowserWindow:', typeof BrowserWindow);
  }
} catch (error) {
  console.error('Error:', error);
}

// 检查 process.versions
console.log('process.versions:', Object.keys(process.versions).filter(k => k.includes('electron')));
