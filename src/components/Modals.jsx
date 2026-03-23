import React from 'react';

// ==========================================
// 🗂️ 数据库管理器模态框
// ==========================================

export const DBManagerModal = ({
  isDBManagerOpen,
  setIsDBManagerOpen,
  gameDB,
  setGameDB,
  currentFile,
  setGameDBDirty,
}) => {
  const [dbTab, setDbTab] = React.useState('characters');
  const [newCharacterName, setNewCharacterName] = React.useState('');
  const [newTagName, setNewTagName] = React.useState('');
  const [editingCharacter, setEditingCharacter] = React.useState(null);
  const [editingTag, setEditingTag] = React.useState(null);

  const handleAddCharacter = () => {
    if (!newCharacterName.trim()) return;
    const updatedDB = { ...gameDB };
    if (!updatedDB.characters) updatedDB.characters = [];
    updatedDB.characters.push({
      id: Date.now().toString(),
      name: newCharacterName.trim(),
      color: '#FFD700',
      avatar: null,
    });
    setGameDB(updatedDB);
    setGameDBDirty(true);
    setNewCharacterName('');
  };

  const handleDeleteCharacter = (id) => {
    const updatedDB = { ...gameDB };
    updatedDB.characters = updatedDB.characters.filter((c) => c.id !== id);
    setGameDB(updatedDB);
    setGameDBDirty(true);
  };

  const handleUpdateCharacter = (id, updates) => {
    const updatedDB = { ...gameDB };
    const charIndex = updatedDB.characters.findIndex((c) => c.id === id);
    if (charIndex !== -1) {
      updatedDB.characters[charIndex] = { ...updatedDB.characters[charIndex], ...updates };
      setGameDB(updatedDB);
      setGameDBDirty(true);
    }
  };

  const handleAddTag = () => {
    if (!newTagName.trim()) return;
    const updatedDB = { ...gameDB };
    if (!updatedDB.tags) updatedDB.tags = [];
    updatedDB.tags.push({
      id: Date.now().toString(),
      name: newTagName.trim(),
      color: '#87CEEB',
    });
    setGameDB(updatedDB);
    setGameDBDirty(true);
    setNewTagName('');
  };

  const handleDeleteTag = (id) => {
    const updatedDB = { ...gameDB };
    updatedDB.tags = updatedDB.tags.filter((t) => t.id !== id);
    setGameDB(updatedDB);
    setGameDBDirty(true);
  };

  const handleUpdateTag = (id, updates) => {
    const updatedDB = { ...gameDB };
    const tagIndex = updatedDB.tags.findIndex((t) => t.id === id);
    if (tagIndex !== -1) {
      updatedDB.tags[tagIndex] = { ...updatedDB.tags[tagIndex], ...updates };
      setGameDB(updatedDB);
      setGameDBDirty(true);
    }
  };

  if (!isDBManagerOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={() => setIsDBManagerOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a1a, #2a2a2a)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#FFD700', margin: 0, fontSize: '24px' }}>🗃️ 游戏数据库管理器</h2>
          <button
            onClick={() => setIsDBManagerOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#aaa',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            onClick={() => setDbTab('characters')}
            style={{
              padding: '10px 20px',
              background: dbTab === 'characters' ? '#FFD700' : '#333',
              color: dbTab === 'characters' ? '#000' : '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            👥 角色
          </button>
          <button
            onClick={() => setDbTab('tags')}
            style={{
              padding: '10px 20px',
              background: dbTab === 'tags' ? '#FFD700' : '#333',
              color: dbTab === 'tags' ? '#000' : '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            🏷️ 标签
          </button>
        </div>

        {dbTab === 'characters' && (
          <div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                type="text"
                placeholder="新角色名称..."
                value={newCharacterName}
                onChange={(e) => setNewCharacterName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCharacter()}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  background: '#222',
                  color: '#fff',
                }}
              />
              <button
                onClick={handleAddCharacter}
                style={{
                  padding: '10px 20px',
                  background: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                添加角色
              </button>
            </div>

            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
              {gameDB.characters?.map((char) => (
                <div
                  key={char.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '8px',
                    marginBottom: '8px',
                  }}
                >
                  {editingCharacter === char.id ? (
                    <>
                      <input
                        type="text"
                        value={char.name}
                        onChange={(e) => handleUpdateCharacter(char.id, { name: e.target.value })}
                        style={{
                          flex: 1,
                          padding: '6px',
                          borderRadius: '4px',
                          border: '1px solid #444',
                          background: '#222',
                          color: '#fff',
                        }}
                      />
                      <input
                        type="color"
                        value={char.color}
                        onChange={(e) => handleUpdateCharacter(char.id, { color: e.target.value })}
                        style={{ width: '40px', height: '32px', border: 'none', borderRadius: '4px' }}
                      />
                      <button
                        onClick={() => setEditingCharacter(null)}
                        style={{
                          padding: '6px 12px',
                          background: '#4CAF50',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        ✓
                      </button>
                    </>
                  ) : (
                    <>
                      <div
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: char.color,
                          border: '2px solid #fff',
                        }}
                      />
                      <span style={{ flex: 1, color: '#fff', fontWeight: 'bold' }}>{char.name}</span>
                      <button
                        onClick={() => setEditingCharacter(char.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#2196F3',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDeleteCharacter(char.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#f44336',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {dbTab === 'tags' && (
          <div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                type="text"
                placeholder="新标签名称..."
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  background: '#222',
                  color: '#fff',
                }}
              />
              <button
                onClick={handleAddTag}
                style={{
                  padding: '10px 20px',
                  background: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                添加标签
              </button>
            </div>

            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
              {gameDB.tags?.map((tag) => (
                <div
                  key={tag.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '8px',
                    marginBottom: '8px',
                  }}
                >
                  {editingTag === tag.id ? (
                    <>
                      <input
                        type="text"
                        value={tag.name}
                        onChange={(e) => handleUpdateTag(tag.id, { name: e.target.value })}
                        style={{
                          flex: 1,
                          padding: '6px',
                          borderRadius: '4px',
                          border: '1px solid #444',
                          background: '#222',
                          color: '#fff',
                        }}
                      />
                      <input
                        type="color"
                        value={tag.color}
                        onChange={(e) => handleUpdateTag(tag.id, { color: e.target.value })}
                        style={{ width: '40px', height: '32px', border: 'none', borderRadius: '4px' }}
                      />
                      <button
                        onClick={() => setEditingTag(null)}
                        style={{
                          padding: '6px 12px',
                          background: '#4CAF50',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        ✓
                      </button>
                    </>
                  ) : (
                    <>
                      <div
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                          background: tag.color,
                          border: '1px solid #fff',
                        }}
                      />
                      <span style={{ flex: 1, color: '#fff', fontWeight: 'bold' }}>{tag.name}</span>
                      <button
                        onClick={() => setEditingTag(tag.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#2196F3',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDeleteTag(tag.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#f44336',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 🎨 背景选择器模态框
// ==========================================

export const BackgroundPickerModal = ({
  isBackgroundPickerOpen,
  setIsBackgroundPickerOpen,
  sceneBackgrounds,
  setSceneBackgrounds,
  currentFile,
  backgroundImages,
  setBackgroundImages,
}) => {
  const fileInputRef = React.useRef();

  const handleAddBackground = (event) => {
    const files = Array.from(event.target.files);
    const newImages = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      url: URL.createObjectURL(file),
      file: file,
    }));
    setBackgroundImages([...backgroundImages, ...newImages]);
  };

  const handleSelectBackground = (imageId) => {
    const selectedImage = backgroundImages.find((img) => img.id === imageId);
    if (selectedImage) {
      setSceneBackgrounds({
        ...sceneBackgrounds,
        [currentFile]: {
          imagePath: selectedImage.url,
          imageName: selectedImage.name,
        },
      });
    }
  };

  const handleRemoveBackground = (imageId) => {
    setBackgroundImages(backgroundImages.filter((img) => img.id !== imageId));
  };

  const handleClearBackground = () => {
    const updatedBackgrounds = { ...sceneBackgrounds };
    delete updatedBackgrounds[currentFile];
    setSceneBackgrounds(updatedBackgrounds);
  };

  if (!isBackgroundPickerOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={() => setIsBackgroundPickerOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a1a, #2a2a2a)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '800px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#FFB6C1', margin: 0, fontSize: '24px' }}>🖼️ 场景背景选择器</h2>
          <button
            onClick={() => setIsBackgroundPickerOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#aaa',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <button
              onClick={() => fileInputRef.current.click()}
              style={{
                padding: '10px 20px',
                background: '#4CAF50',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              📁 上传图片
            </button>
            <button
              onClick={handleClearBackground}
              style={{
                padding: '10px 20px',
                background: '#f44336',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              🗑️ 清除背景
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddBackground}
            style={{ display: 'none' }}
          />

          {sceneBackgrounds[currentFile] && (
            <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,182,193,0.1)', borderRadius: '8px', border: '1px solid rgba(255,182,193,0.3)' }}>
              <h3 style={{ color: '#FFB6C1', margin: '0 0 10px 0' }}>当前背景</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={sceneBackgrounds[currentFile].imagePath}
                  alt={sceneBackgrounds[currentFile].imageName}
                  style={{ width: '100px', height: '60px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #444' }}
                />
                <span style={{ color: '#fff' }}>{sceneBackgrounds[currentFile].imageName}</span>
              </div>
            </div>
          )}
        </div>

        <div>
          <h3 style={{ color: '#FFB6C1', margin: '0 0 15px 0' }}>可用背景图片</h3>
          {backgroundImages.length === 0 ? (
            <p style={{ color: '#aaa', textAlign: 'center', padding: '40px' }}>暂无背景图片，请先上传</p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: '15px',
                maxHeight: '400px',
                overflow: 'auto',
              }}
            >
              {backgroundImages.map((image) => (
                <div
                  key={image.id}
                  style={{
                    position: 'relative',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: sceneBackgrounds[currentFile]?.imagePath === image.url ? '3px solid #FFB6C1' : '1px solid #444',
                    cursor: 'pointer',
                    transition: '0.2s',
                  }}
                  onClick={() => handleSelectBackground(image.id)}
                  onMouseOver={(e) => (e.target.style.transform = 'scale(1.05)')}
                  onMouseOut={(e) => (e.target.style.transform = 'scale(1)')}
                >
                  <img
                    src={image.url}
                    alt={image.name}
                    style={{ width: '100%', height: '100px', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'rgba(0,0,0,0.7)',
                      color: '#fff',
                      padding: '5px',
                      fontSize: '12px',
                      textAlign: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {image.name}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveBackground(image.id);
                    }}
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      background: 'rgba(244, 67, 54, 0.8)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 📊 统计信息模态框
// ==========================================

export const StatsModal = ({
  isStatsOpen,
  setIsStatsOpen,
  projectData,
  gameDB,
  fileList,
}) => {
  const calculateStats = () => {
    const stats = {
      totalScenes: fileList.length,
      totalNodes: 0,
      totalEdges: 0,
      nodeTypes: { dialogue: 0, condition: 0, action: 0, sticky: 0, image: 0, audio: 0 },
      totalCharacters: gameDB.characters?.length || 0,
      totalTags: gameDB.tags?.length || 0,
      totalWords: 0,
    };

    fileList.forEach((file) => {
      const sceneData = projectData[file];
      if (sceneData) {
        stats.totalNodes += sceneData.nodes?.length || 0;
        stats.totalEdges += sceneData.edges?.length || 0;

        sceneData.nodes?.forEach((node) => {
          if (stats.nodeTypes[node.type]) {
            stats.nodeTypes[node.type]++;
          }
          if (node.type === 'dialogue' && node.data?.text) {
            stats.totalWords += node.data.text.split(/\s+/).length;
          }
        });
      }
    });

    return stats;
  };

  const stats = calculateStats();

  if (!isStatsOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={() => setIsStatsOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a1a, #2a2a2a)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '500px',
          width: '90%',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#FFD700', margin: 0, fontSize: '24px' }}>📊 项目统计信息</h2>
          <button
            onClick={() => setIsStatsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#aaa',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>📁 场景数量</span>
            <span style={{ color: '#FFD700', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalScenes}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>🔗 节点总数</span>
            <span style={{ color: '#87CEEB', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalNodes}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>🔗 连接总数</span>
            <span style={{ color: '#98FB98', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalEdges}</span>
          </div>

          <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <h3 style={{ color: '#fff', margin: '0 0 10px 0', fontSize: '16px' }}>📋 节点类型分布</h3>
            <div style={{ display: 'grid', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>💬 对话节点</span>
                <span style={{ color: '#FFD700' }}>{stats.nodeTypes.dialogue}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>🤔 条件节点</span>
                <span style={{ color: '#D4A017' }}>{stats.nodeTypes.condition}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>⚙️ 执行节点</span>
                <span style={{ color: '#9B59B6' }}>{stats.nodeTypes.action}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>📌 便签节点</span>
                <span style={{ color: '#D4CA20' }}>{stats.nodeTypes.sticky}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>🖼️ 图片节点</span>
                <span style={{ color: '#9370DB' }}>{stats.nodeTypes.image}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff' }}>🎵 音频节点</span>
                <span style={{ color: '#2E8B57' }}>{stats.nodeTypes.audio}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>👥 角色数量</span>
            <span style={{ color: '#FFB6C1', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalCharacters}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>🏷️ 标签数量</span>
            <span style={{ color: '#87CEEB', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalTags}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>📝 总字数</span>
            <span style={{ color: '#98FB98', fontSize: '18px', fontWeight: 'bold' }}>{stats.totalWords.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ⚙️ 画布设置模态框
// ==========================================

export const CanvasSettingsModal = ({
  isCanvasSettingsOpen,
  setIsCanvasSettingsOpen,
  canvasSettings,
  setCanvasSettings,
}) => {
  const handleSettingChange = (key, value) => {
    setCanvasSettings({ ...canvasSettings, [key]: value });
  };

  if (!isCanvasSettingsOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={() => setIsCanvasSettingsOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a1a, #2a2a2a)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '500px',
          width: '90%',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#87CEEB', margin: 0, fontSize: '24px' }}>⚙️ 画布设置</h2>
          <button
            onClick={() => setIsCanvasSettingsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#aaa',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              🎨 背景颜色
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="color"
                value={canvasSettings.backgroundColor}
                onChange={(e) => handleSettingChange('backgroundColor', e.target.value)}
                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              />
              <input
                type="text"
                value={canvasSettings.backgroundColor}
                onChange={(e) => handleSettingChange('backgroundColor', e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  background: '#222',
                  color: '#fff',
                  fontFamily: 'monospace',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              🔗 连接线颜色
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="color"
                value={canvasSettings.edgeColor}
                onChange={(e) => handleSettingChange('edgeColor', e.target.value)}
                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              />
              <input
                type="text"
                value={canvasSettings.edgeColor}
                onChange={(e) => handleSettingChange('edgeColor', e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  background: '#222',
                  color: '#fff',
                  fontFamily: 'monospace',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              📏 连接线宽度
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={canvasSettings.edgeWidth}
              onChange={(e) => handleSettingChange('edgeWidth', parseInt(e.target.value))}
              style={{ width: '100%', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '12px', marginTop: '4px' }}>
              <span>细</span>
              <span style={{ color: '#87CEEB', fontWeight: 'bold' }}>{canvasSettings.edgeWidth}px</span>
              <span>粗</span>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              🎯 节点阴影
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={canvasSettings.nodeShadow}
                onChange={(e) => handleSettingChange('nodeShadow', e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ color: '#fff' }}>启用节点阴影效果</span>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              🎨 节点边框圆角
            </label>
            <input
              type="range"
              min="0"
              max="20"
              value={canvasSettings.nodeBorderRadius}
              onChange={(e) => handleSettingChange('nodeBorderRadius', parseInt(e.target.value))}
              style={{ width: '100%', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '12px', marginTop: '4px' }}>
              <span>直角</span>
              <span style={{ color: '#87CEEB', fontWeight: 'bold' }}>{canvasSettings.nodeBorderRadius}px</span>
              <span>圆角</span>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              📊 网格显示
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={canvasSettings.showGrid}
                onChange={(e) => handleSettingChange('showGrid', e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ color: '#fff' }}>显示背景网格</span>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', color: '#fff', marginBottom: '8px', fontWeight: 'bold' }}>
              🎭 迷你地图
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={canvasSettings.showMiniMap}
                onChange={(e) => handleSettingChange('showMiniMap', e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ color: '#fff' }}>显示右下角迷你地图</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ❓ 帮助模态框
// ==========================================

export const HelpModal = ({
  isHelpOpen,
  setIsHelpOpen,
}) => {
  if (!isHelpOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={() => setIsHelpOpen(false)}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a1a, #2a2a2a)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '700px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#98FB98', margin: 0, fontSize: '24px' }}>❓ 使用帮助</h2>
          <button
            onClick={() => setIsHelpOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#aaa',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '20px' }}>
          <div>
            <h3 style={{ color: '#98FB98', margin: '0 0 10px 0' }}>⌨️ 快捷键</h3>
            <div style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>Ctrl+Z / Cmd+Z</span>
                <span style={{ color: '#aaa' }}>撤销</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>Ctrl+Y / Cmd+Y</span>
                <span style={{ color: '#aaa' }}>重做</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>Ctrl+A / Cmd+A</span>
                <span style={{ color: '#aaa' }}>全选节点</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>Delete / Backspace</span>
                <span style={{ color: '#aaa' }}>删除选中节点</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>Ctrl+D / Cmd+D</span>
                <span style={{ color: '#aaa' }}>复制选中节点</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <span style={{ color: '#fff' }}>F2</span>
                <span style={{ color: '#aaa' }}>重命名节点</span>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ color: '#98FB98', margin: '0 0 10px 0' }}>🎯 节点类型说明</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ padding: '12px', background: 'rgba(255,215,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,215,0,0.2)' }}>
                <h4 style={{ color: '#FFD700', margin: '0 0 5px 0' }}>💬 对话节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>显示对话文本，支持角色指定和表情显示</p>
              </div>
              <div style={{ padding: '12px', background: 'rgba(212, 160, 0,0.1)', borderRadius: '8px', border: '1px solid rgba(212, 160, 0,0.2)' }}>
                <h4 style={{ color: '#D4A017', margin: '0 0 5px 0' }}>🤔 条件节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>根据条件判断执行不同分支，支持JavaScript表达式</p>
              </div>
              <div style={{ padding: '12px', background: 'rgba(155, 89, 182,0.1)', borderRadius: '8px', border: '1px solid rgba(155, 89, 182,0.2)' }}>
                <h4 style={{ color: '#9B59B6', margin: '0 0 5px 0' }}>⚙️ 执行节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>执行游戏逻辑，如设置变量、播放音效等</p>
              </div>
              <div style={{ padding: '12px', background: 'rgba(212, 202, 32,0.1)', borderRadius: '8px', border: '1px solid rgba(212, 202, 32,0.2)' }}>
                <h4 style={{ color: '#D4CA20', margin: '0 0 5px 0' }}>📌 便签节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>添加注释和说明，不影响游戏流程</p>
              </div>
              <div style={{ padding: '12px', background: 'rgba(147, 112, 219,0.1)', borderRadius: '8px', border: '1px solid rgba(147, 112, 219,0.2)' }}>
                <h4 style={{ color: '#9370DB', margin: '0 0 5px 0' }}>🖼️ 图片节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>显示背景图片或CG插图</p>
              </div>
              <div style={{ padding: '12px', background: 'rgba(46, 139, 87,0.1)', borderRadius: '8px', border: '1px solid rgba(46, 139, 87,0.2)' }}>
                <h4 style={{ color: '#2E8B57', margin: '0 0 5px 0' }}>🎵 音频节点</h4>
                <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>播放背景音乐或音效</p>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ color: '#98FB98', margin: '0 0 10px 0' }}>🔧 表达式语法</h3>
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              <p style={{ color: '#fff', margin: '0 0 10px 0', fontSize: '14px' }}>
                条件和执行节点支持JavaScript表达式，可以使用以下变量：
              </p>
              <ul style={{ color: '#aaa', margin: 0, paddingLeft: '20px', fontSize: '14px' }}>
                <li><code style={{ color: '#87CEEB' }}>flags</code> - 游戏标志对象</li>
                <li><code style={{ color: '#87CEEB' }}>vars</code> - 游戏变量对象</li>
                <li><code style={{ color: '#87CEEB' }}>tags</code> - 角色标签数组</li>
                <li><code style={{ color: '#87CEEB' }}>Math</code> - 数学函数</li>
              </ul>
              <p style={{ color: '#fff', margin: '10px 0 0 0', fontSize: '14px' }}>
                示例：<code style={{ color: '#FFD700' }}>flags.hasSword && vars.health {'>'} 50</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
