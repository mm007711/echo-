# ECHO Narrative Editor

ECHO Narrative Editor 是一个用于游戏开发的视觉化叙事编辑器，基于 React + Vite + Electron 构建。

## 功能特性

- 🎨 可视化节点编辑器，用于创建游戏叙事流程
- ⚡ 基于 React 和 Vite 的快速开发体验
- 🖥️ 使用 Electron 打包为桌面应用程序
- 🎯 实时预览和编辑功能
- 📦 支持导出游戏叙事数据

## 技术栈

- **前端框架**: React 18
- **构建工具**: Vite
- **桌面应用**: Electron
- **样式**: CSS Modules
- **开发工具**: ESLint

## 项目结构

```
echo-editor/
├── src/                    # 源代码目录
│   ├── components/        # React 组件
│   ├── App.jsx           # 主应用组件
│   └── main.jsx          # 应用入口
├── electron/              # Electron 相关文件
│   ├── main.js           # Electron 主进程
│   └── preload.js        # 预加载脚本
├── public/               # 静态资源
└── build/               # 构建配置和图标
```

## 开发指南

### 环境要求

- Node.js 18+ 
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器：

```bash
npm run dev
```

启动 Electron 应用：

```bash
npm start
```

### 构建应用

构建 Web 版本：

```bash
npm run build
```

打包 Electron 应用：

```bash
npm run dist
```

## 项目配置

### Electron 配置

Electron 配置位于 `electron/` 目录：
- `main.js` - Electron 主进程
- `preload.js` - 预加载脚本
- `simple-electron.js` - 简化版 Electron 启动脚本

### 构建配置

- `vite.config.js` - Vite 配置
- `package.json` - 项目配置和脚本
- `electron-builder` - Electron 打包配置

## 许可证

本项目仅供学习和开发使用。

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 联系方式

如有问题或建议，请通过项目 Issues 页面反馈。

---

*基于 React + Vite + Electron 构建*
