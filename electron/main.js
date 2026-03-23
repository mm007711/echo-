const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

let mainWindow = null;
const isDev = process.env.NODE_ENV === 'development' || !app || !app.isPackaged;

// 项目存储目录
const getProjectsDir = () => {
  const baseDir = app.getPath('userData');
  const projectsDir = path.join(baseDir, 'projects');
  if (!fs.existsSync(projectsDir)) {
    fs.mkdirSync(projectsDir, { recursive: true });
  }
  return projectsDir;
};

// 资源存储目录
const getAssetsDir = () => {
  const baseDir = app.getPath('userData');
  const assetsDir = path.join(baseDir, 'assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }
  return assetsDir;
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 960,
    minWidth: 1200,
    minHeight: 800,
    backgroundColor: '#111111',
    title: 'ECHO Narrative Editor',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function setupIPC() {
  // ==========================================
  // IPC 处理器 - 项目文件管理
  // ==========================================

  ipcMain.handle('project:save', async (event, { projectName, data }) => {
    try {
      const projectId = projectName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const projectPath = path.join(getProjectsDir(), `${projectId}.json`);
      const payload = {
        name: projectName,
        savedAt: new Date().toISOString(),
        ...data,
      };
      fs.writeFileSync(projectPath, JSON.stringify(payload, null, 2), 'utf-8');
      return { ok: true, path: projectPath };
    } catch (err) {
      console.error('项目保存失败:', err);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('project:load', async (event, { projectName }) => {
    try {
      const projectId = projectName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const projectPath = path.join(getProjectsDir(), `${projectId}.json`);
      if (!fs.existsSync(projectPath)) {
        return { ok: false, error: '项目文件不存在' };
      }
      const data = JSON.parse(fs.readFileSync(projectPath, 'utf-8'));
      return { ok: true, data };
    } catch (err) {
      console.error('项目加载失败:', err);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('project:list', async (event) => {
    try {
      const projectsDir = getProjectsDir();
      const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.json'));
      const projects = files.map((f) => {
        const fullPath = path.join(projectsDir, f);
        const stat = fs.statSync(fullPath);
        return {
          name: f.replace(/\.json$/, ''),
          modifiedAt: stat.mtime.toISOString(),
          size: stat.size,
        };
      });
      return { ok: true, projects };
    } catch (err) {
      console.error('项目列表获取失败:', err);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('project:delete', async (event, { projectName }) => {
    try {
      const projectId = projectName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const projectPath = path.join(getProjectsDir(), `${projectId}.json`);
      if (fs.existsSync(projectPath)) {
        fs.unlinkSync(projectPath);
      }
      return { ok: true };
    } catch (err) {
      console.error('项目删除失败:', err);
      return { ok: false, error: err.message };
    }
  });

  // ==========================================
  // IPC 处理器 - 资源管理
  // ==========================================

  ipcMain.handle('file:saveImage', async (event, { filePath }) => {
    try {
      if (!fs.existsSync(filePath)) {
        return { ok: false, error: '文件不存在' };
      }
      const fileName = `img_${Date.now()}_${path.basename(filePath)}`;
      const destPath = path.join(getAssetsDir(), fileName);
      fs.copyFileSync(filePath, destPath);
      return { ok: true, path: destPath, url: `file://${destPath}` };
    } catch (err) {
      console.error('图片保存失败:', err);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('file:saveAudio', async (event, { filePath }) => {
    try {
      if (!fs.existsSync(filePath)) {
        return { ok: false, error: '文件不存在' };
      }
      const fileName = `audio_${Date.now()}_${path.basename(filePath)}`;
      const destPath = path.join(getAssetsDir(), fileName);
      fs.copyFileSync(filePath, destPath);
      return { ok: true, path: destPath, url: `file://${destPath}` };
    } catch (err) {
      console.error('音频保存失败:', err);
      return { ok: false, error: err.message };
    }
  });

  // ==========================================
  // IPC 处理器 - 导出
  // ==========================================

  ipcMain.handle('export:json', async (event, { projectName, data }) => {
    try {
      const fileName = `ECHO_${projectName}_${Date.now()}.json`;
      const exportPath = path.join(os.homedir(), 'Downloads', fileName);
      const payload = {
        format: 'echo-narrative-project',
        exportedAt: new Date().toISOString(),
        ...data,
      };
      fs.writeFileSync(exportPath, JSON.stringify(payload, null, 2), 'utf-8');
      return { ok: true, path: exportPath };
    } catch (err) {
      console.error('JSON 导出失败:', err);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('export:excel', async (event, { projectName, data }) => {
    try {
      const fileName = `ECHO_${projectName}_${Date.now()}.xlsx`;
      const exportPath = path.join(os.homedir(), 'Downloads', fileName);
      // 这里实际调用 XLSX，前端可能已有，这里只提供路径
      console.log('Excel 导出至:', exportPath);
      return { ok: true, path: exportPath };
    } catch (err) {
      console.error('Excel 导出失败:', err);
      return { ok: false, error: err.message };
    }
  });
}

app.whenReady().then(() => {
  setupIPC();
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
