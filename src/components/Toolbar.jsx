import React from 'react';

export const Toolbar = ({
  fileList,
  currentFile,
  setCurrentFile,
  handleCreateFile,
  handleRenameFile,
  handleDeleteFile,
  searchQuery,
  setSearchQuery,
  searchResultCount,
  onLayout,
  addNode,
  exportProjectAsJson,
  exportToExcel,
  exportToRenpy,
  importInputRef,
  excelImportInputRef,
  startPlaytest,
  saveStatus,
  manualSave,
  retrySave,
  history,
  historyIndex,
  isSceneTransitioning,
  setIsSceneTransitioning,
  setIsDBManagerOpen,
  setIsBackgroundPickerOpen,
  setIsStatsOpen,
  setIsCanvasSettingsOpen,
  setIsHelpOpen,
  sceneBackgrounds,
  toolbarMenuOpen,
  setToolbarMenuOpen,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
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
      }}
    >
      {/* 工具按钮组 */}
      <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <button onClick={() => setIsDBManagerOpen(true)} style={{ padding: '8px 12px', background: '#333', color: '#FFD700', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          🗃️ 数据库
        </button>
        <button onClick={() => setIsBackgroundPickerOpen(true)} style={{ padding: '8px 12px', background: '#333', color: '#FFB6C1', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', position: 'relative' }}>
          🖼️ 背景
          {sceneBackgrounds[currentFile]?.imagePath && (
            <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '8px', height: '8px', background: '#4CAF50', border: '1px solid #87CEEB', borderRadius: '50%' }} />
          )}
        </button>
        <button onClick={() => setIsStatsOpen(true)} style={{ padding: '8px 12px', background: '#333', color: '#FFD700', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          📊 统计
        </button>
        <button onClick={() => setIsCanvasSettingsOpen(true)} style={{ padding: '8px 12px', background: '#333', color: '#87CEEB', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          ⚙️ 画布
        </button>
        <button onClick={() => setIsHelpOpen(true)} style={{ padding: '8px 12px', background: '#333', color: '#98FB98', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          ❓ 帮助
        </button>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      {/* 场景管理组 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <select
          value={currentFile}
          onChange={(e) => {
            const newFile = e.target.value;
            if (newFile !== currentFile) {
              setCurrentFile(newFile);
              setIsSceneTransitioning(false);
            }
          }}
          style={{ padding: '6px 10px', background: 'transparent', color: '#FFD700', border: 'none', outline: 'none', maxWidth: '120px', fontWeight: 'bold', fontSize: '12px' }}
        >
          {fileList.map((f) => (
            <option key={f} value={f} style={{ background: '#222' }}>📁 {f}</option>
          ))}
        </select>
        
        <div style={{ display: 'flex', gap: '2px' }}>
          <button onClick={handleCreateFile} title="新建场景" style={{ padding: '4px 6px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#aaa', borderRadius: '4px' }}>➕</button>
          <button onClick={handleRenameFile} title="重命名场景" style={{ padding: '4px 6px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#aaa', borderRadius: '4px' }}>✏️</button>
          <button onClick={handleDeleteFile} title="删除场景" style={{ padding: '4px 6px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#aaa', borderRadius: '4px' }}>🗑️</button>
        </div>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      {/* 搜索和排版组 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <input
            type="text"
            placeholder="🔍 搜索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.4)', color: '#fff', width: '140px', fontSize: '13px' }}
          />
          {searchQuery && (
            <span style={{ fontSize: '11px', color: searchResultCount > 0 ? '#98FB98' : '#ff9b9b', fontWeight: 'bold', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px' }}>
              {searchResultCount > 0 ? `✓ ${searchResultCount} 个` : '无结果'}
            </span>
          )}
        </div>

        <button onClick={onLayout} style={{ padding: '8px 14px', background: 'rgba(255, 123, 0, 0.2)', color: '#ff9d42', border: '1px solid rgba(255, 123, 0, 0.4)', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          ✨ 自动排版
        </button>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      {/* 节点创建组 */}
      <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '4px', paddingRight: '8px', borderRight: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => addNode('sticky')} title="便签节点" style={{ padding: '6px 8px', background: 'transparent', color: '#d4ca20', border: 'none', cursor: 'pointer', fontSize: '13px', borderRadius: '4px' }}>📌</button>
          <button onClick={() => addNode('image')} title="图片资源节点" style={{ padding: '6px 8px', background: 'transparent', color: '#9370DB', border: 'none', cursor: 'pointer', fontSize: '13px', borderRadius: '4px' }}>🖼️</button>
          <button onClick={() => addNode('audio')} title="音频资源节点" style={{ padding: '6px 8px', background: 'transparent', color: '#2E8B57', border: 'none', cursor: 'pointer', fontSize: '13px', borderRadius: '4px' }}>🎵</button>
        </div>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setToolbarMenuOpen(toolbarMenuOpen === 'nodes' ? null : 'nodes')}
            style={{ padding: '8px 12px', background: 'linear-gradient(180deg, #7cb342, #558b2f)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            ➕ 新建节点 <span style={{ fontSize: '12px' }}>▼</span>
          </button>
          {toolbarMenuOpen === 'nodes' && (
            <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '4px', background: 'rgba(25, 25, 25, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '8px', minWidth: '160px', zIndex: 1000, padding: '8px 0' }}>
              <button onClick={() => addNode('sticky')} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#d4ca20', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>📌 便签节点</button>
              <button onClick={() => addNode('image')} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#9370DB', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>🖼️ 图片节点</button>
              <button onClick={() => addNode('audio')} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#2E8B57', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>🎵 音频节点</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      {/* 导入导出组 */}
      <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <input type="file" ref={importInputRef} style={{ display: 'none' }} accept=".json" />
        <button onClick={() => importInputRef.current?.click()} style={{ padding: '8px 12px', background: 'linear-gradient(180deg, #2196F3, #1976D2)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          📥 导入
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setToolbarMenuOpen(toolbarMenuOpen === 'export' ? null : 'export')}
            style={{ padding: '8px 12px', background: 'linear-gradient(180deg, #4CAF50, #388E3C)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            📤 导出 <span style={{ fontSize: '12px' }}>▼</span>
          </button>
          {toolbarMenuOpen === 'export' && (
            <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '4px', background: 'rgba(25, 25, 25, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '8px', minWidth: '140px', zIndex: 1000, padding: '8px 0' }}>
              <button onClick={exportProjectAsJson} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#FFD700', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>📄 JSON</button>
              <button onClick={exportToExcel} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#4CAF50', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>📊 Excel</button>
              <button onClick={exportToRenpy} style={{ width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', color: '#FF9800', textAlign: 'left', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>🎮 Ren'Py</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      {/* 运行和保存组 */}
      <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' }}>
        <button onClick={startPlaytest} style={{ padding: '8px 14px', background: 'linear-gradient(180deg, #9C27B0, #7B1FA2)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
          🎮 试玩
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={manualSave}
              style={{
                padding: '6px 10px',
                background: saveStatus === 'saved' ? 'rgba(76, 175, 80, 0.2)' : 
                          saveStatus === 'saving' ? 'rgba(255, 193, 7, 0.2)' : 
                          saveStatus === 'error' ? 'rgba(244, 67, 54, 0.2)' : 'rgba(33, 150, 243, 0.2)',
                color: saveStatus === 'saved' ? '#4CAF50' : 
                      saveStatus === 'saving' ? '#FFC107' : 
                      saveStatus === 'error' ? '#F44336' : '#2196F3',
                border: `1px solid ${saveStatus === 'saved' ? 'rgba(76, 175, 80, 0.4)' : 
                        saveStatus === 'saving' ? 'rgba(255, 193, 7, 0.4)' : 
                        saveStatus === 'error' ? 'rgba(244, 67, 54, 0.4)' : 'rgba(33, 150, 243, 0.4)'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 'bold',
                flex: 1,
              }}
            >
              {saveStatus === 'saved' ? '✓ 已保存' : 
               saveStatus === 'saving' ? '⏳ 保存中...' : 
               saveStatus === 'error' ? '❌ 保存失败' : '💾 保存'}
            </button>
            {saveStatus === 'error' && (
              <button
                onClick={retrySave}
                style={{
                  padding: '4px 6px',
                  background: 'rgba(244, 67, 54, 0.2)',
                  color: '#F44336',
                  border: '1px solid rgba(244, 67, 54, 0.4)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '10px',
                }}
              >
                🔄
              </button>
            )}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#aaa' }}>
            <button
              onClick={() => historyIndex > 0 && console.log('撤销')}
              disabled={historyIndex <= 0}
              style={{
                padding: '2px 6px',
                background: historyIndex > 0 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
                color: historyIndex > 0 ? '#fff' : '#666',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '3px',
                cursor: historyIndex > 0 ? 'pointer' : 'not-allowed',
                fontSize: '9px',
              }}
            >
              ↩️
            </button>
            <span style={{ fontSize: '9px' }}>
              历史: {historyIndex + 1}/{history.length}
            </span>
            <button
              onClick={() => historyIndex < history.length - 1 && console.log('重做')}
              disabled={historyIndex >= history.length - 1}
              style={{
                padding: '2px 6px',
                background: historyIndex < history.length - 1 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
                color: historyIndex < history.length - 1 ? '#fff' : '#666',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '3px',
                cursor: historyIndex < history.length - 1 ? 'pointer' : 'not-allowed',
                fontSize: '9px',
              }}
            >
              ↪️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
