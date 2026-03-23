console.log('Checking Electron environment...');
console.log('ELECTRON_RUN_AS_NODE:', process.env.ELECTRON_RUN_AS_NODE);
console.log('NODE_ENV:', process.env.NODE_ENV);

// 尝试 require electron
try {
  const electron = require('electron');
  console.log('require("electron") returned:', typeof electron);
  console.log('Is string?', typeof electron === 'string');
  console.log('Value:', electron);
  
  if (typeof electron === 'string') {
    console.log('Electron is returning a string (path), not API object');
    console.log('This usually happens when ELECTRON_RUN_AS_NODE=1 is set');
  }
} catch (error) {
  console.error('Error requiring electron:', error);
}

// 检查是否在 Electron 环境中
console.log('process.versions.electron:', process.versions.electron);
console.log('process.type:', process.type);
console.log('process.argv:', process.argv);
