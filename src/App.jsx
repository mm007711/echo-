import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  createContext,
  useContext,
} from 'react';
import * as ReactDOM from 'react-dom';
import { Toolbar } from './components/Toolbar';
import { DBManagerModal, BackgroundPickerModal, StatsModal, CanvasSettingsModal, HelpModal } from './components/Modals';
import { InspectorPanel } from './components/InspectorPanel';
import { DialogueNode, ConditionNode, ActionNode, StickyNode, ImageNode, AudioNode } from './components/Nodes';

// ==========================================
// 🎯 任务进度与优化清单
// ==========================================
// - [x] 分析需求并创建检查清单
// - [x] 检查节点渲染优化（虚拟化）
// - [x] 检查自动保存频率和手动保存按钮
// - [x] 检查搜索性能优化
// - [ ] 检查工具栏分组
// - [ ] 检查属性面板滚动优化
// - [ ] 检查响应式设计
// - [ ] 检查加载状态和进度指示
// - [ ] 检查错误提示改进
// - [ ] 检查撤销/重做历史显示
// - [ ] 检查批量操作功能
// - [ ] 检查拖拽优化
// - [ ] 检查快捷键扩展
// - [ ] 检查试玩模式断点调试
// - [ ] 检查试玩历史回溯
// - [ ] 检查性能监控
// - [ ] 检查版本控制
// - [x] 检查冲突检测
// - [ ] 检查数据验证
// - [ ] 汇总检查结果

window.React = React;
window.ReactDOM = ReactDOM;

// ==========================================
// 🧰 全局配置与游戏数据库
// ==========================================

const APP_VERSION = '6.0.0-Ultimate-Final-Integrated';
const BUILD_ID = Date.now();
const FULL_VERSION = `${APP_VERSION}.${BUILD_ID}`;

const initialGameDB = {
  characters: [
    { id: 'c1', name: '许默', color: '#2F4F4F' },
    { id: 'c2', name: '虞念', color: '#C71585' },
    { id: 'c3', name: '林凌依', color: '#D2691E' },
    { id: 'c4', name: '孟星时', color: '#B8860B' },
    { id: 'c5', name: '苏妫婳', color: '#8B0000' },
    { id: 'c6', name: '系统选项', color: '#4169E1' },
  ],
  tags: [
    { id: 't1', name: '理智极低', color: '#8B0000' },
    { id: 't2', name: '隐藏检定', color: '#4B0082' },
    { id: 't3', name: '胃病发作', color: '#556B2F' },
    { id: 't4', name: '开心', color: '#2E8B57' },
  ],
};

const GameDBContext = createContext();
window.GameDBContext = GameDBContext;

// ==========================================
// 🧰 Helpers & Globals
// ==========================================

