const { contextBridge, ipcRenderer } = require('electron');

// 安全地检查是否为开发环境
// 在preload脚本中，electron.app可能不可用，所以使用其他方法
const isDev = process.env.NODE_ENV === 'development' || 
              !process.versions.electron || 
              (typeof require('electron').app !== 'undefined' && !require('electron').app.isPackaged);

contextBridge.exposeInMainWorld('api', {
  ping: () => 'pong',
  platform: process.platform,
  isDev: isDev,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },

  // IPC 文件存储接口
  saveProject: (projectName, data) =>
    ipcRenderer.invoke('project:save', { projectName, data }),
  
  loadProject: (projectName) =>
    ipcRenderer.invoke('project:load', { projectName }),
  
  listProjects: () =>
    ipcRenderer.invoke('project:list'),
  
  deleteProject: (projectName) =>
    ipcRenderer.invoke('project:delete', { projectName }),

  saveImage: (filePath) =>
    ipcRenderer.invoke('file:saveImage', { filePath }),
  
  saveAudio: (filePath) =>
    ipcRenderer.invoke('file:saveAudio', { filePath }),

  exportJSON: (projectName, data) =>
    ipcRenderer.invoke('export:json', { projectName, data }),
  
  exportExcel: (projectName, data) =>
    ipcRenderer.invoke('export:excel', { projectName, data }),
});