const injectGlobalStyles = () => {
  if (document.getElementById('echo-global-styles')) return;
  const style = document.createElement('style');
  style.id = 'echo-global-styles';
  style.innerHTML = `
    * { box-sizing: border-box; }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: #1a1a1a; }
    ::-webkit-scrollbar-thumb { background: #444; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #666; }
    .echo-input:focus, .echo-select:focus, .echo-textarea:focus { 
      outline: none;
      border-color: #FFD700 !important;
      box-shadow: 0 0 0 2px rgba(255, 215, 0, 0.2);
    }
    .echo-kbd { 
      display: inline-block;
      padding: 3px 6px;
      font-size: 10px;
      line-height: 10px;
      color: #ccc;
      vertical-align: middle;
      background-color: #333;
      border: 1px solid #444;
      border-radius: 4px;
      box-shadow: inset 0 -1px 0 #222;
    }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @keyframes pulse {
      0% { opacity: 0.55; transform: translateY(0); }
      50% { opacity: 1; transform: translateY(-2px); }
      100% { opacity: 0.55; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
};

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const cloneFlowState = (nextNodes, nextEdges) => ({
  nodes: JSON.parse(JSON.stringify(nextNodes)),
  edges: JSON.parse(JSON.stringify(nextEdges)),
});

const sanitizeSheetName = (name) =>
  (name || 'Sheet1').replace(/[\\/?*[\]:]/g, '_').slice(0, 31) || 'Sheet1';

const sanitizeProjectName = (name) =>
  (name || 'Main_Story').replace(/[\\/:*?"<>|]/g, '_').trim() || 'Main_Story';

const PRESET_COLORS = {
  虞念: '#C71585',
  许默: '#2F4F4F',
  林凌依: '#D2691E',
  孟星时: '#B8860B',
  苏妫婳: '#8B0000',
  系统选项: '#4169E1',
};

const getHashColor = (str) => {
  let hash = 0;
  const s = String(str || '未知');
  for (let i = 0; i < s.length; i++) {
    hash = s.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return '#' + '00000'.substring(0, 6 - c.length) + c;
};

// ==========================================
// 📊 Performance Statistics Helpers
// ==========================================

const calculateGraphStats = (nodes, edges) => {
  const stats = {
    totalNodes: nodes.length,
    dialogueNodes: nodes.filter(n => n.type === 'dialogue').length,
    conditionNodes: nodes.filter(n => n.type === 'condition').length,
    actionNodes: nodes.filter(n => n.type === 'action').length,
    imageNodes: nodes.filter(n => n.type === 'image').length,
    audioNodes: nodes.filter(n => n.type === 'audio').length,
    stickyNodes: nodes.filter(n => n.type === 'sticky').length,
    totalEdges: edges.length,
    startNodes: nodes.filter(n => n.type === 'dialogue' && n.data.isStart).length,
  };

  // Calculate branches (auto + choice edges)
  stats.autoEdges = edges.filter(e => e.data?.type === 'auto' || !e.data?.type).length;
  stats.choiceEdges = edges.filter(e => e.data?.type === 'choice').length;
  stats.branchCount = stats.choiceEdges;

  // Calculate graph depth using BFS
  const adjMap = {};
  nodes.forEach(n => (adjMap[n.id] = []));
  edges.forEach(e => {
    if (!adjMap[e.source]) adjMap[e.source] = [];
    adjMap[e.source].push(e.target);
  });

  let maxDepth = 0;
  const startNodeIds = nodes.filter(n => n.type === 'dialogue' && n.data.isStart).map(n => n.id);

  const bfs = (startId) => {
    const visited = new Set();
    const queue = [[startId, 0]];
    let depth = 0;

    while (queue.length > 0) {
      const [nodeId, currentDepth] = queue.shift();
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);
      depth = Math.max(depth, currentDepth);

      (adjMap[nodeId] || []).forEach(targetId => {
        if (!visited.has(targetId)) queue.push([targetId, currentDepth + 1]);
      });
    }
    return depth;
  };

  startNodeIds.forEach(startId => {
    maxDepth = Math.max(maxDepth, bfs(startId));
  });

  stats.graphDepth = maxDepth;
  stats.avgBranchFactor = stats.totalNodes > 0 ? (stats.totalEdges / stats.totalNodes).toFixed(2) : 0;

  return stats;
};

const resolveSpeakerColor = (speaker, speakerColor, gameDB) => {
  const charConfig = gameDB?.characters?.find((c) => c.name === speaker);
  return charConfig?.color || speakerColor || PRESET_COLORS[speaker] || getHashColor(speaker || '未知');
};
window.resolveSpeakerColor = resolveSpeakerColor;

const generateNextCustomId = (nodes, prefix = 'N') => {
  const nums = nodes
    .map((n) => {
      const raw = n?.data?.customId || '';
      const match = String(raw).match(/\d+$/);
      return match ? Number(match[0]) : 0;
    })
    .filter((n) => Number.isFinite(n) && n > 0);

  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
};

const generateNextAssetCustomId = (nodes, type = 'free') => {
  let prefix = 'AS';
  if (type === 'background') prefix = 'BG';
  if (type === 'portrait') prefix = 'PT';
  if (type === 'audio') prefix = 'BGM';

  const nums = nodes
    .map((n) => {
      const raw = n?.data?.customId || '';
      if (!String(raw).startsWith(prefix)) return 0;
      const match = String(raw).match(/\d+$/);
      return match ? Number(match[0]) : 0;
    })
    .filter((n) => Number.isFinite(n) && n > 0);

  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
};

const getNodeDisplayId = (node) => node?.data?.customId || node?.id || '';

const getHandleStyle = ({
  selected = false,
  color = '#aaa',
  size = 14,
  borderColor = 'rgba(255,255,255,0.85)',
  glow = true,
  extra = {},
} = {}) => ({
  width: size,
  height: size,
  background: color,
  border: `2px solid ${borderColor}`,
  boxShadow: glow
    ? selected
      ? `0 0 0 4px ${color}33, 0 0 14px ${color}`
      : `0 0 8px ${color}55`
    : 'none',
  transition: 'all 0.18s ease',
  ...extra,
});

window.getHandleStyle = getHandleStyle;

const resolveAssetNodeByRef = (nodes, refValue, expectedType) => {
  if (!refValue) return null;
  const ref = String(refValue).trim();
  if (!ref) return null;

  let found = nodes.find((n) => n.id === ref && n.type === expectedType);
  if (found) return found;

  found = nodes.find(
    (n) => n.type === expectedType && String(n?.data?.customId || '').trim() === ref
  );
  if (found) return found;

  return null;
};

const resolveAssetInternalId = (nodes, refValue, expectedType) => {
  const node = resolveAssetNodeByRef(nodes, refValue, expectedType);
  return node ? node.id : '';
};

const resolveAssetRefForExport = (nodes, refValue, expectedType) => {
  const assetNode = resolveAssetNodeByRef(nodes, refValue, expectedType);
  if (!assetNode) return refValue || '';
  return assetNode.data.customId || assetNode.id;
};

const parseBooleanLike = (value) => {
  if (typeof value === 'boolean') return value;
  const str = String(value ?? '').trim().toLowerCase();
  return ['true', '1', 'yes', 'y', '是'].includes(str);
};

const parseNumberLike = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const parseStatesCell = (value) => {
  if (!value && value !== 0) return [];
  return String(value)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
};

const parseFlowTypeLabel = (value) => {
  const str = String(value || '').trim();
  if (!str) return 'choice';
  if (str.includes('普通') || str.toLowerCase() === 'auto') return 'auto';
  return 'choice';
};

const buildCustomIdMap = (nodes) => {
  const map = new Map();
  nodes.forEach((node) => {
    const key = node?.data?.customId;
    if (key) map.set(String(key).trim(), node.id);
  });
  return map;
};

const SAFE_GLOBALS = {
  Math,
  Number,
  String,
  Boolean,
  Array,
  JSON,
  parseInt,
  parseFloat,
  isNaN,
};

const createExecutionScope = (vars) => {
  return new Proxy(
    {},
    {
      has: () => true,
      get: (_, key) => {
        if (key in SAFE_GLOBALS) return SAFE_GLOBALS[key];
        return vars[key];
      },
      set: (_, key, value) => {
        vars[key] = value;
        return true;
      },
    }
  );
};

const evaluateConditionExpr = (expr, vars) => {
  const code = String(expr || '').trim();
  if (!code) return true;
  const scope = createExecutionScope(vars);
  const fn = new Function('scope', `with(scope){ return !!(${code}); }`);
  return !!fn(scope);
};

const executeActionExpr = (expr, vars) => {
  const code = String(expr || '').trim();
  if (!code) return { ok: true, error: null };
  try {
    const scope = createExecutionScope(vars);
    const fn = new Function('scope', `with(scope){ ${code}; return true; }`);
    fn(scope);
    return { ok: true, error: null };
  } catch (err) {
    console.warn('动作表达式执行失败:', expr, err);
    return { ok: false, error: err };
  }
};

const cloneVars = (obj) => JSON.parse(JSON.stringify(obj || {}));

const validateConditionExpr = (expr, sampleVars = {}) => {
  const code = String(expr || '').trim();
  if (!code) return { ok: true, error: null };
  try {
    const vars = cloneVars(sampleVars);
    const scope = createExecutionScope(vars);
    const fn = new Function('scope', `with(scope){ return !!(${code}); }`);
    fn(scope);
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err };
  }
};

const validateActionExpr = (expr, sampleVars = {}) => {
  const code = String(expr || '').trim();
  if (!code) return { ok: true, error: null };
  try {
    const vars = cloneVars(sampleVars);
    const scope = createExecutionScope(vars);
    const fn = new Function('scope', `with(scope){ ${code}; return true; }`);
    fn(scope);
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err };
  }
};

const formatExprError = (err) => {
  if (!err) return '';
  const msg = err.message || String(err);
  // 添加修复建议
  let suggestion = '';
  if (msg.includes('is not defined')) {
    const varMatch = msg.match(/(\w+) is not defined/);
    if (varMatch) suggestion = `💡 提示: 变量 "${varMatch[1]}" 未定义，请检查拼写或在初始化中添加`;
  } else if (msg.includes('Unexpected token')) {
    suggestion = '💡 提示: 表达式语法错误，检查是否缺少括号、运算符或引号';
  } else if (msg.includes('Cannot read properties')) {
    suggestion = '💡 提示: 尝试访问未定义的属性，请检查对象是否存在';
  } else if (msg.includes('is not a function')) {
    suggestion = '💡 提示: 该变量不是函数，请检查类型';
  }
  return `${msg}${suggestion ? '\n' + suggestion : ''}`;
};

const inferVarType = (value) => {
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  return 'string';
};

const varsObjectToList = (obj) => {
  const source = obj && typeof obj === 'object' ? obj : {};
  return Object.entries(source).map(([key, value]) => ({
    key,
    type: inferVarType(value),
    value:
      typeof value === 'boolean'
        ? value
        : typeof value === 'number'
        ? String(value)
        : String(value ?? ''),
  }));
};

const varsListToObject = (list) => {
  const result = {};
  (list || []).forEach((item) => {
    const key = String(item.key || '').trim();
    if (!key) return;

    if (item.type === 'boolean') {
      result[key] = Boolean(item.value === true || item.value === 'true');
    } else if (item.type === 'number') {
      const n = Number(item.value);
      result[key] = Number.isFinite(n) ? n : 0;
    } else {
      result[key] = String(item.value ?? '');
    }
  });
  return result;
};

const validateVarName = (name) => {
  const key = String(name || '').trim();
  if (!key) return { ok: false, error: '变量名不能为空' };
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
    return { ok: false, error: '变量名只能使用英文、数字、下划线，且不能以数字开头' };
  }
  return { ok: true, error: '' };
};

// ==========================================
// 🏭 数据生成器
// ==========================================

const createDialogueData = (overrides = {}) => ({
  customId: '',
  speaker: '许默',
  speakerColor: '#2F4F4F',
  text: '新台词...',
  emotion: '',
  states: [],
  condition: '',
  effect: '',
  isStart: false,
  backgroundAssetId: '',
  portraitAssetId: '',
  bgmAssetId: '',
  portraitPosition: 'right',
  portraitScale: 1,
  backgroundDarkness: 0.45,
  ...overrides,
});

const createStickyData = (overrides = {}) => ({
  customId: '',
  title: '灵感便签',
  text: '在这里记录设定...',
  ...overrides,
});

const createImageData = (overrides = {}) => ({
  customId: '',
  title: '未命名资源',
  url: '',
  assetType: 'free',
  ...overrides,
});

const createAudioData = (overrides = {}) => ({
  customId: '',
  title: '未命名音频',
  url: '',
  loop: true,
  volume: 0.7,
  ...overrides,
});

const createConditionData = (overrides = {}) => ({
  customId: '',
  conditionExpr: 'Player_HP > 0',
  title: '条件判断',
  ...overrides,
});

const createActionData = (overrides = {}) => ({
  customId: '',
  actionExpr: 'Favorability += 10',
  title: '执行操作',
  ...overrides,
});

// ==========================================
// 🎨 视觉配置与标准化
// ==========================================

const getEdgeTypeLabel = (flowType) => (flowType === 'auto' ? '普通连线' : '选择连线');

const getEdgeVisualConfig = (flowType = 'choice', sourceHandle = null) => {
  if (flowType === 'auto') {
    return {
      style: { stroke: '#8fc7ff', strokeWidth: 2.4 },
      labelStyle: { fill: '#8fc7ff', fontWeight: 700 },
      markerEnd: { type: 'arrowclosed', color: '#8fc7ff' },
    };
  }
  if (sourceHandle === 'true') {
    return {
      style: { stroke: '#00FF00', strokeWidth: 2.4 },
      labelStyle: { fill: '#00FF00', fontWeight: 700 },
      markerEnd: { type: 'arrowclosed', color: '#00FF00' },
    };
  }
  if (sourceHandle === 'false') {
    return {
      style: { stroke: '#FF4444', strokeWidth: 2.4 },
      labelStyle: { fill: '#FF4444', fontWeight: 700 },
      markerEnd: { type: 'arrowclosed', color: '#FF4444' },
    };
  }
  return {
    style: { stroke: '#FFD700', strokeWidth: 2.4 },
    labelStyle: { fill: '#FFD700', fontWeight: 700 },
    markerEnd: { type: 'arrowclosed', color: '#FFD700' },
  };
};

const normalizeNode = (node) => {
  const fallbackCustomId = node?.data?.customId || '';

  if (node.type === 'dialogue') {
    const data = createDialogueData({
      customId: fallbackCustomId,
      ...(node.data || {}),
    });
    if (!data.speakerColor) {
      data.speakerColor = PRESET_COLORS[data.speaker] || getHashColor(data.speaker);
    }
    return { ...node, data };
  }

  if (node.type === 'sticky') {
    return {
      ...node,
      data: createStickyData({
        customId: fallbackCustomId,
        ...(node.data || {}),
      }),
    };
  }

  if (node.type === 'image') {
    return {
      ...node,
      data: createImageData({
        customId: fallbackCustomId,
        ...(node.data || {}),
      }),
    };
  }

  if (node.type === 'audio') {
    return {
      ...node,
      data: createAudioData({
        customId: fallbackCustomId,
        ...(node.data || {}),
      }),
    };
  }

  if (node.type === 'condition') {
    return {
      ...node,
      data: createConditionData({
        customId: fallbackCustomId,
        ...(node.data || {}),
      }),
    };
  }

  if (node.type === 'action') {
    return {
      ...node,
      data: createActionData({
        customId: fallbackCustomId,
        ...(node.data || {}),
      }),
    };
  }

  return node;
};

const normalizeEdge = (edge) => {
  const flowType = edge?.data?.flowType || 'choice';
  const visuals = getEdgeVisualConfig(flowType, edge.sourceHandle);

  let defaultLabel = '新选项';
  if (edge.sourceHandle === 'true') defaultLabel = '是 (True)';
  else if (edge.sourceHandle === 'false') defaultLabel = '否 (False)';
  else if (flowType === 'auto') defaultLabel = '继续';

  return {
    ...edge,
    label: edge.label || defaultLabel,
    data: { ...edge.data, flowType },
    ...visuals,
  };
};

// ==========================================
// 🧩 共享组件
// ==========================================

const InlineEditField = ({
  as = 'input',
  value,
  onChange,
  onBlur,
  onCancel,
  style,
  placeholder,
}) => {
  const commonProps = {
    className: 'nodrag nopan nowheel echo-input',
    autoFocus: true,
    value,
    placeholder,
    style,
    onChange: (e) => onChange(e.target.value),
    onBlur,
    onKeyDown: (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
      if (as !== 'textarea' && e.key === 'Enter') {
        e.preventDefault();
        onBlur();
      }
      if (as === 'textarea' && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        onBlur();
      }
    },
  };
  return as === 'textarea' ? <textarea {...commonProps} /> : <input {...commonProps} />;
};

window.InlineEditField = InlineEditField;

const nodeTypes = {
  dialogue: DialogueNode,
  sticky: StickyNode,
  image: ImageNode,
  audio: AudioNode,
  condition: ConditionNode,
  action: ActionNode,
};

// ==========================================
// ⚙️ 主画布系统
// ==========================================

function FlowCanvas() {
  const {
    ReactFlow: ReactFlowCmp,
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    Background,
    Controls,
    MiniMap,
    useReactFlow,
  } = window.ReactFlow;

  const XLSX = window.XLSX;
  const dagreGraph = useMemo(() => (window.dagre ? new window.dagre.graphlib.Graph() : null), []);
  const { gameDB, setGameDB } = useContext(GameDBContext);

  const [fileList, setFileList] = useState(
    () => JSON.parse(localStorage.getItem('echo_file_list')) || ['Main_Story']
  );
  const [currentFile, setCurrentFile] = useState(
    () => localStorage.getItem('echo_current_file') || 'Main_Story'
  );

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [edgeMenu, setEdgeMenu] = useState(null);
  const [inlineEdit, setInlineEdit] = useState({ nodeId: null, field: '', value: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResultCount, setSearchResultCount] = useState(0);
  const [saveStatus, setSaveStatus] = useState('hidden'); // 'hidden' | 'saving' | 'saved' | 'error'
  const [importProgress, setImportProgress] = useState({ isLoading: false, percent: 0, message: '' });
  const [lastSaveTime, setLastSaveTime] = useState(Date.now());
  const [isSceneTransitioning, setIsSceneTransitioning] = useState(false);
  const [toolbarMenuOpen, setToolbarMenuOpen] = useState(null); // 'nodes' | 'assets' | 'export' | null
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [nodeIdConflict, setNodeIdConflict] = useState(null); // { nodeId, customId, conflictingNodeIds }
  const [isCanvasSettingsOpen, setIsCanvasSettingsOpen] = useState(false);
  const [sceneInputMode, setSceneInputMode] = useState(null); // 'create' | 'rename' | null
  const [sceneInputValue, setSceneInputValue] = useState('');

  // Canvas customization settings
  const [canvasSettings, setCanvasSettings] = useState(() => {
    const saved = localStorage.getItem('echo_canvas_settings');
    return saved ? JSON.parse(saved) : {
      backgroundColor: '#0a0e27',
      gridShow: true,
      gridSize: 20,
      gridOpacity: 0.1,
      theme: 'dark', // 'dark' | 'light' | 'purple'
      zoomSpeed: 1,
      nodeTransparency: 1,
    };
  });

  // Scene background images
  const [sceneBackgrounds, setSceneBackgrounds] = useState(() => {
    const saved = localStorage.getItem('echo_scene_backgrounds');
    return saved ? JSON.parse(saved) : {}; // { sceneFileName: { imagePath, opacity, blur } }
  });
  const [isBackgroundPickerOpen, setIsBackgroundPickerOpen] = useState(false);

  // New feature states
  const [isStatsOpen, setIsStatsOpen] = useState(false); // Performance stats panel
  const [hoveredNodeId, setHoveredNodeId] = useState(null); // Quick preview tooltip
  const [selectedNodeIds, setSelectedNodeIds] = useState(new Set()); // Multi-select editing
  const [multiSelectMode, setMultiSelectMode] = useState(false); // Ctrl held down

  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const historyIndexRef = useRef(-1);
  const currentFileRef = useRef(currentFile);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playNodeId, setPlayNodeId] = useState(null);
  const [playHistory, setPlayHistory] = useState([]);
  const [showPlayLog, setShowPlayLog] = useState(false);

  const [isDBManagerOpen, setIsDBManagerOpen] = useState(false);
  const [dbTab, setDbTab] = useState('chars');

  const [runtimeVars, setRuntimeVars] = useState({});
  const [showVarPanel, setShowVarPanel] = useState(true);
  const [varDraftText, setVarDraftText] = useState('{\n  "HP": 100,\n  "Favorability": 0,\n  "HasKey": false\n}');
  const [runtimeExprError, setRuntimeExprError] = useState('');
  const [varEditorMode, setVarEditorMode] = useState('visual');
  const [varList, setVarList] = useState(() => {
    try {
      const parsed = JSON.parse('{\n  "HP": 100,\n  "Favorability": 0,\n  "HasKey": false\n}');
      return varsObjectToList(parsed);
    } catch {
      return [];
    }
  });
  const [varEditorError, setVarEditorError] = useState('');

  const reactFlowWrapper = useRef(null);
  const importInputRef = useRef(null);
  const excelImportInputRef = useRef(null);
  const assetImportInputRef = useRef(null);
  const bgmRef = useRef(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedNodeId) || null, [nodes, selectedNodeId]);
  const selectedEdge = useMemo(() => edges.find((e) => e.id === selectedEdgeId) || null, [edges, selectedEdgeId]);
  const imageAssets = useMemo(() => nodes.filter((n) => n.type === 'image' && n.data?.url), [nodes]);
  const audioAssets = useMemo(() => nodes.filter((n) => n.type === 'audio' && n.data?.url), [nodes]);
  const backgroundAssets = useMemo(() => imageAssets.filter((n) => n.data?.assetType !== 'portrait'), [imageAssets]);
  const portraitAssets = useMemo(() => imageAssets.filter((n) => n.data?.assetType !== 'background'), [imageAssets]);

  useEffect(() => {
    injectGlobalStyles();
  }, []);

  useEffect(() => {
    currentFileRef.current = currentFile;
    historyIndexRef.current = historyIndex;
  }, [currentFile, historyIndex]);

  const ensureCustomIds = useCallback((loadedNodes) => {
    const used = new Set(loadedNodes.map((n) => n?.data?.customId).filter(Boolean));
    let counter = 1;
    return loadedNodes.map((node) => {
      if (node?.data?.customId) return node;

      let nextId = '';
      while (!nextId || used.has(nextId)) {
        nextId = `N${String(counter).padStart(3, '0')}`;
        counter += 1;
      }
      used.add(nextId);

      return {
        ...node,
        data: {
          ...node.data,
          customId: nextId,
        },
      };
    });
  }, []);

  useEffect(() => {
    const rawNodes = localStorage.getItem(`echo_nodes_${currentFile}`);
    const rawEdges = localStorage.getItem(`echo_edges_${currentFile}`);

    const loadedNodesRaw = rawNodes
      ? JSON.parse(rawNodes).map(normalizeNode)
      : [
          {
            id: '1',
            type: 'dialogue',
            position: { x: 250, y: 50 },
            data: createDialogueData({
              customId: 'N001',
              isStart: true,
              speaker: gameDB.characters[0]?.name || '许默',
              speakerColor: resolveSpeakerColor(
                gameDB.characters[0]?.name || '许默',
                gameDB.characters[0]?.color || '#2F4F4F',
                gameDB
              ),
              text: '你好，这是一个新剧本！',
            }),
          },
        ];

    const loadedNodes = ensureCustomIds(loadedNodesRaw);
    const loadedEdges = rawEdges ? JSON.parse(rawEdges).map(normalizeEdge) : [];

    setNodes(loadedNodes);
    setEdges(loadedEdges);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setInlineEdit({ nodeId: null, field: '', value: '' });
    setIsPlaying(false);
    setEdgeMenu(null);
    localStorage.setItem('echo_current_file', currentFile);

    const initSnap = cloneFlowState(loadedNodes, loadedEdges);
    setHistory([initSnap]);
    setHistoryIndex(0);
    historyIndexRef.current = 0;
  }, [currentFile, gameDB, ensureCustomIds]);

  // 自动保存 nodes/edges（带状态指示）
  useEffect(() => {
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(`echo_nodes_${currentFileRef.current}`, JSON.stringify(nodes));
        localStorage.setItem(`echo_edges_${currentFileRef.current}`, JSON.stringify(edges));
        setSaveStatus('saved');
        setLastSaveTime(Date.now());
        // 2 秒后隐藏保存成功提示
        const hideTimer = setTimeout(() => {
          setSaveStatus('hidden');
        }, 2000);
        return () => clearTimeout(hideTimer);
      } catch (err) {
        console.error('保存失败:', err);
        setSaveStatus('error');
      }
    }, 2000); // 2s debounce - 进一步优化性能，减少CPU占用
    return () => clearTimeout(timer);
  }, [nodes, edges]);

  useEffect(() => {
    localStorage.setItem('echo_file_list', JSON.stringify(fileList));
  }, [fileList]);

  useEffect(() => {
    localStorage.setItem('echo_game_db', JSON.stringify(gameDB));
  }, [gameDB]);

  // Apply canvas settings
  useEffect(() => {
    // Update CSS for canvas background
    let styleEl = document.getElementById('echo-canvas-settings');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'echo-canvas-settings';
      document.head.appendChild(styleEl);
    }
    
    const gridBgImage = canvasSettings.gridShow 
      ? `linear-gradient(rgba(255,255,255,${canvasSettings.gridOpacity}) 1px, transparent 1px),
         linear-gradient(90deg, rgba(255,255,255,${canvasSettings.gridOpacity}) 1px, transparent 1px)`
      : 'none';
    const gridBgSize = `${canvasSettings.gridSize}px ${canvasSettings.gridSize}px`;
    
    styleEl.innerHTML = `
      .react-flow__wrapper {
        background-color: transparent !important;
        background-image: none !important;
      }

      .react-flow__renderer {
        background-color: transparent !important;
      }

      .echo-canvas-grid {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        background-image: ${gridBgImage};
        background-size: ${gridBgSize};
      }

      .react-flow__node {
        opacity: ${canvasSettings.nodeTransparency};
      }
    `;
  }, [canvasSettings]);

  // Save scene backgrounds
  useEffect(() => {
    localStorage.setItem('echo_scene_backgrounds', JSON.stringify(sceneBackgrounds));
  }, [sceneBackgrounds]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(varDraftText || '{}');
      setVarList(varsObjectToList(parsed));
    } catch {}
  }, []);

  const syncVarDraftTextFromList = useCallback((nextList) => {
    try {
      const obj = varsListToObject(nextList);
      setVarDraftText(JSON.stringify(obj, null, 2));
      setVarEditorError('');
      return true;
    } catch (err) {
      setVarEditorError(err.message || String(err));
      return false;
    }
  }, []);

  const syncVarListFromDraftText = useCallback((text) => {
    try {
      const parsed = JSON.parse(text || '{}');
      const nextList = varsObjectToList(parsed);
      setVarList(nextList);
      setVarEditorError('');
      return true;
    } catch (err) {
      setVarEditorError(err.message || String(err));
      return false;
    }
  }, []);

  const takeSnapshot = useCallback((nextNodes, nextEdges) => {
    setHistory((prev) => {
      const currIdx = historyIndexRef.current;
      let nextHistory = prev.slice(0, currIdx + 1);
      nextHistory.push(cloneFlowState(nextNodes, nextEdges));
      if (nextHistory.length > 50) nextHistory = nextHistory.slice(nextHistory.length - 50);
      const nextIdx = nextHistory.length - 1;
      historyIndexRef.current = nextIdx;
      setHistoryIndex(nextIdx);
      return nextHistory;
    });
  }, []);

  // 撤销 (Undo)
  const undo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      const prevIdx = historyIndexRef.current - 1;
      historyIndexRef.current = prevIdx;
      setHistoryIndex(prevIdx);
      const snapshot = history[prevIdx];
      if (snapshot) {
        setNodes(snapshot.nodes);
        setEdges(snapshot.edges);
      }
    }
  }, [history]);

  // 重做 (Redo)
  const redo = useCallback(() => {
    if (historyIndexRef.current < history.length - 1) {
      const nextIdx = historyIndexRef.current + 1;
      historyIndexRef.current = nextIdx;
      setHistoryIndex(nextIdx);
      const snapshot = history[nextIdx];
      if (snapshot) {
        setNodes(snapshot.nodes);
        setEdges(snapshot.edges);
      }
    }
  }, [history]);

  const resetRuntimeVarsFromDraft = useCallback(() => {
    try {
      const parsed = JSON.parse(varDraftText || '{}');
      const safeObj = parsed && typeof parsed === 'object' ? parsed : {};
      setRuntimeVars(safeObj);
      setVarList(varsObjectToList(safeObj));
      setVarEditorError('');
      return true;
    } catch (err) {
      setVarEditorError(err.message || String(err));
      alert(`变量初始化 JSON 格式错误：${err.message}`);
      return false;
    }
  }, [varDraftText]);

  const applyNodeSideEffects = useCallback((node, currentVars) => {
    const nextVars = cloneVars(currentVars);
    if (!node) return nextVars;

    if (node.type === 'dialogue') {
      if (node.data?.effect) {
        const res = executeActionExpr(node.data.effect, nextVars);
        if (!res.ok) {
          setRuntimeExprError(
            `节点 ${node.data?.customId || node.id} 的 Effect 执行失败：${formatExprError(res.error)}`
          );
        }
      }
    } else if (node.type === 'action') {
      if (node.data?.actionExpr) {
        const res = executeActionExpr(node.data.actionExpr, nextVars);
        if (!res.ok) {
          setRuntimeExprError(
            `节点 ${node.data?.customId || node.id} 的 Action 执行失败：${formatExprError(res.error)}`
          );
        }
      }
    }

    return nextVars;
  }, []);

  const canEnterDialogueNode = useCallback((node, vars) => {
    if (!node || node.type !== 'dialogue') return true;
    const cond = String(node.data?.condition || '').trim();
    if (!cond) return true;

    try {
      return evaluateConditionExpr(cond, cloneVars(vars));
    } catch (err) {
      setRuntimeExprError(
        `节点 ${node.data?.customId || node.id} 的 Condition 判定失败：${formatExprError(err)}`
      );
      return false;
    }
  }, []);

  const advanceFromNode = useCallback(
    (startNodeId, varsSnapshot) => {
      let currentId = startNodeId;
      let nextVars = cloneVars(varsSnapshot);
      let guard = 0;

      while (currentId && guard < 1000) {
        guard += 1;
        const node = nodes.find((n) => n.id === currentId);
        if (!node) return { nextNodeId: null, nextVars };

        if (node.type === 'dialogue') {
          if (!canEnterDialogueNode(node, nextVars)) {
            const autoOut = edges
              .filter((e) => e.source === node.id)
              .find((e) => (e.data?.flowType || 'choice') === 'auto');
            if (!autoOut) return { nextNodeId: null, nextVars };
            currentId = autoOut.target;
            continue;
          }

          nextVars = applyNodeSideEffects(node, nextVars);
          return { nextNodeId: node.id, nextVars };
        }

        if (node.type === 'action') {
          nextVars = applyNodeSideEffects(node, nextVars);
          const out = edges.find((e) => e.source === node.id);
          currentId = out ? out.target : null;
          continue;
        }

        if (node.type === 'condition') {
          let result = false;
          try {
            result = evaluateConditionExpr(node.data?.conditionExpr, cloneVars(nextVars));
          } catch (err) {
            setRuntimeExprError(
              `节点 ${node.data?.customId || node.id} 的条件表达式执行失败：${formatExprError(err)}`
            );
            result = false;
          }
          const branch = edges.find(
            (e) => e.source === node.id && e.sourceHandle === (result ? 'true' : 'false')
          );
          currentId = branch ? branch.target : null;
          continue;
        }

        const out = edges.find((e) => e.source === node.id);
        currentId = out ? out.target : null;
      }

      return { nextNodeId: null, nextVars };
    },
    [nodes, edges, canEnterDialogueNode, applyNodeSideEffects]
  );

  // ⭐ 手动保存数据
  const manualSave = useCallback(() => {
    try {
      setSaveStatus('saving');
      localStorage.setItem(`echo_nodes_${currentFileRef.current}`, JSON.stringify(nodes));
      localStorage.setItem(`echo_edges_${currentFileRef.current}`, JSON.stringify(edges));
      setSaveStatus('saved');
      setLastSaveTime(Date.now());
      // 显示成功提示2秒后隐藏
      setTimeout(() => { setSaveStatus('hidden'); }, 2500);
    } catch (err) {
      console.error('手动保存失败:', err);
      setSaveStatus('error');
      alert('❌ 保存失败: ' + (err.message || '未知错误'));
    }
  }, [nodes, edges]);

  // ⭐ 重试保存
  const retrySave = useCallback(() => {
    manualSave();
  }, [manualSave]);

  const deleteSelectedElement = useCallback(() => {
    let newNodes = nodes;
    let newEdges = edges;

    if (selectedNodeId) {
      const node = nodes.find(n => n.id === selectedNodeId);
      const customId = node?.data?.customId || selectedNodeId;
      const nodeTypeEmoji = node?.type === 'dialogue' ? '💬' : node?.type === 'condition' ? '🤔' : node?.type === 'action' ? '⚙️' : '📌';
      
      if (!window.confirm(`⚠️ 确定要删除 ${nodeTypeEmoji} 节点 #${customId} 吗？此操作不可恢复。`)) return;
      
      newNodes = nodes.filter((n) => n.id !== selectedNodeId);
      newEdges = edges.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId);
      setSelectedNodeId(null);
    } else if (selectedEdgeId) {
      const edge = edges.find(e => e.id === selectedEdgeId);
      if (!window.confirm(`⚠️ 确定要删除连线吗？\n标签: "${edge?.label || ''}"`)) return;
      
      newEdges = edges.filter((e) => e.id !== selectedEdgeId);
      setSelectedEdgeId(null);
    } else {
      return;
    }

    setNodes(newNodes);
    setEdges(newEdges);
    setInlineEdit({ nodeId: null, field: '', value: '' });
    takeSnapshot(newNodes, newEdges);
  }, [nodes, edges, selectedNodeId, selectedEdgeId, takeSnapshot]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const cmdOrCtrl = navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? e.metaKey : e.ctrlKey;

      // Track Ctrl/Cmd for multi-select
      if (e.key === 'Control' || e.key === 'Meta') {
        setMultiSelectMode(true);
      }

      if (cmdOrCtrl && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (historyIndexRef.current > 0) {
          const s = history[historyIndexRef.current - 1];
          setNodes(s.nodes.map(normalizeNode));
          setEdges(s.edges.map(normalizeEdge));
          setHistoryIndex(historyIndexRef.current - 1);
          historyIndexRef.current -= 1;
        }
      } else if ((cmdOrCtrl && e.key.toLowerCase() === 'y') || (cmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        if (historyIndexRef.current < history.length - 1) {
          const s = history[historyIndexRef.current + 1];
          setNodes(s.nodes.map(normalizeNode));
          setEdges(s.edges.map(normalizeEdge));
          setHistoryIndex(historyIndexRef.current + 1);
          historyIndexRef.current += 1;
        }
      } else if (cmdOrCtrl && e.key.toLowerCase() === 'd' && selectedNode) {
        e.preventDefault();
        const newNode = {
          ...JSON.parse(JSON.stringify(selectedNode)),
          id: createId(),
          position: {
            x: selectedNode.position.x + 50,
            y: selectedNode.position.y + 50,
          },
          selected: false,
          data: {
            ...selectedNode.data,
            customId:
              selectedNode.type === 'image'
                ? generateNextAssetCustomId(nodes, selectedNode.data?.assetType || 'background')
                : selectedNode.type === 'audio'
                ? generateNextAssetCustomId(nodes, 'audio')
                : generateNextCustomId(nodes, 'N'),
            isStart: false,
          },
        };
        const newNodes = [...nodes, normalizeNode(newNode)];
        setNodes(newNodes);
        setSelectedNodeId(newNode.id);
        setSelectedEdgeId(null);
        takeSnapshot(newNodes, edges);
      } else if (cmdOrCtrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        alert('💾 数据已自动保存至浏览器缓存！');
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && (selectedNodeId || selectedEdgeId)) {
        e.preventDefault();
        deleteSelectedElement();
      } else if (!cmdOrCtrl && !e.shiftKey && /^[1-7]$/.test(e.key)) {
        // ⌨️ Keyboard quick access: 1-7 to create nodes
        e.preventDefault();
        const nodeTypeMap = {
          '1': 'dialogue',
          '2': 'condition',
          '3': 'action',
          '4': 'image',
          '5': 'audio',
          '6': 'sticky',
        };
        
        const nodeType = nodeTypeMap[e.key];
        if (nodeType) {
          const getRandomPos = () => ({
            x: 100 + Math.random() * 400,
            y: 100 + Math.random() * 300,
          });
          
          let nodeData = {};
          if (nodeType === 'dialogue') {
            nodeData = { speaker: '', text: '', customId: generateNextCustomId(nodes), isStart: false };
          } else if (nodeType === 'condition') {
            nodeData = { conditionExpr: '', customId: generateNextCustomId(nodes) };
          } else if (nodeType === 'action') {
            nodeData = { actionExpr: '', customId: generateNextCustomId(nodes) };
          } else if (nodeType === 'image') {
            nodeData = { assetType: 'background', url: '', customId: generateNextAssetCustomId(nodes, 'background') };
          } else if (nodeType === 'audio') {
            nodeData = { url: '', customId: generateNextAssetCustomId(nodes, 'audio') };
          } else if (nodeType === 'sticky') {
            nodeData = { title: '', text: '', customId: generateNextCustomId(nodes) };
          }
          
          const newNode = {
            id: createId(),
            type: nodeType,
            position: getRandomPos(),
            data: nodeData,
          };
          
          setNodes([...nodes, normalizeNode(newNode)]);
        }
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'Control' || e.key === 'Meta') {
        setMultiSelectMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [history, nodes, edges, selectedNode, selectedNodeId, selectedEdgeId, deleteSelectedElement, takeSnapshot, normalizeNode]);

  const handleCreateFile = useCallback(() => {
    setSceneInputMode('create');
    setSceneInputValue(`Scene_${fileList.length + 1}`);
  }, [fileList.length]);

  const handleManualSave = () => {
    try {
      localStorage.setItem(`echo_nodes_${currentFile}`, JSON.stringify(nodes));
      localStorage.setItem(`echo_edges_${currentFile}`, JSON.stringify(edges));
      setSaveStatus('saved');
      setLastSaveTime(Date.now());
      setTimeout(() => { setSaveStatus('hidden'); }, 2000);
      alert('✅ 场景已手动保存！');
    } catch (err) {
      alert(`❌ 保存失败: ${err.message}`);
    }
  };

  const handleRenameFile = useCallback(() => {
    setSceneInputMode('rename');
    setSceneInputValue(currentFile);
  }, [currentFile]);

  const submitSceneInput = useCallback(() => {
    const rawName = String(sceneInputValue || '').trim();
    if (!rawName) {
      alert('❌ 名称不能为空');
      return;
    }

    const safeName = sanitizeProjectName(rawName);

    if (!safeName) {
      alert('❌ 名称无效');
      return;
    }

    if (sceneInputMode === 'create') {
      if (fileList.includes(safeName)) {
        alert('❌ 该场景名称已存在！');
        return;
      }

      const starterNode = normalizeNode({
        id: createId(),
        type: 'dialogue',
        position: { x: 250, y: 80 },
        data: createDialogueData({
          customId: 'N001',
          isStart: true,
          speaker: gameDB.characters[0]?.name || '许默',
          speakerColor: resolveSpeakerColor(
            gameDB.characters[0]?.name || '许默',
            gameDB.characters[0]?.color || '#2F4F4F',
            gameDB
          ),
          text: '新的场景开始了...',
        }),
      });

      try {
        localStorage.setItem(`echo_nodes_${safeName}`, JSON.stringify([starterNode]));
        localStorage.setItem(`echo_edges_${safeName}`, JSON.stringify([]));

        setFileList((prev) => [...prev, safeName]);
        setCurrentFile(safeName);
        setSceneInputMode(null);
        setSceneInputValue('');
      } catch (err) {
        console.error('新建场景失败:', err);
        alert(`❌ 新建场景失败: ${err.message}`);
      }

      return;
    }

    if (sceneInputMode === 'rename') {
      if (safeName === currentFile) {
        setSceneInputMode(null);
        setSceneInputValue('');
        return;
      }

      if (fileList.includes(safeName)) {
        alert('❌ 该场景名称已存在！');
        return;
      }

      try {
        const oldNodes = localStorage.getItem(`echo_nodes_${currentFile}`);
        const oldEdges = localStorage.getItem(`echo_edges_${currentFile}`);

        if (oldNodes !== null) localStorage.setItem(`echo_nodes_${safeName}`, oldNodes);
        if (oldEdges !== null) localStorage.setItem(`echo_edges_${safeName}`, oldEdges);

        localStorage.removeItem(`echo_nodes_${currentFile}`);
        localStorage.removeItem(`echo_edges_${currentFile}`);

        setSceneBackgrounds((prev) => {
          const next = { ...prev };
          if (next[currentFile]) {
            next[safeName] = next[currentFile];
            delete next[currentFile];
          }
          return next;
        });

        setFileList((prev) => prev.map((f) => (f === currentFile ? safeName : f)));
        setCurrentFile(safeName);
        setSceneInputMode(null);
        setSceneInputValue('');
      } catch (err) {
        console.error('重命名失败:', err);
        alert(`❌ 重命名失败: ${err.message}`);
      }
    }
  }, [sceneInputMode, sceneInputValue, fileList, gameDB, currentFile]);

  const cancelSceneInput = useCallback(() => {
    setSceneInputMode(null);
    setSceneInputValue('');
  }, []);

  const handleDeleteFile = useCallback(() => {
    if (fileList.length <= 1) {
      alert('❌ 必须保留至少一个场景！');
      return;
    }

    if (!window.confirm(`⚠️ 确定要彻底删除场景 "${currentFile}" 吗？此操作不可恢复！`)) {
      return;
    }

    const newList = fileList.filter((f) => f !== currentFile);

    localStorage.removeItem(`echo_nodes_${currentFile}`);
    localStorage.removeItem(`echo_edges_${currentFile}`);

    setSceneBackgrounds((prev) => {
      const next = { ...prev };
      delete next[currentFile];
      return next;
    });

    setFileList(newList);
    setCurrentFile(newList[0]);
  }, [fileList, currentFile]);

  const applyImportedProject = useCallback(
    (payload, fallbackName) => {
      const nextNodes = ensureCustomIds(
        (Array.isArray(payload?.nodes) ? payload.nodes : []).map(normalizeNode)
      );
      const nextEdges = (Array.isArray(payload?.edges) ? payload.edges : []).map(normalizeEdge);
      const importedName = sanitizeProjectName(payload?.fileName || fallbackName || `Imported_${Date.now()}`);

      localStorage.setItem(`echo_nodes_${importedName}`, JSON.stringify(nextNodes));
      localStorage.setItem(`echo_edges_${importedName}`, JSON.stringify(nextEdges));
      setFileList((prev) => (prev.includes(importedName) ? prev : [...prev, importedName]));

      if (importedName === currentFile) {
        setNodes(nextNodes);
        setEdges(nextEdges);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setHistory([cloneFlowState(nextNodes, nextEdges)]);
        setHistoryIndex(0);
        historyIndexRef.current = 0;
      }
      setCurrentFile(importedName);
    },
    [currentFile, ensureCustomIds]
  );

  const readJsonFile = useCallback(
    async (file) => {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      if (parsed?.gameDB) {
        setGameDB(parsed.gameDB);
      }
      applyImportedProject(parsed, file.name.replace(/\.json$/i, ''));
    },
    [applyImportedProject, setGameDB]
  );

  const exportProjectAsJson = useCallback(() => {
    const payload = {
      format: 'echo-narrative-project',
      version: FULL_VERSION,
      fileName: currentFile,
      exportedAt: new Date().toISOString(),
      gameDB,
      nodes,
      edges,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ECHO_${sanitizeProjectName(currentFile)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [currentFile, gameDB, nodes, edges]);

  const saveLocalFile = useCallback(async (file) => {
    try {
      if (file.type.startsWith('image/') || file.type.startsWith('audio/')) {
        return URL.createObjectURL(file);
      }
    } catch (err) {
      console.error('文件保存失败:', err);
    }
    return null;
  }, []);

  const importAssetFile = useCallback(
    async (file, dropPosition = null) => {
      if (!file) return;

      if (!file.type.startsWith('image/') && !file.type.startsWith('audio/')) {
        alert('❌ 只支持导入图片或音频文件');
        return;
      }

      const savedUrl = await saveLocalFile(file);
      if (!savedUrl) {
        alert('❌ 文件导入失败，未能生成资源地址');
        return;
      }

      const type = file.type.startsWith('image/') ? 'image' : 'audio';

      const position =
        dropPosition ||
        (selectedNode?.position
          ? { x: selectedNode.position.x + 80, y: selectedNode.position.y + 80 }
          : { x: 260 + Math.random() * 80, y: 120 + Math.random() * 80 });

      const nextCustomId =
        type === 'image'
          ? generateNextAssetCustomId(nodes, 'background')
          : generateNextAssetCustomId(nodes, 'audio');

      const newNode = normalizeNode({
        id: createId(),
        type,
        position,
        data:
          type === 'image'
            ? createImageData({
                customId: nextCustomId,
                title: file.name,
                url: savedUrl,
                assetType: 'background',
              })
            : createAudioData({
                customId: nextCustomId,
                title: file.name,
                url: savedUrl,
              }),
      });

      console.log('创建资源节点:', {
        type,
        title: file.name,
        url: newNode.data?.url,
        node: newNode,
      });

      const newNodes = [...nodes, newNode];
      setNodes(newNodes);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
      takeSnapshot(newNodes, edges);

      setTimeout(() => {
        fitView({ duration: 400, padding: 0.2 });
      }, 50);

      console.log('资源导入成功:', newNode);
    },
    [nodes, edges, selectedNode, saveLocalFile, takeSnapshot, fitView]
  );

  const importFromExcel = useCallback(
    async (file) => {
      if (!XLSX) {
        alert('XLSX 未加载，无法导入 Excel！');
        return;
      }

      setImportProgress({ isLoading: true, percent: 10, message: '正在读取文件...' });

      try {
        const arrayBuffer = await file.arrayBuffer();
        setImportProgress({ isLoading: true, percent: 30, message: '正在解析 Excel...' });
        
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

        if (!rows || rows.length === 0) {
          alert('❌ Excel 表格为空或读取失败！');
          setImportProgress({ isLoading: false, percent: 0, message: '' });
          return;
        }

        setImportProgress({ isLoading: true, percent: 50, message: `正在创建节点... (${rows.length} 个)` });

        const spacingX = 340;
        const spacingY = 220;
        const startX = 100;
        const startY = 100;

        const importedNodes = rows.map((row, index) => {
          const customId = String(row['节点ID'] || '').trim() || generateNextCustomId([], 'N');
          const speaker = String(row['讲话人'] || '').trim() || '许默';
          const speakerColor = resolveSpeakerColor(speaker, '', gameDB);
          const states = parseStatesCell(row['角色状态']);

          return {
            id: createId(),
            type: 'dialogue',
            position: {
              x: startX + (index % 4) * spacingX,
              y: startY + Math.floor(index / 4) * spacingY,
            },
            data: createDialogueData({
              customId,
              speaker,
              speakerColor,
              text: String(row['台词文本'] || ''),
              emotion: String(row['立绘表情'] || ''),
              states,
              condition: String(row['触发条件'] || ''),
              effect: String(row['执行效果'] || ''),
              isStart: parseBooleanLike(row['是否起点']),
              backgroundAssetId: String(row['背景资源ID'] || '').trim(),
              portraitAssetId: String(row['立绘资源ID'] || '').trim(),
              bgmAssetId: String(row['音频资源ID'] || '').trim(),
              portraitPosition: String(row['립绘位置'] || 'right').trim() || 'right',
              portraitScale: parseNumberLike(row['立绘缩放'], 1),
              backgroundDarkness: parseNumberLike(row['背景压暗'], 0.45),
            }),
          };
        });

        if (!importedNodes.some((n) => n.data.isStart) && importedNodes.length > 0) {
          importedNodes[0] = {
            ...importedNodes[0],
            data: {
              ...importedNodes[0].data,
              isStart: true,
            },
          };
        }

        setImportProgress({ isLoading: true, percent: 70, message: '正在建立连线...' });

        const customIdMap = buildCustomIdMap(importedNodes);
        const importedEdges = [];

        rows.forEach((row) => {
          const sourceCustomId = String(row['节点ID'] || '').trim();
          const sourceId = customIdMap.get(sourceCustomId);
          if (!sourceId) return;

          const branchKeys = Object.keys(row)
            .filter((key) => /^选项\d+_跳转ID$/.test(key))
            .sort((a, b) => {
              const ai = parseInt(a.match(/\d+/)?.[0] || '0', 10);
              const bi = parseInt(b.match(/\d+/)?.[0] || '0', 10);
              return ai - bi;
            });

          branchKeys.forEach((jumpKey) => {
            const idx = jumpKey.match(/\d+/)?.[0];
            const targetCustomId = String(row[`选项${idx}_跳转ID`] || '').trim();
            if (!targetCustomId) return;

            const targetId = customIdMap.get(targetCustomId);
            if (!targetId) return;

            const label = String(row[`选项${idx}_文本`] || '').trim() || '继续';
            const flowType = parseFlowTypeLabel(row[`选项${idx}_类型`]);

            importedEdges.push(
              normalizeEdge({
                id: createId(),
                source: sourceId,
                target: targetId,
                label,
                data: { flowType },
              })
            );
          });
        });

        setImportProgress({ isLoading: true, percent: 85, message: '正在更新状态标签...' });

        const allImportedStates = Array.from(
          new Set(importedNodes.flatMap((n) => n.data.states || []).filter(Boolean))
        );

        if (allImportedStates.length > 0) {
          setGameDB((prev) => {
            const existingNames = new Set(prev.tags.map((t) => t.name));
            const missing = allImportedStates
              .filter((name) => !existingNames.has(name))
              .map((name) => ({
                id: `t${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                name,
                color: '#555555',
              }));

            if (missing.length === 0) return prev;
            return { ...prev, tags: [...prev.tags, ...missing] };
          });
        }

        setImportProgress({ isLoading: true, percent: 95, message: '正在完成导入...' });

        setNodes(importedNodes);
        setEdges(importedEdges);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setInlineEdit({ nodeId: null, field: '', value: '' });

        takeSnapshot(importedNodes, importedEdges);

        setTimeout(() => {
          fitView({ duration: 500, padding: 0.2 });
        }, 50);

        setImportProgress({ isLoading: false, percent: 100, message: '导入完成！' });
        setTimeout(() => {
          setImportProgress({ isLoading: false, percent: 0, message: '' });
        }, 2000);

        alert(`✅ Excel 导入成功！共导入 ${importedNodes.length} 个节点，${importedEdges.length} 条连线。`);
      } catch (err) {
        console.error('导入失败:', err);
        setImportProgress({ isLoading: false, percent: 0, message: '' });
        alert(`❌ 导入失败: ${err.message}`);
      }
    },
    [XLSX, gameDB, setGameDB, takeSnapshot, fitView]
  );

  const onDrop = useCallback(
    async (event) => {
      event.preventDefault();
      event.stopPropagation();

      const files = Array.from(event.dataTransfer?.files || []);
      console.log('onDrop files:', files);

      if (!files.length) return;

      const file = files[0];

      if (file.type === 'application/json' || /\.json$/i.test(file.name)) {
        try {
          await readJsonFile(file);
        } catch (e) {
          alert(`❌ JSON 读取失败：${e.message}`);
        }
        return;
      }

      if (file.type.startsWith('image/') || file.type.startsWith('audio/')) {
        const position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        await importAssetFile(file, position);
        return;
      }

      alert(`❌ 不支持的文件类型: ${file.type || file.name}`);
    },
    [readJsonFile, importAssetFile, screenToFlowPosition]
  );

  const handleAddDBItem = (type) => {
    if (type === 'chars') {
      const newChar = { id: `c${Date.now()}`, name: '新角色', color: '#555555' };
      setGameDB((prev) => ({ ...prev, characters: [...prev.characters, newChar] }));
    } else {
      const newTag = { id: `t${Date.now()}`, name: '新状态', color: '#555555' };
      setGameDB((prev) => ({ ...prev, tags: [...prev.tags, newTag] }));
    }
  };

  const handleUpdateDBItem = (type, id, field, value) => {
    setGameDB((prev) => {
      const targetList = type === 'chars' ? prev.characters : prev.tags;
      const newList = targetList.map((item) => (item.id === id ? { ...item, [field]: value } : item));
      return { ...prev, [type === 'chars' ? 'characters' : 'tags']: newList };
    });
  };

  const handleDeleteDBItem = (type, id) => {
    if (!window.confirm('确定删除吗？')) return;
    setGameDB((prev) => {
      const targetList = type === 'chars' ? prev.characters : prev.tags;
      return {
        ...prev,
        [type === 'chars' ? 'characters' : 'tags']: targetList.filter((i) => i.id !== id),
      };
    });
  };

  const onLayout = useCallback(() => {
    if (!dagreGraph) return alert('排版引擎未加载！');
    dagreGraph.setGraph({ rankdir: 'TB', nodesep: 80, ranksep: 120 });
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    nodes.forEach((node) => {
      const width =
        node.type === 'sticky'
          ? 220
          : node.type === 'condition'
          ? 220
          : node.type === 'action'
          ? 220
          : node.type === 'image'
          ? 220
          : 300;
      const height =
        node.type === 'condition' || node.type === 'action'
          ? 140
          : node.type === 'sticky'
          ? 220
          : 220;
      dagreGraph.setNode(node.id, { width, height });
    });

    edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));
    window.dagre.layout(dagreGraph);

    const layoutedNodes = nodes.map((node) => {
      const nodeWithPos = dagreGraph.node(node.id);
      return {
        ...node,
        position: { x: nodeWithPos.x - nodeWithPos.width / 2, y: nodeWithPos.y - nodeWithPos.height / 2 },
      };
    });

    setNodes(layoutedNodes);
    takeSnapshot(layoutedNodes, edges);
    window.requestAnimationFrame(() => fitView({ duration: 800, padding: 0.2 }));
  }, [nodes, edges, dagreGraph, fitView, takeSnapshot]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds).map(normalizeNode)),
    [applyNodeChanges]
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds).map(normalizeEdge)),
    [applyEdgeChanges]
  );
  const onNodeDragStop = useCallback(
    (_, draggedNode) => {
      const newNodes = nodes.map((n) =>
        n.id === draggedNode.id ? { ...n, position: draggedNode.position } : n
      );
      setNodes(newNodes);
      takeSnapshot(newNodes, edges);
    },
    [nodes, edges, takeSnapshot]
  );

  const onConnect = useCallback(
    (params) => {
      const newEdges = addEdge(
        normalizeEdge({ ...params, id: createId(), data: { flowType: 'choice' } }),
        edges
      );
      setEdges(newEdges);
      takeSnapshot(nodes, newEdges);
    },
    [edges, nodes, takeSnapshot, addEdge]
  );

const addNode = useCallback((type) => {
  console.log('准备创建节点:', type);

  const pos = {
    x: (selectedNode?.position?.x ?? 100) + 50,
    y: (selectedNode?.position?.y ?? 100) + 100,
  };

  const nextCustomId = generateNextCustomId(nodes, 'N');

  let data = {};
  if (type === 'dialogue') {
    const firstChar = gameDB.characters[0];
    data = createDialogueData({
      customId: nextCustomId,
      speaker: firstChar?.name || '未知',
      speakerColor: resolveSpeakerColor(firstChar?.name || '未知', firstChar?.color, gameDB),
    });
  }
  if (type === 'sticky') data = createStickyData({ customId: nextCustomId });
  if (type === 'image') {
    const imageCustomId = generateNextAssetCustomId(nodes, 'background');
    data = createImageData({
      customId: imageCustomId,
      title: '场景参考',
      assetType: 'background',
    });
  }
  if (type === 'audio') {
    const audioCustomId = generateNextAssetCustomId(nodes, 'audio');
    data = createAudioData({
      customId: audioCustomId,
      title: '新 BGM 资源',
    });
  }
  if (type === 'condition') data = createConditionData({ customId: nextCustomId });
  if (type === 'action') data = createActionData({ customId: nextCustomId });

  const newNode = normalizeNode({
    id: createId(),
    type,
    position: pos,
    data,
  });

  console.log('创建出的节点:', JSON.parse(JSON.stringify(newNode)));

  const newNodes = [...nodes, newNode];
  setNodes(newNodes);
  setSelectedNodeId(newNode.id);
  setSelectedEdgeId(null);
  takeSnapshot(newNodes, edges);

  setToolbarMenuOpen(null);

  setTimeout(() => {
    fitView({ duration: 300, padding: 0.2 });
  }, 50);
}, [nodes, edges, selectedNode, gameDB, takeSnapshot, fitView]);

  const quickCreateConnectedNode = useCallback(
    (sourceNodeId, type, extra = {}) => {
      const sourceNode = nodes.find((n) => n.id === sourceNodeId);
      if (!sourceNode) return;

      const nextCustomId = generateNextCustomId(nodes, 'N');
      const pos = {
        x: (sourceNode.position?.x || 100) + 320,
        y: (sourceNode.position?.y || 100) + (extra.offsetY || 0),
      };

      let data = {};
      if (type === 'dialogue') {
        const firstChar = gameDB.characters[0];
        data = createDialogueData({
          customId: nextCustomId,
          speaker: firstChar?.name || '未知',
          speakerColor: resolveSpeakerColor(firstChar?.name || '未知', firstChar?.color, gameDB),
        });
      }
      if (type === 'condition') data = createConditionData({ customId: nextCustomId });
      if (type === 'action') data = createActionData({ customId: nextCustomId });
      if (type === 'sticky') data = createStickyData({ customId: nextCustomId });
      if (type === 'image') {
        data = createImageData({
          customId: generateNextAssetCustomId(nodes, 'background'),
          title: '场景参考',
          assetType: 'background',
        });
      }
      if (type === 'audio') {
        data = createAudioData({
          customId: generateNextAssetCustomId(nodes, 'audio'),
          title: '新 BGM 资源',
        });
      }

      const newNode = {
        id: createId(),
        type,
        position: pos,
        data,
      };

      const flowType = extra.flowType || 'choice';
      const edgeSourceHandle = extra.sourceHandle || null;
      const edgeLabel =
        extra.label ||
        (edgeSourceHandle === 'true'
          ? '是 (True)'
          : edgeSourceHandle === 'false'
          ? '否 (False)'
          : flowType === 'auto'
          ? '继续'
          : '新选项');

      const newEdge = normalizeEdge({
        id: createId(),
        source: sourceNodeId,
        target: newNode.id,
        sourceHandle: edgeSourceHandle,
        label: edgeLabel,
        data: { flowType },
      });

      const newNodes = [...nodes, newNode];
      const newEdges = [...edges, newEdge];

      setNodes(newNodes);
      setEdges(newEdges);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
      takeSnapshot(newNodes, newEdges);
    },
    [nodes, edges, gameDB, takeSnapshot]
  );

  const updateNodeDataById = useCallback(
    (nodeId, field, value, options = {}) => {
      const { snapshot = true } = options;
      
      // Check for customId conflicts when updating customId field
      if (field === 'customId' && value.trim()) {
        const conflictingNodeIds = nodes
          .filter((n) => n.id !== nodeId && n.data.customId === value)
          .map((n) => n.id);
        
        if (conflictingNodeIds.length > 0) {
          setNodeIdConflict({
            nodeId,
            customId: value,
            conflictingNodeIds,
          });
          return; // Prevent update if conflict detected
        } else {
          setNodeIdConflict(null); // Clear conflict if no duplicates
        }
      }
      
      const newNodes = nodes.map((node) => {
        if (field === 'isStart' && value === true) {
          return node.type === 'dialogue'
            ? { ...node, data: { ...node.data, isStart: node.id === nodeId } }
            : node;
        }

        if (node.id !== nodeId) return node;

        if (node.type === 'image' && field === 'assetType') {
          let nextCustomId = node.data.customId || '';
          const oldPrefix = String(nextCustomId).replace(/\d+$/, '');

          if (['BG', 'PT', 'AS'].includes(oldPrefix) || !nextCustomId) {
            nextCustomId = generateNextAssetCustomId(nodes, value);
          }

          return {
            ...node,
            data: {
              ...node.data,
              assetType: value,
              customId: nextCustomId,
            },
          };
        }

        return {
          ...node,
          data: { ...node.data, [field]: value },
        };
      });
      setNodes(newNodes);
      if (snapshot) takeSnapshot(newNodes, edges);
    },
    [nodes, edges, takeSnapshot]
  );

  const updateNodeData = (field, value, options = {}) => {
    if (selectedNodeId) updateNodeDataById(selectedNodeId, field, value, options);
  };

  const updateEdgeData = (value, options = {}) => {
    const { snapshot = true } = options;
    const newEdges = edges.map((e) => (e.id === selectedEdgeId ? normalizeEdge({ ...e, label: value }) : e));
    setEdges(newEdges);
    if (snapshot) takeSnapshot(nodes, newEdges);
  };

  const updateEdgeType = (edgeId, flowType) => {
    const newEdges = edges.map((edge) => {
      if (edge.id !== edgeId) return edge;
      const nextLabel =
        flowType === 'auto'
          ? edge.label && edge.label !== '新选项'
            ? edge.label
            : '继续'
          : edge.label && edge.label !== '继续'
          ? edge.label
          : '新选项';
      return normalizeEdge({ ...edge, label: nextLabel, data: { ...edge.data, flowType } });
    });
    setEdges(newEdges);
    takeSnapshot(nodes, newEdges);
    setEdgeMenu(null);
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setEdgeMenu(null);
      setToolbarMenuOpen(null);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const exportToExcel = () => {
    if (!XLSX) {
      alert('XLSX 未加载！');
      return;
    }

    const dialogueNodes = nodes.filter((n) => n.type === 'dialogue');
    let maxBranches = 0;

    dialogueNodes.forEach((node) => {
      const c = edges.filter((e) => e.source === node.id).length;
      if (c > maxBranches) maxBranches = c;
    });

    const excelRows = dialogueNodes.map((node) => {
      const validEdges = edges.filter((e) => e.source === node.id);

      const rowData = {
        是否起点: node.data.isStart ? 'TRUE' : 'FALSE',
        节点ID: getNodeDisplayId(node),
        讲话人: node.data.speaker || '',
        角色状态: node.data.states ? node.data.states.join(' | ') : '',
        立绘表情: node.data.emotion || '',
        台词文本: node.data.text || '',
        触发条件: node.data.condition || '',
        执行效果: node.data.effect || '',
        背景资源ID: resolveAssetRefForExport(nodes, node.data.backgroundAssetId, 'image'),
        立绘资源ID: resolveAssetRefForExport(nodes, node.data.portraitAssetId, 'image'),
        音频资源ID: resolveAssetRefForExport(nodes, node.data.bgmAssetId, 'audio'),
        立绘位置: node.data.portraitPosition || 'right',
        立绘缩放: Number(node.data.portraitScale || 1),
        背景压暗: Number(node.data.backgroundDarkness ?? 0.45),
      };

      for (let i = 0; i < maxBranches; i++) {
        const edge = validEdges[i];
        const targetNode = edge ? nodes.find((n) => n.id === edge.target) : null;

        rowData[`选项${i + 1}_文本`] = edge ? edge.label || '继续' : '';
        rowData[`选项${i + 1}_跳转ID`] = targetNode ? getNodeDisplayId(targetNode) : '';
        rowData[`选项${i + 1}_类型`] = edge ? getEdgeTypeLabel(edge?.data?.flowType) : '';
      }

      return rowData;
    });

    const ws = XLSX.utils.json_to_sheet(excelRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(currentFile));
    XLSX.writeFile(wb, `ECHO_${currentFile}.xlsx`);
    alert('✅ Excel 导出完毕！');
  };

  const exportToRenpy = () => {
    let script = 'label start:\n';
    const startNode = nodes.find((n) => n.data?.isStart && n.type === 'dialogue');
    if (!startNode) return alert('没有找到起点节点！请先设置起点。');

    const visited = new Set();
    const processNode = (nodeId) => {
      if (visited.has(nodeId)) return `    jump label_${nodeId}\n`;
      visited.add(nodeId);

      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return '';

      let block = `\nlabel label_${nodeId}:\n`;

      if (node.type === 'dialogue') {
        const safeSpeaker = (node.data.speaker || 'unknown').replace(/"/g, "'");
        const safeText = (node.data.text || '...').replace(/"/g, "'");
        block += `    "${safeSpeaker}" "${safeText}"\n`;
      } else if (node.type === 'action') {
        block += `    $ ${node.data.actionExpr || 'pass'}\n`;
      } else if (node.type === 'condition') {
        block += `    if ${node.data.conditionExpr}:\n`;
        const tEdge = edges.find((e) => e.source === node.id && e.sourceHandle === 'true');
        block += `        jump label_${tEdge ? tEdge.target : 'end'}\n    else:\n`;
        const fEdge = edges.find((e) => e.source === node.id && e.sourceHandle === 'false');
        block += `        jump label_${fEdge ? fEdge.target : 'end'}\n`;
        return block;
      }

      const outEdges = edges.filter((e) => e.source === nodeId);
      if (outEdges.length === 0) {
        block += '    return\n';
      } else if (outEdges.length === 1 && outEdges[0].data?.flowType === 'auto') {
        block += processNode(outEdges[0].target);
      } else {
        block += '    menu:\n';
        outEdges.forEach((e) => {
          block += `        "${e.label || '继续'}":\n            jump label_${e.target}\n`;
        });
        outEdges.forEach((e) => {
          if (!visited.has(e.target)) block += processNode(e.target);
        });
      }
      return block;
    };

    script += `    jump label_${startNode.id}\n` + processNode(startNode.id);

    const blob = new Blob([script], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `script_${currentFile}.rpy`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddVarRow = useCallback(() => {
    const nextList = [...varList, { key: '', type: 'number', value: '0' }];
    setVarList(nextList);
    syncVarDraftTextFromList(nextList);
  }, [varList, syncVarDraftTextFromList]);

  const handleRemoveVarRow = useCallback(
    (index) => {
      const nextList = varList.filter((_, i) => i !== index);
      setVarList(nextList);
      syncVarDraftTextFromList(nextList);
    },
    [varList, syncVarDraftTextFromList]
  );

  const handleChangeVarRow = useCallback(
    (index, patch) => {
      const nextList = varList.map((item, i) => {
        if (i !== index) return item;
        const nextItem = { ...item, ...patch };

        if (patch.type === 'boolean') {
          nextItem.value = item.value === true || item.value === 'true' ? true : false;
        } else if (patch.type === 'number') {
          nextItem.value = String(Number.isFinite(Number(item.value)) ? Number(item.value) : 0);
        } else if (patch.type === 'string') {
          nextItem.value = String(item.value ?? '');
        }

        return nextItem;
      });

      setVarList(nextList);
      syncVarDraftTextFromList(nextList);
    },
    [varList, syncVarDraftTextFromList]
  );

  const handleApplyVisualVars = useCallback(() => {
    const seen = new Set();

    for (const item of varList) {
      const valid = validateVarName(item.key);
      if (!valid.ok) {
        setVarEditorError(`变量 "${item.key || '(空)'}" 无效：${valid.error}`);
        alert(`变量配置错误：${valid.error}`);
        return;
      }

      const key = String(item.key).trim();
      if (seen.has(key)) {
        setVarEditorError(`变量名重复：${key}`);
        alert(`变量配置错误：变量名重复：${key}`);
        return;
      }
      seen.add(key);
    }

    const obj = varsListToObject(varList);
    const json = JSON.stringify(obj, null, 2);
    setVarDraftText(json);
    setRuntimeVars(obj);
    setVarEditorError('');
    alert('✅ 变量配置已应用到运行时');
  }, [varList]);

  const startPlaytest = () => {
    setRuntimeExprError('');
    const startNode = nodes.find((n) => n.type === 'dialogue' && n.data?.isStart);
    if (!startNode) return alert('❌ 找不到起点！');

    let initialVars = {};
    try {
      initialVars = JSON.parse(varDraftText || '{}');
      if (!initialVars || typeof initialVars !== 'object') initialVars = {};
    } catch (err) {
      alert(`变量初始化 JSON 格式错误：${err.message}`);
      return;
    }

    for (const key of Object.keys(initialVars)) {
      const valid = validateVarName(key);
      if (!valid.ok) {
        alert(`初始变量名不合法：${key}，${valid.error}`);
        return;
      }
    }

    const result = advanceFromNode(startNode.id, initialVars);
    setRuntimeVars(result.nextVars || {});
    setPlayNodeId(result.nextNodeId);
    setPlayHistory(result.nextNodeId ? [nodes.find((n) => n.id === result.nextNodeId)].filter(Boolean) : []);
    setIsPlaying(true);
    setShowPlayLog(false);
  };

  const currentPlayNode = useMemo(() => nodes.find((n) => n.id === playNodeId) || null, [nodes, playNodeId]);

  useEffect(() => {
    if (!isPlaying || !currentPlayNode) return;

    if (currentPlayNode.type === 'action' || currentPlayNode.type === 'condition') {
      const result = advanceFromNode(currentPlayNode.id, runtimeVars);
      setRuntimeVars(result.nextVars || {});
      setPlayNodeId(result.nextNodeId);
      if (result.nextNodeId) {
        const nextNode = nodes.find((n) => n.id === result.nextNodeId);
        setPlayHistory((p) => [...p, nextNode].filter(Boolean));
      }
    }
  }, [isPlaying, currentPlayNode, runtimeVars, advanceFromNode, nodes]);

  const currentBgAsset = useMemo(
    () => resolveAssetNodeByRef(nodes, currentPlayNode?.data?.backgroundAssetId, 'image'),
    [nodes, currentPlayNode]
  );
  const currentPtAsset = useMemo(
    () => resolveAssetNodeByRef(nodes, currentPlayNode?.data?.portraitAssetId, 'image'),
    [nodes, currentPlayNode]
  );
  const currentBgmAsset = useMemo(
    () => resolveAssetNodeByRef(nodes, currentPlayNode?.data?.bgmAssetId, 'audio'),
    [nodes, currentPlayNode]
  );
  const outDialogueEdges = useMemo(
    () => edges.filter((e) => e.source === playNodeId && nodes.find((n) => n.id === e.target)?.type === 'dialogue'),
    [edges, nodes, playNodeId]
  );
  const autoEdges = useMemo(
    () => outDialogueEdges.filter((e) => (e.data?.flowType || 'choice') === 'auto'),
    [outDialogueEdges]
  );
  const choiceEdges = useMemo(
    () => outDialogueEdges.filter((e) => (e.data?.flowType || 'choice') === 'choice'),
    [outDialogueEdges]
  );

  const ptPosStyle = useMemo(() => {
    const pos = currentPlayNode?.data?.portraitPosition || 'right';
    if (pos === 'left') return { left: '6%' };
    if (pos === 'center') return { left: '50%', transform: 'translateX(-50%)' };
    return { right: '6%' };
  }, [currentPlayNode]);

  useEffect(() => {
    if (!bgmRef.current) bgmRef.current = new Audio();
    const player = bgmRef.current;

    if (!isPlaying) {
      player.pause();
      player.src = '';
      return;
    }

    const newUrl = currentBgmAsset?.data?.url || '';
    if (!newUrl) {
      player.pause();
      player.src = '';
      return;
    }

    if (!player.src.endsWith(newUrl)) {
      player.src = newUrl;
      player.loop = currentBgmAsset.data.loop ?? true;
      player.volume = currentBgmAsset.data.volume ?? 0.7;
      player.play().catch((e) => console.warn('BGM 播放失败:', e));
    } else {
      player.loop = currentBgmAsset.data.loop ?? true;
      player.volume = currentBgmAsset.data.volume ?? 0.7;
      if (player.paused) {
        player.play().catch((e) => console.warn('BGM 播放失败:', e));
      }
    }
  }, [isPlaying, currentBgmAsset]);

  const getNodeValidation = useCallback(
    (node) => {
      const sampleVars = (() => {
        try {
          const parsed = JSON.parse(varDraftText || '{}');
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
          return {};
        }
      })();

      if (!node) return {};

      if (node.type === 'dialogue') {
        const condRes = validateConditionExpr(node.data?.condition || '', sampleVars);
        const effectRes = validateActionExpr(node.data?.effect || '', sampleVars);
        return {
          conditionOk: condRes.ok,
          conditionError: condRes.error ? formatExprError(condRes.error) : '',
          effectOk: effectRes.ok,
          effectError: effectRes.error ? formatExprError(effectRes.error) : '',
        };
      }

      if (node.type === 'condition') {
        const res = validateConditionExpr(node.data?.conditionExpr || '', sampleVars);
        return {
          exprOk: res.ok,
          exprError: res.error ? formatExprError(res.error) : '',
        };
      }

      if (node.type === 'action') {
        const res = validateActionExpr(node.data?.actionExpr || '', sampleVars);
        return {
          exprOk: res.ok,
          exprError: res.error ? formatExprError(res.error) : '',
        };
      }

      return {};
    },
    [varDraftText]
  );

  const renderedNodes = useMemo(() => {
    let matchCount = 0;
    const rendered = nodes.map((node) => {
      let isMatch = true;
      if (searchQuery) isMatch = JSON.stringify(node.data).toLowerCase().includes(searchQuery.toLowerCase());
      if (isMatch) matchCount += 1;

      return {
        ...node,
        style: { ...node.style, opacity: isMatch ? 1 : 0.25, transition: 'opacity 0.3s' },
        selected: node.id === selectedNodeId,
        data: {
          ...node.data,
          inlineEditField: inlineEdit.nodeId === node.id ? inlineEdit.field : '',
          inlineEditValue: inlineEdit.nodeId === node.id ? inlineEdit.value : '',
          validation: getNodeValidation(node),

          onStartInlineEdit: (field, initial) => {
            setSelectedNodeId(node.id);
            setSelectedEdgeId(null);
            setInlineEdit({ nodeId: node.id, field, value: initial });
          },
          onInlineEditChange: (val) => setInlineEdit((p) => ({ ...p, value: val })),
          onInlineEditCommit: () => {
            setNodes((nds) => {
              const res = nds.map((n) =>
                n.id === inlineEdit.nodeId
                  ? { ...n, data: { ...n.data, [inlineEdit.field]: inlineEdit.value } }
                  : n
              );
              takeSnapshot(res, edges);
              return res;
            });
            setInlineEdit({ nodeId: null, field: '', value: '' });
          },
          onInlineEditCancel: () => setInlineEdit({ nodeId: null, field: '', value: '' }),

          onQuickAddDialogue: (flowType = 'choice') =>
            quickCreateConnectedNode(node.id, 'dialogue', { flowType }),
          onQuickAddCondition: () =>
            quickCreateConnectedNode(node.id, 'condition', { flowType: 'choice' }),
          onQuickAddAction: () =>
            quickCreateConnectedNode(node.id, 'action', { flowType: 'auto' }),
          onQuickAddTrueDialogue: () =>
            quickCreateConnectedNode(node.id, 'dialogue', {
              flowType: 'choice',
              sourceHandle: 'true',
              offsetY: -100,
              label: '是 (True)',
            }),
          onQuickAddFalseDialogue: () =>
            quickCreateConnectedNode(node.id, 'dialogue', {
              flowType: 'choice',
              sourceHandle: 'false',
              offsetY: 100,
              label: '否 (False)',
            }),
        },
      };
    });
    setSearchResultCount(matchCount);
    return rendered;
  }, [
    nodes,
    edges,
    searchQuery,
    inlineEdit,
    takeSnapshot,
    selectedNodeId,
    gameDB,
    quickCreateConnectedNode,
    getNodeValidation,
  ]);

  const selectedRenderedNode = useMemo(
    () => renderedNodes.find((n) => n.id === selectedNodeId) || null,
    [renderedNodes, selectedNodeId]
  );

  const graphStats = useMemo(() => calculateGraphStats(nodes, edges), [nodes, edges]);

  const startNodeList = useMemo(
    () => nodes.filter((n) => n.type === 'dialogue' && n.data?.isStart),
    [nodes]
  );

  const orphanNodeCount = useMemo(() => {
    const connectedIds = new Set();
    edges.forEach((e) => {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    });
    return nodes.filter((n) => !connectedIds.has(n.id)).length;
  }, [nodes, edges]);

  const invalidDialogueCount = useMemo(() => {
    return nodes.filter((n) => {
      if (n.type !== 'dialogue') return false;
      const text = String(n.data?.text || '').trim();
      return !text;
    }).length;
  }, [nodes]);

  const duplicateCustomIdInfo = useMemo(() => {
    const map = new Map();
    nodes.forEach((n) => {
      const cid = String(n.data?.customId || '').trim();
      if (!cid) return;
      if (!map.has(cid)) map.set(cid, []);
      map.get(cid).push(n);
    });

    const duplicates = [];
    map.forEach((list, customId) => {
      if (list.length > 1) {
        duplicates.push({
          customId,
          count: list.length,
          nodeIds: list.map((n) => n.id),
        });
      }
    });

    return duplicates;
  }, [nodes]);

  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        background: '#0a0a0a',
        color: '#eee',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Game DB Modal */}
      {isDBManagerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
          }}
        >
          <div
            style={{
              width: '600px',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '80vh',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #333',
                paddingBottom: '15px',
                marginBottom: '15px',
              }}
            >
              <h2 style={{ margin: 0, color: '#FFD700', fontSize: '18px' }}>🗃️ 游戏数据库引擎 (Game DB)</h2>
              <button
                onClick={() => setIsDBManagerOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '24px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <button
                onClick={() => setDbTab('chars')}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: dbTab === 'chars' ? '#333' : '#111',
                  color: dbTab === 'chars' ? '#FFD700' : '#888',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                🎭 角色色卡管理
              </button>
              <button
                onClick={() => setDbTab('tags')}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: dbTab === 'tags' ? '#333' : '#111',
                  color: dbTab === 'tags' ? '#FFD700' : '#888',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                🏷️ 状态词条管理
              </button>
            </div>
            <div style={{ overflowY: 'auto', flexGrow: 1, paddingRight: '10px' }}>
              {(dbTab === 'chars' ? gameDB.characters : gameDB.tags).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'center',
                    background: '#222',
                    padding: '10px',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    border: '1px solid #333',
                  }}
                >
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: item.color,
                      border: '1px solid #fff',
                    }}
                  />
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdateDBItem(dbTab, item.id, 'name', e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      background: '#111',
                      color: '#fff',
                      border: '1px solid #444',
                      borderRadius: '4px',
                    }}
                  />
                  <input
                    type="color"
                    value={item.color}
                    onChange={(e) => handleUpdateDBItem(dbTab, item.id, 'color', e.target.value)}
                    style={{ width: '40px', height: '35px', background: 'transparent', border: 'none', cursor: 'pointer' }}
                  />
                  <button
                    onClick={() => handleDeleteDBItem(dbTab, item.id)}
                    style={{
                      padding: '8px 12px',
                      background: '#552222',
                      color: '#ffaaaa',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => handleAddDBItem(dbTab)}
              style={{
                marginTop: '15px',
                padding: '12px',
                background: '#4CAF50',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              ➕ 新增 {dbTab === 'chars' ? '角色' : '词条'}
            </button>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
          }}
          onClick={(e) => {
            if (e.target.style.position === 'fixed') setIsHelpOpen(false);
          }}
        >
          <div
            style={{
              width: '700px',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '80vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #333',
                paddingBottom: '15px',
                marginBottom: '20px',
              }}
            >
              <h2 style={{ margin: 0, color: '#98FB98', fontSize: '20px' }}>❓ 帮助与快捷键</h2>
              <button
                onClick={() => setIsHelpOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#888',
                  fontSize: '28px',
                  cursor: 'pointer',
                  padding: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Keyboard Shortcuts Section */}
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{ color: '#FFD700', marginBottom: '12px', fontSize: '16px' }}>⌨️ 键盘快捷键</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Ctrl + Z
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>撤销上一步操作</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Ctrl + Y
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>重做下一步操作</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Delete / 退格
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>删除选中节点</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Ctrl + S
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>保存场景到本地</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Ctrl + D
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>复制选中节点</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    F 或 1
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>自动布局全图</span>
                </div>
              </div>
            </div>

            {/* Mouse Shortcuts Section */}
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{ color: '#FFD700', marginBottom: '12px', fontSize: '16px' }}>🖱️ 鼠标操作</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    双击节点
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>编辑节点内容</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    右键节点
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>显示快捷菜单 (删除/复制等)</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    拖拽连接点
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>在节点间创建连接线</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    className="echo-kbd"
                    style={{
                      padding: '4px 8px',
                      background: '#333',
                      border: '1px solid #555',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    拖拽边线
                  </div>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>移动连接线路径</span>
                </div>
              </div>
            </div>

            {/* Tips Section */}
            <div style={{ marginBottom: '15px' }}>
              <h3 style={{ color: '#FFD700', marginBottom: '12px', fontSize: '16px' }}>💡 使用提示</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: '#222', padding: '10px', borderRadius: '6px', borderLeft: '3px solid #FFD700' }}>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>
                    💾 <strong>自动保存</strong>: 编辑会自动保存到本地，"✓ 已保存"标记显示状态
                  </span>
                </div>
                <div style={{ background: '#222', padding: '10px', borderRadius: '6px', borderLeft: '3px solid #FF6B6B' }}>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>
                    🔍 <strong>搜索功能</strong>: 在搜索框中输入节点编号或文本，快速查找并自动跳转到节点
                  </span>
                </div>
                <div style={{ background: '#222', padding: '10px', borderRadius: '6px', borderLeft: '3px solid #98FB98' }}>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>
                    🎭 <strong>右侧面板</strong>: 管理角色色卡、状态词条、导出数据，或试玩你的故事
                  </span>
                </div>
                <div style={{ background: '#222', padding: '10px', borderRadius: '6px', borderLeft: '3px solid #87CEEB' }}>
                  <span style={{ color: '#aaa', fontSize: '13px' }}>
                    ⌛ <strong>试玩模式</strong>: 点击"▶️ 试玩"按钮从起始节点开始体验你的故事，按Esc退出
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Canvas Settings Modal */}
      {isCanvasSettingsOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
          }}
          onClick={(e) => {
            if (e.target.style.position === 'fixed') setIsCanvasSettingsOpen(false);
          }}
        >
          <div
            style={{
              width: '500px',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '80vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #333',
                paddingBottom: '15px',
                marginBottom: '20px',
              }}
            >
              <h2 style={{ margin: 0, color: '#87CEEB', fontSize: '18px' }}>⚙️ 画布设置</h2>
              <button
                onClick={() => setIsCanvasSettingsOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#888',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Background Color */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                🎨 背景颜色
              </label>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={canvasSettings.backgroundColor}
                  onChange={(e) => {
                    const newSettings = { ...canvasSettings, backgroundColor: e.target.value };
                    setCanvasSettings(newSettings);
                    localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                  }}
                  style={{ width: '60px', height: '40px', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                />
                <input
                  type="text"
                  value={canvasSettings.backgroundColor}
                  onChange={(e) => {
                    const newSettings = { ...canvasSettings, backgroundColor: e.target.value };
                    setCanvasSettings(newSettings);
                    localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                  }}
                  style={{
                    flex: 1,
                    padding: '8px',
                    background: '#111',
                    color: '#fff',
                    border: '1px solid #333',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                  }}
                  placeholder="#0a0e27"
                />
              </div>
            </div>

            {/* Grid Settings */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={canvasSettings.gridShow}
                  onChange={(e) => {
                    const newSettings = { ...canvasSettings, gridShow: e.target.checked };
                    setCanvasSettings(newSettings);
                    localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                  }}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                📏 显示网格
              </label>
              {canvasSettings.gridShow && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                      格子大小: {canvasSettings.gridSize}px
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={canvasSettings.gridSize}
                      onChange={(e) => {
                        const newSettings = { ...canvasSettings, gridSize: parseInt(e.target.value) };
                        setCanvasSettings(newSettings);
                        localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                      }}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                      网格透明度: {Math.round(canvasSettings.gridOpacity * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={canvasSettings.gridOpacity}
                      onChange={(e) => {
                        const newSettings = { ...canvasSettings, gridOpacity: parseFloat(e.target.value) };
                        setCanvasSettings(newSettings);
                        localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                      }}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Theme Selection */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                🎭 界面主题
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { name: 'dark', label: '🌙 深色', color: '#1a1a1a' },
                  { name: 'light', label: '☀️ 浅色', color: '#f0f0f0' },
                  { name: 'purple', label: '💜 梦幻', color: '#2a1a4a' },
                ].map((themeOpt) => (
                  <button
                    key={themeOpt.name}
                    onClick={() => {
                      const newSettings = { ...canvasSettings, theme: themeOpt.name };
                      setCanvasSettings(newSettings);
                      localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: canvasSettings.theme === themeOpt.name ? themeOpt.color : '#222',
                      border: canvasSettings.theme === themeOpt.name ? '2px solid #87CEEB' : '1px solid #333',
                      borderRadius: '6px',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    {themeOpt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Zoom & Node Transparency */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                  🔍 缩放速度: {(canvasSettings.zoomSpeed * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={canvasSettings.zoomSpeed}
                  onChange={(e) => {
                    const newSettings = { ...canvasSettings, zoomSpeed: parseFloat(e.target.value) };
                    setCanvasSettings(newSettings);
                    localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                  }}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                  👁️ 节点透明度: {Math.round(canvasSettings.nodeTransparency * 100)}%
                </label>
                <input
                  type="range"
                  min="0.3"
                  max="1"
                  step="0.05"
                  value={canvasSettings.nodeTransparency}
                  onChange={(e) => {
                    const newSettings = { ...canvasSettings, nodeTransparency: parseFloat(e.target.value) };
                    setCanvasSettings(newSettings);
                    localStorage.setItem('echo_canvas_settings', JSON.stringify(newSettings));
                  }}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={() => {
                const defaultSettings = {
                  backgroundColor: '#0a0e27',
                  gridShow: true,
                  gridSize: 20,
                  gridOpacity: 0.1,
                  theme: 'dark',
                  zoomSpeed: 1,
                  nodeTransparency: 1,
                };
                setCanvasSettings(defaultSettings);
                localStorage.setItem('echo_canvas_settings', JSON.stringify(defaultSettings));
              }}
              style={{
                width: '100%',
                padding: '10px',
                background: '#444',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              ↻ 恢复默认设置
            </button>
          </div>
        </div>
      )}

      {/* Background Image Picker Modal */}
      {isBackgroundPickerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
          }}
          onClick={(e) => {
            if (e.target.style.position === 'fixed') setIsBackgroundPickerOpen(false);
          }}
        >
          <div
            style={{
              width: '600px',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '80vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #333',
                paddingBottom: '15px',
                marginBottom: '20px',
              }}
            >
              <h2 style={{ margin: 0, color: '#FFB6C1', fontSize: '18px' }}>🖼️ 场景背景设置</h2>
              <button
                onClick={() => setIsBackgroundPickerOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#888',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Current Background Preview */}
            {sceneBackgrounds[currentFile]?.imagePath && (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  📸 当前背景预览
                </label>
                <div
                  style={{
                    width: '100%',
                    height: '150px',
                    backgroundImage: `url('${sceneBackgrounds[currentFile].imagePath}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    borderRadius: '8px',
                    border: '1px solid #333',
                    marginBottom: '12px',
                  }}
                />
              </div>
            )}

            {/* Upload New Image */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                📤 上传图片
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                      const imageData = evt.target?.result;
                      const newBg = {
                        imagePath: imageData,
                        opacity: sceneBackgrounds[currentFile]?.opacity ?? 0.6,
                        blur: sceneBackgrounds[currentFile]?.blur ?? 0,
                      };
                      setSceneBackgrounds({
                        ...sceneBackgrounds,
                        [currentFile]: newBg,
                      });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#111',
                  color: '#aaa',
                  border: '2px dashed #444',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              />
              <p style={{ fontSize: '11px', color: '#666', marginTop: '6px', margin: '6px 0 0 0' }}>
                💡 支持 JPG、PNG、WebP 等格式，建议分辨率不低于 1920x1080
              </p>
            </div>

            {/* Image Assets Library */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                🎨 已导入的图片资源
              </label>
              {nodes
                .filter((n) => n.type === 'image' && n.data.assetType === 'background')
                .length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {nodes
                    .filter((n) => n.type === 'image' && n.data.assetType === 'background')
                    .map((node) => (
                      <button
                        key={node.id}
                        onClick={() => {
                          const bgNode = node.data.url;
                          if (bgNode) {
                            const newBg = {
                              imagePath: bgNode,
                              opacity: sceneBackgrounds[currentFile]?.opacity ?? 0.6,
                              blur: sceneBackgrounds[currentFile]?.blur ?? 0,
                            };
                            setSceneBackgrounds({
                              ...sceneBackgrounds,
                              [currentFile]: newBg,
                            });
                          }
                        }}
                        style={{
                          padding: '8px',
                          background: '#222',
                          border: sceneBackgrounds[currentFile]?.imagePath === node.data.url ? '2px solid #FFB6C1' : '1px solid #333',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          transition: '0.2s',
                        }}
                        onMouseOver={(e) => (e.target.style.background = '#333')}
                        onMouseOut={(e) => (e.target.style.background = '#222')}
                      >
                        <div
                          style={{
                            width: '100%',
                            height: '80px',
                            backgroundImage: `url('${node.data.url}')`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            borderRadius: '4px',
                            marginBottom: '6px',
                            border: '1px solid #444',
                          }}
                        />
                        <div style={{ fontSize: '11px', color: '#aaa' }}>
                          {node.data.customId || node.id}
                        </div>
                      </button>
                    ))}
                </div>
              ) : (
                <div style={{ padding: '20px', background: '#111', borderRadius: '8px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                  暂无背景图片资源。请先在画布中添加背景图片节点。
                </div>
              )}
            </div>

            {/* Background Settings */}
            {sceneBackgrounds[currentFile]?.imagePath && (
              <div style={{ marginBottom: '20px', padding: '15px', background: '#222', borderRadius: '8px' }}>
                <label style={{ fontSize: '12px', color: '#aaa', display: 'block', marginBottom: '12px', fontWeight: 'bold' }}>
                  ⚙️ 背景调整
                </label>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                    不透明度: {Math.round((sceneBackgrounds[currentFile]?.opacity ?? 0.6) * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={sceneBackgrounds[currentFile]?.opacity ?? 0.6}
                    onChange={(e) => {
                      const newBg = {
                        ...sceneBackgrounds[currentFile],
                        opacity: parseFloat(e.target.value),
                      };
                      setSceneBackgrounds({
                        ...sceneBackgrounds,
                        [currentFile]: newBg,
                      });
                    }}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#888', display: 'block', marginBottom: '4px' }}>
                    模糊: {sceneBackgrounds[currentFile]?.blur ?? 0}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="1"
                    value={sceneBackgrounds[currentFile]?.blur ?? 0}
                    onChange={(e) => {
                      const newBg = {
                        ...sceneBackgrounds[currentFile],
                        blur: parseInt(e.target.value),
                      };
                      setSceneBackgrounds({
                        ...sceneBackgrounds,
                        [currentFile]: newBg,
                      });
                    }}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {sceneBackgrounds[currentFile]?.imagePath && (
                <button
                  onClick={() => {
                    const newBgs = { ...sceneBackgrounds };
                    delete newBgs[currentFile];
                    setSceneBackgrounds(newBgs);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#552222',
                    color: '#ffaaaa',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                >
                  🗑️ 删除背景
                </button>
              )}
              <button
                onClick={() => setIsBackgroundPickerOpen(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#333',
                  color: '#fff',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                ✓ 完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {isStatsOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
          }}
          onClick={(e) => {
            if (e.target.style.position === 'fixed') setIsStatsOpen(false);
          }}
        >
          <div
            style={{
              width: '720px',
              maxWidth: '92vw',
              maxHeight: '85vh',
              overflowY: 'auto',
              background: '#1a1a1a',
              border: '1px solid #444',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #333',
                paddingBottom: '15px',
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: '#FFD700', fontSize: '20px' }}>
                  📊 项目统计
                </h2>
                <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                  当前场景：{currentFile}
                </div>
              </div>
              <button
                onClick={() => setIsStatsOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#888',
                  fontSize: '28px',
                  cursor: 'pointer',
                  padding: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Overview Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '12px',
              }}
            >
              {[
                ['总节点数', graphStats.totalNodes, '#87CEEB'],
                ['总连线数', graphStats.totalEdges, '#FFD700'],
                ['起始节点', graphStats.startNodes, '#98FB98'],
                ['分支数量', graphStats.branchCount, '#FFB6C1'],
                ['图深度', graphStats.graphDepth, '#DDA0DD'],
                ['孤立节点', orphanNodeCount, '#FF8A80'],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  style={{
                    background: '#222',
                    border: '1px solid #333',
                    borderRadius: '10px',
                    padding: '14px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>{label}</div>
                  <div style={{ fontSize: '26px', fontWeight: 'bold', color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Node Type Breakdown */}
            <div
              style={{
                background: '#222',
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '16px',
              }}
            >
              <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: '12px', fontSize: '15px' }}>
                🧩 节点类型分布
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: '10px',
                  fontSize: '13px',
                }}
              >
                <div style={{ color: '#ddd' }}>💬 对话节点：<b>{graphStats.dialogueNodes}</b></div>
                <div style={{ color: '#ddd' }}>🤔 条件节点：<b>{graphStats.conditionNodes}</b></div>
                <div style={{ color: '#ddd' }}>⚙️ 动作节点：<b>{graphStats.actionNodes}</b></div>
                <div style={{ color: '#ddd' }}>🖼️ 图片节点：<b>{graphStats.imageNodes}</b></div>
                <div style={{ color: '#ddd' }}>🎵 音频节点：<b>{graphStats.audioNodes}</b></div>
                <div style={{ color: '#ddd' }}>📌 便签节点：<b>{graphStats.stickyNodes}</b></div>
              </div>
            </div>

            {/* Flow Info */}
            <div
              style={{
                background: '#222',
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '16px',
              }}
            >
              <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: '12px', fontSize: '15px' }}>
                🔀 流程结构
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                <div>普通连线（Auto）：<b style={{ color: '#8fc7ff' }}>{graphStats.autoEdges}</b></div>
                <div>选项连线（Choice）：<b style={{ color: '#FFD700' }}>{graphStats.choiceEdges}</b></div>
                <div>平均分支系数：<b style={{ color: '#98FB98' }}>{graphStats.avgBranchFactor}</b></div>
              </div>
            </div>

            {/* Data Health */}
            <div
              style={{
                background: '#222',
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '16px',
              }}
            >
              <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: '12px', fontSize: '15px' }}>
                🩺 数据健康检查
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <div style={{ color: startNodeList.length === 1 ? '#98FB98' : '#ffb4b4' }}>
                  {startNodeList.length === 1
                    ? '✅ 起始节点数量正常（1个）'
                    : `⚠️ 起始节点数量异常：当前有 ${startNodeList.length} 个`}
                </div>

                <div style={{ color: orphanNodeCount === 0 ? '#98FB98' : '#ffb4b4' }}>
                  {orphanNodeCount === 0
                    ? '✅ 没有孤立节点'
                    : `⚠️ 存在 ${orphanNodeCount} 个孤立节点（没有任何连线）`}
                </div>

                <div style={{ color: invalidDialogueCount === 0 ? '#98FB98' : '#ffb4b4' }}>
                  {invalidDialogueCount === 0
                    ? '✅ 所有对话节点都有文本'
                    : `⚠️ 有 ${invalidDialogueCount} 个对话节点文本为空`}
                </div>

                <div style={{ color: duplicateCustomIdInfo.length === 0 ? '#98FB98' : '#ffb4b4' }}>
                  {duplicateCustomIdInfo.length === 0
                    ? '✅ 没有重复的 customId'
                    : `⚠️ 存在 ${duplicateCustomIdInfo.length} 组重复编号`}
                </div>
              </div>

              {duplicateCustomIdInfo.length > 0 && (
                <div
                  style={{
                    marginTop: '12px',
                    background: '#111',
                    border: '1px solid #442222',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '12px',
                    color: '#ffb4b4',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {duplicateCustomIdInfo.map((item) => (
                    <div key={item.customId}>
                      编号 <b>{item.customId}</b> 重复了 {item.count} 次
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                paddingTop: '8px',
              }}
            >
              <button
                onClick={() => setIsStatsOpen(false)}
                style={{
                  padding: '10px 14px',
                  background: '#333',
                  color: '#fff',
                  border: '1px solid #444',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Playtest Overlay */}
      {isPlaying && (
        <div
          onClick={() => {
            if (choiceEdges.length === 0 && autoEdges.length === 1) {
              const result = advanceFromNode(autoEdges[0].target, runtimeVars);
              setRuntimeVars(result.nextVars || {});
              setPlayNodeId(result.nextNodeId);
              if (result.nextNodeId) {
                const nextNode = nodes.find((n) => n.id === result.nextNodeId);
                setPlayHistory((p) => [...p, nextNode].filter(Boolean));
              }
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: '#000',
            backgroundImage: currentBgAsset?.data?.url ? `url(${currentBgAsset.data.url})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingBottom: '100px',
            cursor: choiceEdges.length === 0 && autoEdges.length === 1 ? 'pointer' : 'default',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `rgba(0,0,0,${currentPlayNode?.data?.backgroundDarkness ?? 0.45})`,
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: '10px', zIndex: 10 }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowVarPanel((v) => !v);
              }}
              style={{
                padding: '10px 20px',
                background: 'rgba(50,50,50,0.8)',
                color: '#98FB98',
                border: '1px solid rgba(152,251,152,0.25)',
                borderRadius: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
              }}
            >
              🧮 变量面板
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowPlayLog(!showPlayLog);
              }}
              style={{
                padding: '10px 20px',
                background: 'rgba(50,50,50,0.8)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
              }}
            >
              📜 {showPlayLog ? '关闭历史' : '历史记录'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const confirmExit = window.confirm(
                  `⚠️ 确定要退出试玩吗？当前对话历史（${playHistory.length} 条）将被清除。\n\n点击"确认"退出，"取消"继续试玩。`
                );
                if (confirmExit) {
                  setIsPlaying(false);
                  setPlayHistory([]);
                  setPlayNodeId(null);
                }
              }}
              style={{
                padding: '10px 20px',
                background: '#e63946',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                boxShadow: '0 4px 10px rgba(230, 57, 70, 0.3)',
              }}
            >
              ✖ 退出试玩
            </button>
          </div>

          {runtimeExprError && (
            <div
              style={{
                position: 'absolute',
                top: 80,
                left: '50%',
                transform: 'translateX(-50%)',
                maxWidth: '720px',
                background: 'rgba(120,20,20,0.92)',
                color: '#ffd6d6',
                border: '1px solid rgba(255,120,120,0.35)',
                borderRadius: '10px',
                padding: '10px 14px',
                zIndex: 20,
                fontSize: '13px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>表达式运行错误</div>
              <div style={{ lineHeight: '1.6' }}>{runtimeExprError}</div>
            </div>
          )}

          {showPlayLog && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 130,
                right: 20,
                width: '400px',
                bottom: '120px',
                background: 'rgba(20,20,20,0.85)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '20px',
                overflowY: 'auto',
                zIndex: 5,
                display: 'flex',
                flexDirection: 'column',
                gap: '15px',
                backdropFilter: 'blur(20px)',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: '#FFD700',
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                  paddingBottom: '10px',
                }}
              >
                剧本历史记录
              </h3>
              {playHistory.map((n, i) => (
                <div key={i} style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  {n.type === 'dialogue' && (
                    <>
                      <span
                        style={{
                          color: resolveSpeakerColor(n.data.speaker, n.data.speakerColor, gameDB),
                          fontWeight: 'bold',
                        }}
                      >
                        {n.data.speaker}:{' '}
                      </span>
                      <span style={{ color: '#e0e0e0' }}>{n.data.text}</span>
                    </>
                  )}
                  {n.type === 'action' && <span style={{ color: '#b266ff' }}>[执行] {n.data.actionExpr}</span>}
                  {n.type === 'condition' && <span style={{ color: '#FFD700' }}>[判定] {n.data.conditionExpr}</span>}
                </div>
              ))}
            </div>
          )}

          {showVarPanel && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 130,
                left: 20,
                width: '360px',
                maxHeight: '60vh',
                background: 'rgba(20,20,20,0.88)',
                border: '1px solid rgba(152,251,152,0.16)',
                borderRadius: '12px',
                padding: '18px',
                overflowY: 'auto',
                zIndex: 5,
                backdropFilter: 'blur(20px)',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: '#98FB98',
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                  paddingBottom: '10px',
                  marginBottom: '12px',
                }}
              >
                运行时变量
              </h3>

              {Object.keys(runtimeVars).length === 0 ? (
                <div style={{ color: '#888', fontSize: '13px' }}>当前没有变量。</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(runtimeVars).map(([key, value]) => (
                    <div
                      key={key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '8px 10px',
                        background: '#111',
                        borderRadius: '8px',
                        border: '1px solid #222',
                        fontSize: '13px',
                      }}
                    >
                      <span style={{ color: '#ccc', fontFamily: 'monospace' }}>{key}</span>
                      <span style={{ color: '#98FB98', fontFamily: 'monospace' }}>
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentPtAsset?.data?.url && (
            <img
              src={currentPtAsset.data.url}
              alt="Portrait"
              style={{
                position: 'absolute',
                bottom: '140px',
                maxHeight: `${Math.max(40, (currentPlayNode?.data?.portraitScale || 1) * 70)}vh`,
                maxWidth: '45vw',
                objectFit: 'contain',
                pointerEvents: 'none',
                filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.5))',
                zIndex: 1,
                ...ptPosStyle,
              }}
            />
          )}

          {currentPlayNode && currentPlayNode.type === 'dialogue' ? (
            <div style={{ width: '80%', maxWidth: '900px', zIndex: 2, position: 'relative' }}>
              {currentPlayNode.data.states && currentPlayNode.data.states.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  {currentPlayNode.data.states.map((state, idx) => {
                    const tagConfig = gameDB.tags.find((t) => t.name === state);
                    return (
                      <span
                        key={idx}
                        style={{
                          background: tagConfig ? tagConfig.color : '#444',
                          color: '#fff',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          boxShadow: '0 2px 5px rgba(0,0,0,0.5)',
                        }}
                      >
                        {state}
                      </span>
                    );
                  })}
                </div>
              )}
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: resolveSpeakerColor(currentPlayNode.data.speaker, currentPlayNode.data.speakerColor, gameDB),
                  marginBottom: '10px',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
                }}
              >
                {currentPlayNode.data.speaker}{' '}
                {currentPlayNode.data.emotion ? (
                  <span style={{ fontSize: '18px', color: '#ccc' }}>[{currentPlayNode.data.emotion}]</span>
                ) : (
                  ''
                )}
              </div>

              <div
                style={{
                  background: 'linear-gradient(135deg, rgba(30,30,30,0.9), rgba(15,15,15,0.9))',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '16px',
                  padding: '30px',
                  fontSize: '20px',
                  lineHeight: '1.8',
                  minHeight: '160px',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                }}
              >
                {currentPlayNode.data.text}
                {(currentPlayNode.data.condition || currentPlayNode.data.effect) && (
                  <div
                    style={{
                      marginTop: '25px',
                      fontSize: '14px',
                      color: '#7CFF7C',
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                      paddingTop: '15px',
                    }}
                  >
                    {currentPlayNode.data.condition && (
                      <div>
                        👉 <span style={{ opacity: 0.7 }}>检测条件:</span> {currentPlayNode.data.condition}
                      </div>
                    )}
                    {currentPlayNode.data.effect && (
                      <div style={{ marginTop: '5px' }}>
                        👉 <span style={{ opacity: 0.7 }}>执行效果:</span> {currentPlayNode.data.effect}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {choiceEdges.length === 0 && autoEdges.length === 1 && (
                <div
                  style={{
                    marginTop: '20px',
                    textAlign: 'center',
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: '15px',
                    animation: 'pulse 2s infinite',
                  }}
                >
                  点击屏幕任意位置继续 →
                </div>
              )}

              {choiceEdges.length === 0 && autoEdges.length > 1 && (
                <div style={{ marginTop: '20px', textAlign: 'center', color: '#ffb4b4', fontSize: '15px' }}>
                  当前节点存在多个普通连线，无法判定默认跳转。
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginTop: '35px',
                  alignItems: 'center',
                }}
              >
                {choiceEdges.map((edge) => (
                  <button
                    key={edge.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      const result = advanceFromNode(edge.target, runtimeVars);
                      setRuntimeVars(result.nextVars || {});
                      setPlayNodeId(result.nextNodeId);
                      if (result.nextNodeId) {
                        const nextNode = nodes.find((n) => n.id === result.nextNodeId);
                        setPlayHistory((p) => [...p, nextNode].filter(Boolean));
                      }
                    }}
                    style={{
                      width: '65%',
                      padding: '16px',
                      background: 'rgba(40,40,40,0.9)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      fontSize: '18px',
                      borderRadius: '30px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      backdropFilter: 'blur(5px)',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = 'rgba(70,70,70,0.9)';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'rgba(40,40,40,0.9)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    {edge.label || '继续'}
                  </button>
                ))}
              </div>
            </div>
          ) : !currentPlayNode ? (
            <div style={{ color: '#FFD700', fontSize: '24px', zIndex: 2 }}>[剧本结束 / END]</div>
          ) : null}
        </div>
      )}

      {/* Main Canvas Area */}
      <div 
        style={{ 
          flexGrow: 1, 
          position: 'relative',
          overflow: 'hidden',
          background: canvasSettings.backgroundColor,
          opacity: isSceneTransitioning ? 0 : 1,
          transition: 'opacity 0.3s ease-in-out',
        }} 
        ref={reactFlowWrapper}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDrop(e);
        }}
      >
        {/* Background Layer */}
        {sceneBackgrounds[currentFile]?.imagePath && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              backgroundImage: `url('${sceneBackgrounds[currentFile].imagePath}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              filter: `blur(${sceneBackgrounds[currentFile]?.blur ?? 0}px)`,
              opacity: sceneBackgrounds[currentFile]?.opacity ?? 0.6,
              transform: 'scale(1.02)',
            }}
          />
        )}

        {/* Grid Layer */}
        <div
          className="echo-canvas-grid"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            pointerEvents: 'none',
            opacity: canvasSettings.gridShow ? 1 : 0,
          }}
        />

        {/* Content Layer */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }}>
        <input
          ref={importInputRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              try {
                await readJsonFile(f);
              } catch (err) {
                alert(`❌ 读取失败: ${err.message}`);
              }
              e.target.value = '';
            }
          }}
        />

        <input
          ref={excelImportInputRef}
          type="file"
          accept=".xlsx,.xls"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              try {
                await importFromExcel(f);
              } catch (err) {
                console.error(err);
                alert(`❌ Excel 导入失败: ${err.message}`);
              }
              e.target.value = '';
            }
          }}
        />

        <input
          ref={assetImportInputRef}
          type="file"
          accept="image/*,audio/*"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              try {
                await importAssetFile(f);
              } catch (err) {
                console.error(err);
                alert(`❌ 资源导入失败: ${err.message}`);
              }
              e.target.value = '';
            }
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            display: 'flex',
            gap: '10px',
            background: 'rgba(25, 25, 25, 0.85)',
            backdropFilter: 'blur(16px)',
            padding: '10px 16px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '96%',
            pointerEvents: 'auto',
          }}
        >
          <button
            onClick={() => setIsDBManagerOpen(true)}
            style={{
              padding: '8px 12px',
              background: '#333',
              color: '#FFD700',
              border: '1px solid #444',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
            }}
          >
            🗃️ 数据库
          </button>

          <button
            onClick={() => setIsBackgroundPickerOpen(true)}
            style={{
              padding: '8px 12px',
              background: '#333',
              color: '#FFB6C1',
              border: '1px solid #444',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
              title: '为当前场景设置背景图片',
              position: 'relative',
            }}
          >
            🖼️ 背景
            {sceneBackgrounds[currentFile]?.imagePath && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  width: '10px',
                  height: '10px',
                  background: '#4CAF50',
                  border: '1px solid #87CEEB',
                  borderRadius: '50%',
                }}
              />
            )}
          </button>

          <button
            onClick={() => setIsStatsOpen(true)}
            style={{
              padding: '8px 12px',
              background: '#333',
              color: '#FFD700',
              border: '1px solid #444',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
              title: '查看项目统计信息',
            }}
          >
            📊 统计
          </button>

          <button
            onClick={() => setIsCanvasSettingsOpen(true)}
            style={{
              padding: '8px 12px',
              background: '#333',
              color: '#87CEEB',
              border: '1px solid #444',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
              title: '自定义画布外观',
            }}
          >
            ⚙️ 画布
          </button>

          <button
            onClick={() => setIsHelpOpen(true)}
            style={{
              padding: '8px 12px',
              background: '#333',
              color: '#98FB98',
              border: '1px solid #444',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
              title: '查看快捷键和使用说明',
            }}
          >
            ❓ 帮助
          </button>

          <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(0,0,0,0.3)',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <select
              className="echo-select"
              value={currentFile}
              onChange={(e) => {
                const newFile = e.target.value;
                if (newFile !== currentFile) {
                  console.log('切换场景:', currentFile, '=>', newFile);
                  setCurrentFile(newFile);
                  setIsSceneTransitioning(false);
                }
              }}
              style={{
                padding: '6px 10px',
                background: 'transparent',
                color: '#FFD700',
                border: 'none',
                outline: 'none',
                maxWidth: '120px',
                fontWeight: 'bold',
                pointerEvents: 'auto',
              }}
            >
              {fileList.map((f) => (
                <option key={f} value={f} style={{ background: '#222' }}>
                  📁 {f}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                console.log('新建按钮被点击');
                handleCreateFile();
              }}
              title="新建场景"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 6px', color: '#aaa' }}
              onMouseOver={(e) => (e.target.style.color = '#fff')}
              onMouseOut={(e) => (e.target.style.color = '#aaa')}
            >
              ➕
            </button>
            <button
              type="button"
              onClick={() => {
                console.log('重命名按钮被点击');
                handleRenameFile();
              }}
              title="重命名"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 6px', color: '#aaa' }}
              onMouseOver={(e) => (e.target.style.color = '#fff')}
              onMouseOut={(e) => (e.target.style.color = '#aaa')}
            >
              ✏️
            </button>
            <button
              type="button"
              onClick={() => {
                console.log('删除按钮被点击');
                handleDeleteFile();
              }}
              title="删除场景"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 6px', color: '#aaa' }}
              onMouseOver={(e) => (e.target.style.color = '#ff4444')}
              onMouseOut={(e) => (e.target.style.color = '#aaa')}
            >
              🗑️
            </button>
          </div>

          {sceneInputMode && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(0,0,0,0.45)',
                padding: '6px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <input
                className="echo-input"
                autoFocus
                type="text"
                value={sceneInputValue}
                onChange={(e) => setSceneInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitSceneInput();
                  if (e.key === 'Escape') cancelSceneInput();
                }}
                placeholder={sceneInputMode === 'create' ? '输入新场景名' : '输入新名称'}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#fff',
                  width: '160px',
                  fontSize: '13px',
                }}
              />
              <button
                onClick={submitSceneInput}
                style={{
                  padding: '8px 10px',
                  background: '#2e7d32',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                确认
              </button>
              <button
                onClick={cancelSceneInput}
                style={{
                  padding: '8px 10px',
                  background: '#444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                取消
              </button>
            </div>
          )}

          <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              className="echo-input"
              type="text"
              placeholder="🔍 搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(0,0,0,0.3)',
                color: '#fff',
                width: '120px',
                fontSize: '13px',
              }}
            />
            {searchQuery && (
              <span
                style={{
                  fontSize: '11px',
                  color: searchResultCount > 0 ? '#98FB98' : '#ff9b9b',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap',
                  background: 'rgba(255,255,255,0.05)',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: `1px solid ${searchResultCount > 0 ? 'rgba(152,251,152,0.2)' : 'rgba(255,155,155,0.2)'}`,
                }}
              >
                {searchResultCount > 0 ? `✓ ${searchResultCount} 个` : '无结果'}
              </span>
            )}
          </div>

          <button
            onClick={onLayout}
            style={{
              padding: '8px 14px',
              background: 'rgba(255, 123, 0, 0.2)',
              color: '#ff9d42',
              border: '1px solid rgba(255, 123, 0, 0.4)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold',
              transition: '0.2s',
            }}
          >
            ✨排版
          </button>

          <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

            <div style={{ position: 'relative', display: 'inline-block' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setToolbarMenuOpen(toolbarMenuOpen === 'nodes' ? null : 'nodes');
              }}
              style={{
                padding: '8px 14px',
                background: 'linear-gradient(180deg, #7cb342, #558b2f)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold',
                boxShadow: '0 2px 6px rgba(124, 179, 66, 0.4)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              ➕ 新建节点
              <span style={{ fontSize: '12px' }}>▼</span>
            </button>
            {toolbarMenuOpen === 'nodes' && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '4px',
                  background: 'rgba(25, 25, 25, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.5)',
                  minWidth: '160px',
                  zIndex: 1000,
                  backdropFilter: 'blur(10px)',
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addNode('dialogue');
                    setToolbarMenuOpen(null);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    background: 'transparent',
                    color: '#fff',
                    border: 'none',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    cursor: 'pointer',
                    fontSize: '13px',
                    textAlign: 'left',
                    transition: '0.15s',
                  }}
                  onMouseOver={(e) => (e.target.style.background = 'rgba(76, 175, 80, 0.15)')}
                  onMouseOut={(e) => (e.target.style.background = 'transparent')}
                >
                  💬 对话（Dialogue）
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addNode('condition');
                    setToolbarMenuOpen(null);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    background: 'transparent',
                    color: '#fff',
                    border: 'none',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    cursor: 'pointer',
                    fontSize: '13px',
                    textAlign: 'left',
                    transition: '0.15s',
                  }}
                  onMouseOver={(e) => (e.target.style.background = 'rgba(212, 160, 0, 0.15)')}
                  onMouseOut={(e) => (e.target.style.background = 'transparent')}
                >
                  🤔 条件（Condition）
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addNode('action');
                    setToolbarMenuOpen(null);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    background: 'transparent',
                    color: '#fff',
                    border: 'none',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    cursor: 'pointer',
                    fontSize: '13px',
                    textAlign: 'left',
                    transition: '0.15s',
                  }}
                  onMouseOver={(e) => (e.target.style.background = 'rgba(155, 89, 182, 0.15)')}
                  onMouseOut={(e) => (e.target.style.background = 'transparent')}
                >
                  ⚙️ 执行（Action）
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              gap: '4px',
              background: 'rgba(0,0,0,0.3)',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <button
              onClick={() => addNode('sticky')}
              title="便签"
              style={{ padding: '6px 10px', background: 'transparent', color: '#d4ca20', border: 'none', cursor: 'pointer', fontSize: '13px' }}
            >
              📌
            </button>
            <button
              onClick={() => addNode('image')}
              title="图片"
              style={{ padding: '6px 10px', background: 'transparent', color: '#9370DB', border: 'none', cursor: 'pointer', fontSize: '13px' }}
            >
              🖼️
            </button>
            <button
              onClick={() => addNode('audio')}
              title="音频"
              style={{ padding: '6px 10px', background: 'transparent', color: '#2E8B57', border: 'none', cursor: 'pointer', fontSize: '13px' }}
            >
              🎵
            </button>
          </div>

          <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={() => importInputRef.current?.click()}
              style={{
                padding: '8px 12px',
                background: '#333',
                color: '#fff',
                border: '1px solid #444',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              📂 读取JSON
            </button>

            <button
              onClick={() => excelImportInputRef.current?.click()}
              style={{
                padding: '8px 12px',
                background: '#333',
                color: '#4CAF50',
                border: '1px solid #444',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              📥 导入表
            </button>

            <button
              onClick={() => assetImportInputRef.current?.click()}
              style={{
                padding: '8px 12px',
                background: '#333',
                color: '#FFB6C1',
                border: '1px solid #444',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              🖼️ 导入资源
            </button>

            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setToolbarMenuOpen(toolbarMenuOpen === 'export' ? null : 'export');
                }}
                style={{
                  padding: '8px 12px',
                  background: '#333',
                  color: '#fff',
                  border: '1px solid #444',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                📤 导出
                <span style={{ fontSize: '12px' }}>▼</span>
              </button>
              {toolbarMenuOpen === 'export' && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '4px',
                    background: 'rgba(25, 25, 25, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.5)',
                    minWidth: '140px',
                    zIndex: 1000,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      exportProjectAsJson();
                      setToolbarMenuOpen(null);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'transparent',
                      color: '#fff',
                      border: 'none',
                      borderTop: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                      fontSize: '13px',
                      textAlign: 'left',
                      transition: '0.15s',
                    }}
                    onMouseOver={(e) => (e.target.style.background = 'rgba(200, 200, 200, 0.1)')}
                    onMouseOut={(e) => (e.target.style.background = 'transparent')}
                  >
                    💾 JSON 格式
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      exportToExcel();
                      setToolbarMenuOpen(null);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'transparent',
                      color: '#fff',
                      border: 'none',
                      borderTop: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                      fontSize: '13px',
                      textAlign: 'left',
                      transition: '0.15s',
                    }}
                    onMouseOver={(e) => (e.target.style.background = 'rgba(76, 175, 80, 0.15)')}
                    onMouseOut={(e) => (e.target.style.background = 'transparent')}
                  >
                    📊 Excel 表
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      exportToRenpy();
                      setToolbarMenuOpen(null);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'transparent',
                      color: '#fff',
                      border: 'none',
                      borderTop: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                      fontSize: '13px',
                      textAlign: 'left',
                      transition: '0.15s',
                    }}
                    onMouseOver={(e) => (e.target.style.background = 'rgba(255, 75, 130, 0.15)')}
                    onMouseOut={(e) => (e.target.style.background = 'transparent')}
                  >
                    🌸 RenPy 格式
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleManualSave}
              title="立即保存当前场景到本地"
              style={{
                padding: '8px 12px',
                background: 'rgba(255,215,0,0.15)',
                color: '#FFD700',
                border: '1px solid rgba(255,215,0,0.35)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                marginLeft: '4px',
                transition: '0.2s',
              }}
              onMouseOver={(e) => {
                e.target.style.background = 'rgba(255,215,0,0.25)';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'rgba(255,215,0,0.15)';
              }}
            >
              💾 手动保存
            </button>

            <button
              onClick={startPlaytest}
              style={{
                padding: '8px 16px',
                background: '#4169E1',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold',
                marginLeft: '4px',
                boxShadow: '0 2px 10px rgba(65, 105, 225, 0.4)',
              }}
            >
              ▶️ 试玩
            </button>

            {/* Import Progress Bar */}
            {importProgress.isLoading && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  marginLeft: '8px',
                  background: 'rgba(30, 150, 255, 0.12)',
                  border: '1px solid rgba(30, 150, 255, 0.3)',
                  minWidth: '200px',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '30px',
                    height: '4px',
                    background: 'rgba(30, 150, 255, 0.2)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      height: '100%',
                      background: 'linear-gradient(90deg, #1E96FF, #00D4FF)',
                      width: `${importProgress.percent}%`,
                      transition: 'width 0.3s ease',
                      borderRadius: '2px',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '12px',
                    color: '#1E96FF',
                    fontWeight: 'bold',
                    whiteSpace: 'nowrap',
                    flex: 1,
                  }}
                >
                  {importProgress.message}
                  <span style={{ marginLeft: '4px', opacity: 0.7 }}>({importProgress.percent}%)</span>
                </span>
              </div>
            )}

            {saveStatus !== 'hidden' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  marginLeft: '8px',
                  background:
                    saveStatus === 'error'
                      ? 'rgba(255, 80, 80, 0.12)'
                      : saveStatus === 'saving'
                      ? 'rgba(255, 200, 0, 0.12)'
                      : 'rgba(76, 175, 80, 0.12)',
                  border:
                    saveStatus === 'error'
                      ? '1px solid rgba(255, 80, 80, 0.25)'
                      : saveStatus === 'saving'
                      ? '1px solid rgba(255, 200, 0, 0.25)'
                      : '1px solid rgba(76, 175, 80, 0.25)',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color:
                    saveStatus === 'error'
                      ? '#ff9b9b'
                      : saveStatus === 'saving'
                      ? '#ffc800'
                      : '#98FB98',
                  whiteSpace: 'nowrap',
                }}
              >
                {saveStatus === 'saving' && (
                  <>
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>
                      ⏳
                    </span>
                    保存中...
                  </>
                )}
                {saveStatus === 'saved' && (
                  <>
                    <span>✓</span>
                    已保存
                  </>
                )}
                {saveStatus === 'error' && (
                  <>
                    <span>❌</span>
                    保存失败
                  </>
                )}
              </div>
            )}

            {/* Manual Save Button */}
            <button
              onClick={manualSave}
              title="Ctrl+S: 立即保存到本地"
              style={{
                padding: '8px 14px',
                background: saveStatus === 'error' ? '#552222' : '#234',
                color: saveStatus === 'error' ? '#ffaaaa' : '#b3e5fc',
                border: saveStatus === 'error' ? '1px solid #ff9999' : '1px solid #0077be',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
              onMouseEnter={(e) => {
                if (saveStatus === 'error') e.target.style.background = '#773333';
                else e.target.style.background = '#235';
              }}
              onMouseLeave={(e) => {
                if (saveStatus === 'error') e.target.style.background = '#552222';
                else e.target.style.background = '#234';
              }}
            >
              {saveStatus === 'error' ? '🔄' : '💾'}
              {saveStatus === 'error' ? '重试' : '保存'}
            </button>

            {/* Undo/Redo Step Counter */}
            {history.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  marginLeft: '8px',
                  background: 'rgba(159, 168, 218, 0.12)',
                  border: '1px solid rgba(159, 168, 218, 0.25)',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: '#9fa8da',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>⏮️ ⏭️</span>
                {historyIndex + 1}/{history.length} 步
              </div>
            )}
          </div>
        </div>

        <ReactFlowCmp
          nodes={renderedNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, n) => {
            setSelectedNodeId(n.id);
            setSelectedEdgeId(null);
            setEdgeMenu(null);
          }}
          onEdgeClick={(_, e) => {
            setSelectedEdgeId(e.id);
            setSelectedNodeId(null);
            setEdgeMenu(null);
          }}
          onEdgeContextMenu={(e, edge) => {
            e.preventDefault();
            e.stopPropagation();
            setSelectedEdgeId(edge.id);
            setSelectedNodeId(null);
            setEdgeMenu({ x: e.clientX, y: e.clientY, edgeId: edge.id });
          }}
          onPaneClick={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
            setEdgeMenu(null);
          }}
          onNodeDragStop={onNodeDragStop}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            e.dataTransfer.dropEffect = 'copy';
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDrop(e);
          }}
          deleteKeyCode={null}
          fitView
          onlyRenderVisibleElements={true}
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
          minZoom={0.1}
          maxZoom={4}
          // 性能优化选项
          nodesFocusable={false}
          edgesFocusable={false}
          proOptions={{ hideAttribution: true }}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          // 网格对齐
          snapToGrid={true}
          snapGrid={[15, 15]}
          // 连接设置
          connectionRadius={20}
          connectionLineType="bezier"
          // 选中提升
          elevateEdgesOnSelect={true}
          elevateNodesOnSelect={true}
          // 交互设置
          selectionOnDrag={true}
          panOnDrag={[1, 2]} // 左键和中键拖拽平移
          panOnScroll={true}
          zoomOnScroll={true}
          zoomOnPinch={true}
          zoomOnDoubleClick={true}
          // 选择模式
          selectNodesOnDrag={true}
          // 连接验证
          isValidConnection={(connection) => {
            // 防止节点连接到自身
            if (connection.source === connection.target) return false;
            
            // 防止条件节点的true/false端口连接到错误类型
            const sourceNode = nodes.find(n => n.id === connection.source);
            const targetNode = nodes.find(n => n.id === connection.target);
            
            if (sourceNode?.type === 'condition') {
              // 条件节点的true/false端口只能连接到对话节点
              if (connection.sourceHandle && targetNode?.type !== 'dialogue') {
                return false;
              }
            }
            
            // 防止图像/音频节点连接到条件节点
            if (['image', 'audio'].includes(sourceNode?.type) && targetNode?.type === 'condition') {
              return false;
            }
            
            return true;
          }}
        >
          {canvasSettings.gridShow && <Background color="rgba(255,255,255,0.08)" gap={24} size={1} />}
          <Controls
            style={{
              background: 'rgba(25,25,25,0.9)',
              border: '1px solid #444',
              fill: '#fff',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          />
          <MiniMap
            nodeColor={(n) => {
              if (n.type === 'dialogue') return n.data.isStart ? '#00FF00' : '#666';
              if (n.type === 'sticky') return '#FDFD96';
              if (n.type === 'image')
                return n.data.assetType === 'background'
                  ? '#4169E1'
                  : n.data.assetType === 'portrait'
                  ? '#FFD700'
                  : '#9370DB';
              if (n.type === 'audio') return '#2E8B57';
              if (n.type === 'condition') return '#FFD700';
              if (n.type === 'action') return '#b266ff';
              return '#444';
            }}
            style={{
              backgroundColor: 'rgba(15,15,15,0.9)',
              border: '1px solid #333',
              borderRadius: '12px',
            }}
            maskColor="rgba(0, 0, 0, 0.7)"
          />
        </ReactFlowCmp>

        {edgeMenu && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: edgeMenu.y,
              left: edgeMenu.x,
              zIndex: 99999,
              background: 'rgba(30,30,30,0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
              padding: '6px',
              minWidth: '180px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              style={{
                color: '#888',
                fontSize: '11px',
                padding: '6px 10px',
                marginBottom: '4px',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              调整连线类型
            </div>
            <button
              onClick={() => updateEdgeType(edgeMenu.edgeId, 'auto')}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '10px',
                border: 'none',
                borderRadius: '6px',
                background: 'transparent',
                color: '#8fc7ff',
                cursor: 'pointer',
                fontSize: '13px',
                transition: '0.2s',
              }}
              onMouseOver={(e) => (e.target.style.background = 'rgba(143,199,255,0.1)')}
              onMouseOut={(e) => (e.target.style.background = 'transparent')}
            >
              自动连线 (点击继续)
            </button>
            <button
              onClick={() => updateEdgeType(edgeMenu.edgeId, 'choice')}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '10px',
                border: 'none',
                borderRadius: '6px',
                background: 'transparent',
                color: '#FFD700',
                cursor: 'pointer',
                fontSize: '13px',
                transition: '0.2s',
                marginTop: '2px',
              }}
              onMouseOver={(e) => (e.target.style.background = 'rgba(255,215,0,0.1)')}
              onMouseOut={(e) => (e.target.style.background = 'transparent')}
            >
              选择连线 (作为选项)
            </button>
          </div>
        )}
        </div>

        {/* End Content Layer */}
      </div>

      {/* Inspector */}
      <div
        style={{
          width: '360px',
          background: '#141414',
          borderLeft: '1px solid #222',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
          boxShadow: '-8px 0 20px rgba(0,0,0,0.4)',
        }}
      >
        <div style={{ padding: '20px', borderBottom: '1px solid #2a2a2a', background: '#1a1a1a' }}>
          <h3
            style={{
              margin: 0,
              color: '#e0e0e0',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ color: '#8fc7ff' }}>❖</span> 属性面板
          </h3>
        </div>

        <div
          style={{
            padding: '20px',
            overflowY: 'auto',
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {/* Variable Editor */}
          <div
            style={{
              background: '#1e1e1e',
              borderRadius: '12px',
              padding: '16px',
              border: '1px solid #2a2a2a',
            }}
          >
            <div style={{ fontSize: '13px', color: '#98FB98', fontWeight: 'bold', marginBottom: '12px' }}>
              🧮 试玩初始变量
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                onClick={() => setVarEditorMode('visual')}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  background: varEditorMode === 'visual' ? 'rgba(152,251,152,0.16)' : '#111',
                  color: varEditorMode === 'visual' ? '#98FB98' : '#aaa',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                可视化编辑
              </button>
              <button
                onClick={() => setVarEditorMode('json')}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  background: varEditorMode === 'json' ? 'rgba(152,251,152,0.16)' : '#111',
                  color: varEditorMode === 'json' ? '#98FB98' : '#aaa',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                JSON 编辑
              </button>
            </div>

            {varEditorMode === 'visual' ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {varList.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.3fr 0.9fr 1fr auto',
                        gap: '8px',
                        alignItems: 'center',
                        background: '#111',
                        border: '1px solid #222',
                        borderRadius: '10px',
                        padding: '8px',
                      }}
                    >
                      <input
                        className="echo-input"
                        type="text"
                        value={item.key}
                        onChange={(e) => handleChangeVarRow(index, { key: e.target.value })}
                        placeholder="变量名，如 HP"
                        style={{
                          padding: '8px',
                          background: '#0c0c0c',
                          color: '#fff',
                          border: '1px solid #333',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontFamily: 'monospace',
                        }}
                      />

                      <select
                        className="echo-select"
                        value={item.type}
                        onChange={(e) => handleChangeVarRow(index, { type: e.target.value })}
                        style={{
                          padding: '8px',
                          background: '#0c0c0c',
                          color: '#fff',
                          border: '1px solid #333',
                          borderRadius: '6px',
                          fontSize: '12px',
                        }}
                      >
                        <option value="number">number</option>
                        <option value="boolean">boolean</option>
                        <option value="string">string</option>
                      </select>

                      {item.type === 'boolean' ? (
                        <select
                          className="echo-select"
                          value={item.value === true || item.value === 'true' ? 'true' : 'false'}
                          onChange={(e) => handleChangeVarRow(index, { value: e.target.value === 'true' })}
                          style={{
                            padding: '8px',
                            background: '#0c0c0c',
                            color: '#fff',
                            border: '1px solid #333',
                            borderRadius: '6px',
                            fontSize: '12px',
                          }}
                        >
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      ) : (
                        <input
                          className="echo-input"
                          type={item.type === 'number' ? 'number' : 'text'}
                          value={item.value}
                          onChange={(e) => handleChangeVarRow(index, { value: e.target.value })}
                          placeholder={item.type === 'number' ? '0' : '字符串值'}
                          style={{
                            padding: '8px',
                            background: '#0c0c0c',
                            color: '#fff',
                            border: '1px solid #333',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontFamily: item.type === 'string' ? 'inherit' : 'monospace',
                          }}
                        />
                      )}

                      <button
                        onClick={() => handleRemoveVarRow(index)}
                        style={{
                          padding: '8px 10px',
                          background: 'rgba(255,80,80,0.12)',
                          color: '#ff9b9b',
                          border: '1px solid rgba(255,80,80,0.22)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button
                    onClick={handleAddVarRow}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      background: 'rgba(255,255,255,0.08)',
                      color: '#ddd',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    + 新增变量
                  </button>

                  <button
                    onClick={handleApplyVisualVars}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      background: 'rgba(152,251,152,0.14)',
                      color: '#98FB98',
                      border: '1px solid rgba(152,251,152,0.3)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    应用变量
                  </button>
                </div>
              </>
            ) : (
              <textarea
                className="echo-textarea"
                value={varDraftText}
                onChange={(e) => {
                  const text = e.target.value;
                  setVarDraftText(text);
                  syncVarListFromDraftText(text);
                }}
                style={{
                  width: '100%',
                  minHeight: '130px',
                  padding: '10px',
                  background: '#111',
                  color: '#e0e0e0',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  resize: 'vertical',
                  fontSize: '12px',
                  lineHeight: '1.6',
                  fontFamily: 'monospace',
                }}
              />
            )}

            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <button
                onClick={resetRuntimeVarsFromDraft}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  background: 'rgba(152,251,152,0.14)',
                  color: '#98FB98',
                  border: '1px solid rgba(152,251,152,0.3)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                应用到运行时
              </button>
              <button
                onClick={() => {
                  const template = { HP: 100, Favorability: 0, HasKey: false };
                  setVarDraftText(JSON.stringify(template, null, 2));
                  setVarList(varsObjectToList(template));
                  setVarEditorError('');
                }}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#ccc',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                重置模板
              </button>
            </div>

            {varEditorError && (
              <div
                style={{
                  marginTop: '10px',
                  padding: '10px',
                  background: 'rgba(120,20,20,0.4)',
                  color: '#ffb8b8',
                  border: '1px solid rgba(255,120,120,0.18)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  lineHeight: '1.5',
                }}
              >
                ❌ 变量编辑错误：{varEditorError}
              </div>
            )}

            <div style={{ fontSize: '11px', color: '#777', marginTop: '8px', lineHeight: '1.6' }}>
              变量名建议使用英文、数字、下划线，且不能以数字开头。<br />
              示例：HP / Favorability / HasKey / PlayerName
            </div>
          </div>

          {/* Dialogue Inspector */}
          {selectedNode && selectedNode.type === 'dialogue' && (
            <>
              <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #2a2a2a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', color: '#888', marginBottom: '2px' }}>内部 ID</div>
                    <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#666', marginBottom: '8px' }}>
                      {selectedNode.id}
                    </div>

                    <div style={{ fontSize: '11px', color: '#888', marginBottom: '2px' }}>剧情编号 / Excel ID</div>
                    <input
                      className="echo-input"
                      type="text"
                      value={selectedNode.data.customId || ''}
                      onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                      onBlur={(e) => updateNodeData('customId', e.target.value)}
                      placeholder="如 N001"
                      style={{
                        width: '100%',
                        padding: '6px 8px',
                        background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                        color: '#fff',
                        border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                      }}
                    />
                    {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                      <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                        ⚠️ 编号已被其他节点使用！请更改为其他编号。
                      </div>
                    )}
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      background: selectedNode.data.isStart ? 'rgba(0,255,0,0.1)' : 'rgba(255,255,255,0.05)',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: `1px solid ${selectedNode.data.isStart ? 'rgba(0,255,0,0.3)' : 'transparent'}`,
                      transition: '0.2s',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedNode.data.isStart || false}
                      onChange={(e) => updateNodeData('isStart', e.target.checked)}
                      style={{ cursor: 'pointer', margin: 0 }}
                    />
                    <span style={{ fontSize: '12px', color: selectedNode.data.isStart ? '#00FF00' : '#aaa', fontWeight: 'bold' }}>
                      设为起点
                    </span>
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>讲话人 (可自由输入 / 匹配数据库)</label>
                    <input
                      className="echo-input"
                      list="speaker-presets"
                      value={selectedNode.data.speaker || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const charConfig = gameDB.characters.find((c) => c.name === val);
                        updateNodeData('speaker', val, { snapshot: false });
                        updateNodeData(
                          'speakerColor',
                          resolveSpeakerColor(val, charConfig?.color || selectedNode.data.speakerColor, gameDB),
                          { snapshot: false }
                        );
                      }}
                      onBlur={(e) => {
                        const val = e.target.value;
                        const charConfig = gameDB.characters.find((c) => c.name === val);
                        updateNodeData('speaker', val, { snapshot: false });
                        updateNodeData(
                          'speakerColor',
                          resolveSpeakerColor(val, charConfig?.color || selectedNode.data.speakerColor, gameDB),
                          { snapshot: true }
                        );
                      }}
                      placeholder="如：许默 / 路人甲 / 系统"
                      style={{
                        padding: '8px 10px',
                        background: '#111',
                        color: '#fff',
                        border: '1px solid #333',
                        borderRadius: '6px',
                        fontSize: '13px',
                      }}
                    />
                    <datalist id="speaker-presets">
                      {gameDB.characters.map((char) => (
                        <option key={char.id} value={char.name} />
                      ))}
                      {Object.keys(PRESET_COLORS).map((name) => (
                        <option key={`preset_${name}`} value={name} />
                      ))}
                    </datalist>
                  </div>
                  <div style={{ width: '60px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>颜色</label>
                    <input
                      type="color"
                      value={selectedNode.data.speakerColor || '#555555'}
                      onChange={(e) => updateNodeData('speakerColor', e.target.value, { snapshot: false })}
                      onBlur={(e) => updateNodeData('speakerColor', e.target.value)}
                      style={{
                        width: '100%',
                        height: '35px',
                        padding: '2px',
                        background: '#111',
                        border: '1px solid #333',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                  <label style={{ fontSize: '12px', color: '#888' }}>表情标注 (如微笑/愤怒)</label>
                  <input
                    className="echo-input"
                    type="text"
                    value={selectedNode.data.emotion || ''}
                    onChange={(e) => updateNodeData('emotion', e.target.value, { snapshot: false })}
                    onBlur={(e) => updateNodeData('emotion', e.target.value)}
                    placeholder="选填..."
                    style={{
                      padding: '8px 10px',
                      background: '#111',
                      color: '#fff',
                      border: '1px solid #333',
                      borderRadius: '6px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px dashed #333', paddingTop: '12px' }}>
                  <label style={{ fontSize: '12px', color: '#888' }}>角色状态 / 心情词条</label>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '5px',
                      padding: '8px',
                      background: '#111',
                      borderRadius: '4px',
                      border: '1px dashed #444',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#666', width: '100%' }}>快速应用库中词条:</span>
                    {gameDB.tags.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => {
                          const currentStates = selectedNode.data.states || [];
                          if (!currentStates.includes(tag.name)) {
                            updateNodeData('states', [...currentStates, tag.name]);
                          }
                        }}
                        style={{
                          background: tag.color,
                          color: '#fff',
                          border: 'none',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          cursor: 'pointer',
                          transition: '0.2s',
                        }}
                      >
                        + {tag.name}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                    {selectedNode.data.states?.map((state, idx) => {
                      const tagConfig = gameDB.tags.find((t) => t.name === state);
                      return (
                        <span
                          key={idx}
                          style={{
                            background: tagConfig ? tagConfig.color : '#333',
                            color: '#fff',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            border: '1px solid rgba(255,255,255,0.1)',
                          }}
                        >
                          {state}
                          <span
                            style={{ cursor: 'pointer', color: '#ffaaaa', fontWeight: 'bold' }}
                            onClick={() => {
                              const newStates = [...selectedNode.data.states];
                              newStates.splice(idx, 1);
                              updateNodeData('states', newStates);
                            }}
                          >
                            ×
                          </span>
                        </span>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder="输入自定义词条并按回车..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        const currentStates = selectedNode.data.states || [];
                        const newValue = e.target.value.trim();
                        if (!currentStates.includes(newValue)) {
                          updateNodeData('states', [...currentStates, newValue]);
                        }

                        if (!gameDB.tags.some((t) => t.name === newValue)) {
                          const newTag = { id: `t${Date.now()}`, name: newValue, color: '#555555' };
                          setGameDB((prev) => ({ ...prev, tags: [...prev.tags, newTag] }));
                        }
                        e.target.value = '';
                      }
                    }}
                    style={{
                      padding: '8px 10px',
                      background: '#111',
                      color: '#fff',
                      border: '1px dashed #444',
                      borderRadius: '6px',
                      fontSize: '12px',
                      marginTop: '4px',
                    }}
                  />
                </div>
              </div>

              <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #2a2a2a' }}>
                <label style={{ fontSize: '12px', color: '#888', marginBottom: '8px', display: 'block' }}>台词正文</label>
                <textarea
                  className="echo-textarea"
                  value={selectedNode.data.text || ''}
                  onChange={(e) => updateNodeData('text', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('text', e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '140px',
                    padding: '10px',
                    background: '#111',
                    color: '#e0e0e0',
                    border: '1px solid #333',
                    borderRadius: '8px',
                    resize: 'vertical',
                    fontSize: '14px',
                    lineHeight: '1.6',
                  }}
                />
              </div>

              <div
                style={{
                  background: '#1e1e1e',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1px solid #2a2a2a',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#888' }}>触发条件 (Condition，试玩时会真实判定)</label>
                  <input
                    className="echo-input"
                    type="text"
                    value={selectedNode.data.condition || ''}
                    onChange={(e) => updateNodeData('condition', e.target.value, { snapshot: false })}
                    onBlur={(e) => updateNodeData('condition', e.target.value)}
                    placeholder="例: HP > 20 && HasKey === true"
                    style={{
                      padding: '8px 10px',
                      background: '#111',
                      color: '#fff',
                      border: '1px solid #333',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                    }}
                  />
                  {selectedRenderedNode?.data?.validation && !selectedRenderedNode.data.validation.conditionOk && (
                    <div style={{ marginTop: '6px', fontSize: '12px', color: '#ff9b9b', lineHeight: '1.5' }}>
                      ❌ 条件表达式错误：{selectedRenderedNode.data.validation.conditionError}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#888' }}>执行效果 (Effect，进入节点时执行)</label>
                  <input
                    className="echo-input"
                    type="text"
                    value={selectedNode.data.effect || ''}
                    onChange={(e) => updateNodeData('effect', e.target.value, { snapshot: false })}
                    onBlur={(e) => updateNodeData('effect', e.target.value)}
                    placeholder="例: Favorability += 10; HP -= 5"
                    style={{
                      padding: '8px 10px',
                      background: '#111',
                      color: '#fff',
                      border: '1px solid #333',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                    }}
                  />
                  {selectedRenderedNode?.data?.validation && !selectedRenderedNode.data.validation.effectOk && (
                    <div style={{ marginTop: '6px', fontSize: '12px', color: '#ff9b9b', lineHeight: '1.5' }}>
                      ❌ 效果表达式错误：{selectedRenderedNode.data.validation.effectError}
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px dashed #333', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>🖼️ 绑定背景图</label>
                    <select
                      className="echo-select"
                      value={selectedNode.data.backgroundAssetId || ''}
                      onChange={(e) => updateNodeData('backgroundAssetId', e.target.value)}
                      style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                    >
                      <option value="">(无背景)</option>
                      {backgroundAssets.map((asset) => (
                        <option key={asset.id} value={asset.data.customId || asset.id}>
                          {(asset.data.customId ? `[${asset.data.customId}] ` : '') + (asset.data.title || '未命名图片')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>🎭 绑定立绘</label>
                    <select
                      className="echo-select"
                      value={selectedNode.data.portraitAssetId || ''}
                      onChange={(e) => updateNodeData('portraitAssetId', e.target.value)}
                      style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                    >
                      <option value="">(无立绘)</option>
                      {portraitAssets.map((asset) => (
                        <option key={asset.id} value={asset.data.customId || asset.id}>
                          {(asset.data.customId ? `[${asset.data.customId}] ` : '') + (asset.data.title || '未命名图片')}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedNode.data.portraitAssetId && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: '#888' }}>立绘位置</label>
                        <select
                          className="echo-select"
                          value={selectedNode.data.portraitPosition || 'right'}
                          onChange={(e) => updateNodeData('portraitPosition', e.target.value)}
                          style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                        >
                          <option value="left">居左</option>
                          <option value="center">居中</option>
                          <option value="right">居右</option>
                        </select>
                      </div>
                      <div style={{ width: '80px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: '#888' }}>缩放倍率</label>
                        <input
                          type="number"
                          step="0.1"
                          value={selectedNode.data.portraitScale || 1}
                          onChange={(e) => updateNodeData('portraitScale', Number(e.target.value), { snapshot: false })}
                          onBlur={(e) => updateNodeData('portraitScale', Number(e.target.value || 1))}
                          style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>🎵 绑定 BGM</label>
                    <select
                      className="echo-select"
                      value={selectedNode.data.bgmAssetId || ''}
                      onChange={(e) => updateNodeData('bgmAssetId', e.target.value)}
                      style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                    >
                      <option value="">(无音频/继续播放)</option>
                      {audioAssets.map((asset) => (
                        <option key={asset.id} value={asset.data.customId || asset.id}>
                          {(asset.data.customId ? `[${asset.data.customId}] ` : '') + (asset.data.title || '未命名音频')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: '#888' }}>
                      背景压暗度 ({selectedNode.data.backgroundDarkness ?? 0.45})
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={selectedNode.data.backgroundDarkness ?? 0.45}
                      onChange={(e) => updateNodeData('backgroundDarkness', Number(e.target.value), { snapshot: false })}
                      onMouseUp={(e) => updateNodeData('backgroundDarkness', Number(e.target.value), { snapshot: true })}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Sticky */}
          {selectedNode && selectedNode.type === 'sticky' && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #b7aa3e' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '6px' }}>
                  剧情编号 / Excel ID
                </label>
                <input
                  className="echo-input"
                  value={selectedNode.data.customId || ''}
                  onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('customId', e.target.value)}
                  placeholder="如 N001"
                  style={{
                    width: '100%',
                    padding: '8px',
                    background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                    color: '#fff',
                    border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                  }}
                />
                {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                  <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                    ⚠️ 编号已被其他节点使用！请更改为其他编号。
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>便签标题</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedNode.data.title || ''}
                  onChange={(e) => updateNodeData('title', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('title', e.target.value)}
                  style={{ padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '8px', fontSize: '14px' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>便签内容</label>
                <textarea
                  className="echo-textarea"
                  value={selectedNode.data.text || ''}
                  onChange={(e) => updateNodeData('text', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('text', e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '180px',
                    padding: '10px',
                    background: '#111',
                    color: '#e0e0e0',
                    border: '1px solid #333',
                    borderRadius: '8px',
                    resize: 'vertical',
                    fontSize: '14px',
                    lineHeight: '1.6',
                  }}
                />
              </div>
            </div>
          )}

          {/* Image */}
          {selectedNode && selectedNode.type === 'image' && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #2a2a2a' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>资源编号 / Excel ID</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedNode.data.customId || ''}
                  onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('customId', e.target.value)}
                  placeholder="如 BG001 / PT001"
                  style={{
                    padding: '10px',
                    background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                    color: '#fff',
                    border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontFamily: 'monospace',
                  }}
                />
                {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                  <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                    ⚠️ 编号已被其他节点使用！请更改为其他编号。
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <button
                  onClick={() => updateNodeData('customId', generateNextAssetCustomId(nodes, 'background'))}
                  style={{
                    flex: 1,
                    padding: '8px',
                    background: 'rgba(65,105,225,0.16)',
                    color: '#8fc7ff',
                    border: '1px solid rgba(65,105,225,0.35)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                >
                  生成背景编号
                </button>
                <button
                  onClick={() => updateNodeData('customId', generateNextAssetCustomId(nodes, 'portrait'))}
                  style={{
                    flex: 1,
                    padding: '8px',
                    background: 'rgba(255,215,0,0.16)',
                    color: '#FFD700',
                    border: '1px solid rgba(255,215,0,0.35)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                >
                  生成立绘编号
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>资源标题</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedNode.data.title || ''}
                  onChange={(e) => updateNodeData('title', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('title', e.target.value)}
                  style={{ padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '8px', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>资源分类</label>
                <select
                  className="echo-select"
                  value={selectedNode.data.assetType || 'free'}
                  onChange={(e) => updateNodeData('assetType', e.target.value)}
                  style={{ padding: '8px 10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="free">通用参考</option>
                  <option value="background">背景资源</option>
                  <option value="portrait">立绘资源</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#FFD700' }}>本地文件路径 (URL)</label>
                <input
                  type="text"
                  value={selectedNode.data.url || ''}
                  readOnly
                  style={{ padding: '10px', background: '#111', color: '#888', border: '1px solid #333', borderRadius: '8px', fontSize: '12px', userSelect: 'all' }}
                />
              </div>
            </div>
          )}

          {/* Audio */}
          {selectedNode && selectedNode.type === 'audio' && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #2a2a2a' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>资源编号 / Excel ID</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedNode.data.customId || ''}
                  onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('customId', e.target.value)}
                  placeholder="如 BGM001"
                  style={{
                    padding: '10px',
                    background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                    color: '#fff',
                    border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontFamily: 'monospace',
                  }}
                />
                {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                  <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                    ⚠️ 编号已被其他节点使用！请更改为其他编号。
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>音频标题</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedNode.data.title || ''}
                  onChange={(e) => updateNodeData('title', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('title', e.target.value)}
                  style={{ padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '8px', fontSize: '14px' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>循环播放 (Loop)</label>
                <input
                  type="checkbox"
                  checked={selectedNode.data.loop ?? true}
                  onChange={(e) => updateNodeData('loop', e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>默认音量 ({Math.round((selectedNode.data.volume ?? 0.7) * 100)}%)</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedNode.data.volume ?? 0.7}
                  onChange={(e) => updateNodeData('volume', parseFloat(e.target.value))}
                  style={{ cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#98FB98' }}>音频文件路径 (URL)</label>
                <input
                  type="text"
                  value={selectedNode.data.url || ''}
                  readOnly
                  style={{ padding: '10px', background: '#111', color: '#888', border: '1px solid #333', borderRadius: '8px', fontSize: '12px', userSelect: 'all' }}
                />
              </div>
            </div>
          )}

          {/* Condition */}
          {selectedNode && selectedNode.type === 'condition' && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #8a6600' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '6px' }}>
                  剧情编号 / Excel ID
                </label>
                <input
                  className="echo-input"
                  value={selectedNode.data.customId || ''}
                  onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('customId', e.target.value)}
                  placeholder="如 N002"
                  style={{
                    width: '100%',
                    padding: '8px',
                    background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                    color: '#fff',
                    border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                  }}
                />
                {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                  <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                    ⚠️ 编号已被其他节点使用！请更改为其他编号。
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#FFD700', fontWeight: 'bold' }}>逻辑判断表达式 (If)</label>
                <textarea
                  className="echo-textarea"
                  value={selectedNode.data.conditionExpr || ''}
                  onChange={(e) => updateNodeData('conditionExpr', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('conditionExpr', e.target.value)}
                  placeholder="例: HP > 50 && HasKey === true"
                  style={{
                    width: '100%',
                    minHeight: '100px',
                    padding: '10px',
                    background: '#111',
                    color: '#e0e0e0',
                    border: '1px solid #5c4400',
                    borderRadius: '8px',
                    resize: 'vertical',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                  }}
                />
              </div>

              {selectedRenderedNode?.data?.validation && !selectedRenderedNode.data.validation.exprOk && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#ff9b9b', lineHeight: '1.5' }}>
                  ❌ 表达式错误：{selectedRenderedNode.data.validation.exprError}
                </div>
              )}

              <div style={{ fontSize: '12px', color: '#777', marginTop: '10px', lineHeight: '1.6' }}>
                示例：
                <br />
                {`HP > 50 && HasKey === true`}
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '10px' }}>
                * 节点底部左侧为 True 分支，右侧为 False 分支。
              </div>
            </div>
          )}

          {/* Action */}
          {selectedNode && selectedNode.type === 'action' && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #5c367a' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '6px' }}>
                  剧情编号 / Excel ID
                </label>
                <input
                  className="echo-input"
                  value={selectedNode.data.customId || ''}
                  onChange={(e) => updateNodeData('customId', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('customId', e.target.value)}
                  placeholder="如 N003"
                  style={{
                    width: '100%',
                    padding: '8px',
                    background: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '#442222' : '#111',
                    color: '#fff',
                    border: nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId ? '1px solid #ff6b6b' : '1px solid #333',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                  }}
                />
                {nodeIdConflict?.nodeId === selectedNode?.id && nodeIdConflict?.customId === selectedNode?.data?.customId && (
                  <div style={{ fontSize: '11px', color: '#ff8888', marginTop: '4px', background: '#442222', padding: '6px', borderRadius: '4px', borderLeft: '3px solid #ff6b6b' }}>
                    ⚠️ 编号已被其他节点使用！请更改为其他编号。
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#cc99ff', fontWeight: 'bold' }}>代码执行表达式 (Action)</label>
                <textarea
                  className="echo-textarea"
                  value={selectedNode.data.actionExpr || ''}
                  onChange={(e) => updateNodeData('actionExpr', e.target.value, { snapshot: false })}
                  onBlur={(e) => updateNodeData('actionExpr', e.target.value)}
                  placeholder="例: HP -= 10; Favorability += 5;"
                  style={{
                    width: '100%',
                    minHeight: '100px',
                    padding: '10px',
                    background: '#111',
                    color: '#e0e0e0',
                    border: '1px solid #4a2b61',
                    borderRadius: '8px',
                    resize: 'vertical',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                  }}
                />
              </div>

              {selectedRenderedNode?.data?.validation && !selectedRenderedNode.data.validation.exprOk && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#ff9b9b', lineHeight: '1.5' }}>
                  ❌ 表达式错误：{selectedRenderedNode.data.validation.exprError}
                </div>
              )}

              <div style={{ fontSize: '12px', color: '#777', marginTop: '10px', lineHeight: '1.6' }}>
                示例：
                <br />
                {`HP -= 10; Favorability += 5; HasKey = true;`}
              </div>
            </div>
          )}

          {/* Edge */}
          {selectedEdge && (
            <div style={{ background: '#1e1e1e', borderRadius: '12px', padding: '16px', border: '1px solid #2a2a2a' }}>
              <div style={{ fontSize: '11px', color: '#888', marginBottom: '16px' }}>
                连线 ID <br />
                <span style={{ color: '#aaa', fontFamily: 'monospace' }}>{selectedEdge.id}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>连线类型</label>
                <select
                  className="echo-select"
                  value={selectedEdge.data?.flowType || 'choice'}
                  onChange={(e) => updateEdgeType(selectedEdge.id, e.target.value)}
                  style={{ padding: '8px 10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '6px', fontSize: '13px' }}
                >
                  <option value="auto">自动跳转连线</option>
                  <option value="choice">玩家选择连线 (选项)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#888' }}>选项文本 / 连线标签</label>
                <input
                  className="echo-input"
                  type="text"
                  value={selectedEdge.label || ''}
                  onChange={(e) => updateEdgeData(e.target.value, { snapshot: false })}
                  onBlur={(e) => updateEdgeData(e.target.value)}
                  placeholder="例: 推开大门"
                  style={{ padding: '10px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '8px', fontSize: '14px' }}
                />
              </div>
            </div>
          )}

          {!selectedNode && !selectedEdge && (
            <div
              style={{
                background: '#1a1a1a',
                border: '1px dashed #333',
                borderRadius: '12px',
                padding: '20px',
                color: '#888',
                fontSize: '13px',
                lineHeight: '1.8',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#ccc' }}>
                <span style={{ fontSize: '20px' }}>🖱️</span> <b>操作指南</b>
              </div>
              <ul style={{ paddingLeft: '20px', margin: 0 }}>
                <li>点击画布中的 <b>节点</b> 或 <b>连线</b>，即可在此处编辑其详细属性。</li>
                <li>双击节点头部或文本区域，可快速编辑内容。</li>
                <li>拖拽 <b>本地图片或音频</b> 到画布，可快速创建多媒体资源节点。</li>
                <li>右键点击 <b>连线</b>，可快速切换“普通连线”与“选项连线”。</li>
              </ul>
            </div>
          )}
        </div>

        <div
          style={{
            padding: '16px 20px',
            background: '#111',
            borderTop: '1px solid #222',
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px', fontWeight: 'bold' }}>⌨️ 快捷键指南</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px', color: '#aaa' }}>
            <div><span className="echo-kbd">Ctrl</span>+<span className="echo-kbd">Z</span> 撤销</div>
            <div><span className="echo-kbd">Ctrl</span>+<span className="echo-kbd">Y</span> 重做</div>
            <div><span className="echo-kbd">Ctrl</span>+<span className="echo-kbd">D</span> 复制节点</div>
            <div><span className="echo-kbd">Ctrl</span>+<span className="echo-kbd">S</span> 保存提示</div>
            <div><span className="echo-kbd">Del</span> 删除选中项</div>
          </div>
          <div style={{ fontSize: '10px', color: '#444', marginTop: '14px', textAlign: 'right' }}>{FULL_VERSION}</div>
        </div>
      </div>
    </div>
  );
}

function FlowCanvasWrapper() {
  const { ReactFlowProvider } = window.ReactFlow;
  const [gameDB, setGameDB] = useState(
    () => JSON.parse(localStorage.getItem('echo_game_db')) || initialGameDB
  );

  return (
    <GameDBContext.Provider value={{ gameDB, setGameDB }}>
      <ReactFlowProvider>
        <FlowCanvas />
      </ReactFlowProvider>
    </GameDBContext.Provider>
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadScript = (src) =>
      new Promise((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        document.head.appendChild(script);
      });

    const loadCss = (href) => {
      if (!document.querySelector(`link[href="${href}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
      }
    };

    loadCss('https://cdn.jsdelivr.net/npm/reactflow@11.10.3/dist/style.css');

    Promise.all([
      loadScript('https://cdn.jsdelivr.net/npm/reactflow@11.10.3/dist/umd/index.js'),
      loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'),
      loadScript('https://cdn.jsdelivr.net/npm/dagre@0.8.5/dist/dagre.min.js'),
    ]).then(() => setLoaded(true));
  }, []);

  if (!loaded) {
    return (
      <div
        style={{
          color: '#fff',
          background: '#0a0a0a',
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '20px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '3px solid #333',
              borderTopColor: '#8fc7ff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
          <span style={{ color: '#888' }}>正在加载...</span>
        </div>
      </div>
    );
  }

  return <FlowCanvasWrapper />;
}
