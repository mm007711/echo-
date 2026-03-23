import React from 'react';

// ==========================================
// 🔍 检查器面板组件
// ==========================================

export const InspectorPanel = ({
  selectedNodes,
  projectData,
  currentFile,
  gameDB,
  updateNodeData,
  setSelectedNodes,
  onNodesChange,
  onEdgesChange,
  nodes,
  edges,
}) => {
  const [inspectorTab, setInspectorTab] = React.useState('properties');

  const selectedNode = selectedNodes.length === 1 ? nodes.find(n => n.id === selectedNodes[0]) : null;

  const handlePropertyChange = (key, value) => {
    if (!selectedNode) return;

    const updatedNode = {
      ...selectedNode,
      data: {
        ...selectedNode.data,
        [key]: value,
      },
    };

    updateNodeData(selectedNode.id, { [key]: value });
  };

  const handleCharacterChange = (characterId) => {
    handlePropertyChange('character', characterId);
  };

  const handleTagToggle = (tagId) => {
    const currentTags = selectedNode?.data?.tags || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(t => t !== tagId)
      : [...currentTags, tagId];
    handlePropertyChange('tags', newTags);
  };

  const handleConditionChange = (index, field, value) => {
    const conditions = selectedNode?.data?.conditions || [];
    const updatedConditions = [...conditions];
    if (!updatedConditions[index]) {
      updatedConditions[index] = { expression: '', nextNodeId: '' };
    }
    updatedConditions[index][field] = value;
    handlePropertyChange('conditions', updatedConditions);
  };

  const addCondition = () => {
    const conditions = selectedNode?.data?.conditions || [];
    handlePropertyChange('conditions', [...conditions, { expression: '', nextNodeId: '' }]);
  };

  const removeCondition = (index) => {
    const conditions = selectedNode?.data?.conditions || [];
    handlePropertyChange('conditions', conditions.filter((_, i) => i !== index));
  };

  const handleActionChange = (index, field, value) => {
    const actions = selectedNode?.data?.actions || [];
    const updatedActions = [...actions];
    if (!updatedActions[index]) {
      updatedActions[index] = { expression: '', description: '' };
    }
    updatedActions[index][field] = value;
    handlePropertyChange('actions', updatedActions);
  };

  const addAction = () => {
    const actions = selectedNode?.data?.actions || [];
    handlePropertyChange('actions', [...actions, { expression: '', description: '' }]);
  };

  const removeAction = (index) => {
    const actions = selectedNode?.data?.actions || [];
    handlePropertyChange('actions', actions.filter((_, i) => i !== index));
  };

  const renderPropertiesTab = () => {
    if (!selectedNode) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', color: '#aaa' }}>
          <p>请选择一个节点来查看属性</p>
        </div>
      );
    }

    return (
      <div style={{ padding: '15px', display: 'grid', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', color: '#FFD700', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
            📝 节点ID
          </label>
          <input
            type="text"
            value={selectedNode.id}
            readOnly
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '6px',
              border: '1px solid #444',
              background: '#222',
              color: '#aaa',
              fontSize: '13px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#FFD700', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
            🏷️ 节点标签
          </label>
          <input
            type="text"
            value={selectedNode.data?.label || ''}
            onChange={(e) => handlePropertyChange('label', e.target.value)}
            placeholder="输入节点标签..."
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '6px',
              border: '1px solid #444',
              background: '#333',
              color: '#fff',
              fontSize: '13px',
            }}
          />
        </div>

        {selectedNode.type === 'dialogue' && (
          <>
            <div>
              <label style={{ display: 'block', color: '#FFD700', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                👥 说话角色
              </label>
              <select
                value={selectedNode.data?.character || ''}
                onChange={(e) => handleCharacterChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #444',
                  background: '#333',
                  color: '#fff',
                  fontSize: '13px',
                }}
              >
                <option value="">无角色</option>
                {gameDB.characters?.map((char) => (
                  <option key={char.id} value={char.id}>
                    {char.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', color: '#FFD700', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                💬 对话文本
              </label>
              <textarea
                value={selectedNode.data?.text || ''}
                onChange={(e) => handlePropertyChange('text', e.target.value)}
                placeholder="输入对话内容..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #444',
                  background: '#333',
                  color: '#fff',
                  fontSize: '13px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', color: '#FFD700', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                🎭 角色标签
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {gameDB.tags?.map((tag) => {
                  const isSelected = selectedNode.data?.tags?.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleTagToggle(tag.id)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        border: `1px solid ${isSelected ? tag.color : '#444'}`,
                        background: isSelected ? tag.color : '#333',
                        color: isSelected ? '#000' : '#fff',
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: '0.2s',
                      }}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {selectedNode.type === 'condition' && (
          <div>
            <label style={{ display: 'block', color: '#D4A017', marginBottom: '10px', fontWeight: 'bold', fontSize: '14px' }}>
              🤔 条件分支
            </label>
            <div style={{ display: 'grid', gap: '10px' }}>
              {(selectedNode.data?.conditions || []).map((condition, index) => (
                <div key={index} style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ color: '#D4A017', fontWeight: 'bold', fontSize: '13px' }}>分支 {index + 1}</span>
                    <button
                      onClick={() => removeCondition(index)}
                      style={{
                        padding: '2px 6px',
                        background: '#f44336',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '11px',
                      }}
                    >
                      删除
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="条件表达式 (如: flags.hasKey)"
                      value={condition.expression}
                      onChange={(e) => handleConditionChange(index, 'expression', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px',
                        borderRadius: '4px',
                        border: '1px solid #444',
                        background: '#333',
                        color: '#fff',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                      }}
                    />
                    <input
                      type="text"
                      placeholder="目标节点ID"
                      value={condition.nextNodeId}
                      onChange={(e) => handleConditionChange(index, 'nextNodeId', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px',
                        borderRadius: '4px',
                        border: '1px solid #444',
                        background: '#333',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                onClick={addCondition}
                style={{
                  padding: '8px',
                  background: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                ➕ 添加条件分支
              </button>
            </div>
          </div>
        )}

        {selectedNode.type === 'action' && (
          <div>
            <label style={{ display: 'block', color: '#9B59B6', marginBottom: '10px', fontWeight: 'bold', fontSize: '14px' }}>
              ⚙️ 执行动作
            </label>
            <div style={{ display: 'grid', gap: '10px' }}>
              {(selectedNode.data?.actions || []).map((action, index) => (
                <div key={index} style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ color: '#9B59B6', fontWeight: 'bold', fontSize: '13px' }}>动作 {index + 1}</span>
                    <button
                      onClick={() => removeAction(index)}
                      style={{
                        padding: '2px 6px',
                        background: '#f44336',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '11px',
                      }}
                    >
                      删除
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="执行表达式 (如: vars.score += 10)"
                      value={action.expression}
                      onChange={(e) => handleActionChange(index, 'expression', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px',
                        borderRadius: '4px',
                        border: '1px solid #444',
                        background: '#333',
                        color: '#fff',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                      }}
                    />
                    <input
                      type="text"
                      placeholder="动作描述"
                      value={action.description}
                      onChange={(e) => handleActionChange(index, 'description', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px',
                        borderRadius: '4px',
                        border: '1px solid #444',
                        background: '#333',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                onClick={addAction}
                style={{
                  padding: '8px',
                  background: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                ➕ 添加执行动作
              </button>
            </div>
          </div>
        )}

        {selectedNode.type === 'image' && (
          <div>
            <label style={{ display: 'block', color: '#9370DB', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
              🖼️ 图片路径
            </label>
            <input
              type="text"
              value={selectedNode.data?.imagePath || ''}
              onChange={(e) => handlePropertyChange('imagePath', e.target.value)}
              placeholder="输入图片路径..."
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid #444',
                background: '#333',
                color: '#fff',
                fontSize: '13px',
              }}
            />
          </div>
        )}

        {selectedNode.type === 'audio' && (
          <>
            <div>
              <label style={{ display: 'block', color: '#2E8B57', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                🎵 音频路径
              </label>
              <input
                type="text"
                value={selectedNode.data?.audioPath || ''}
                onChange={(e) => handlePropertyChange('audioPath', e.target.value)}
                placeholder="输入音频文件路径..."
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #444',
                  background: '#333',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', color: '#2E8B57', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                🔄 循环播放
              </label>
              <input
                type="checkbox"
                checked={selectedNode.data?.loop || false}
                onChange={(e) => handlePropertyChange('loop', e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              <span style={{ color: '#fff', fontSize: '13px' }}>循环播放音频</span>
            </div>
          </>
        )}

        {selectedNode.type === 'sticky' && (
          <div>
            <label style={{ display: 'block', color: '#D4CA20', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
              📝 便签内容
            </label>
            <textarea
              value={selectedNode.data?.content || ''}
              onChange={(e) => handlePropertyChange('content', e.target.value)}
              placeholder="输入便签内容..."
              rows={6}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid #444',
                background: '#333',
                color: '#fff',
                fontSize: '13px',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
          </div>
        )}
      </div>
    );
  };

  const renderConnectionsTab = () => {
    if (!selectedNode) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', color: '#aaa' }}>
          <p>请选择一个节点来查看连接</p>
        </div>
      );
    }

    const incomingEdges = edges.filter(edge => edge.target === selectedNode.id);
    const outgoingEdges = edges.filter(edge => edge.source === selectedNode.id);

    return (
      <div style={{ padding: '15px', display: 'grid', gap: '15px' }}>
        <div>
          <h4 style={{ color: '#98FB98', margin: '0 0 10px 0', fontSize: '14px' }}>📥 进入连接</h4>
          {incomingEdges.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: '13px', margin: 0 }}>无进入连接</p>
          ) : (
            <div style={{ display: 'grid', gap: '6px' }}>
              {incomingEdges.map((edge) => {
                const sourceNode = nodes.find(n => n.id === edge.source);
                return (
                  <div
                    key={edge.id}
                    style={{
                      padding: '8px',
                      background: 'rgba(152, 251, 152, 0.1)',
                      borderRadius: '4px',
                      border: '1px solid rgba(152, 251, 152, 0.2)',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  >
                    来自: {sourceNode?.data?.label || sourceNode?.id || '未知节点'}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h4 style={{ color: '#87CEEB', margin: '0 0 10px 0', fontSize: '14px' }}>📤 外出连接</h4>
          {outgoingEdges.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: '13px', margin: 0 }}>无外出连接</p>
          ) : (
            <div style={{ display: 'grid', gap: '6px' }}>
              {outgoingEdges.map((edge) => {
                const targetNode = nodes.find(n => n.id === edge.target);
                return (
                  <div
                    key={edge.id}
                    style={{
                      padding: '8px',
                      background: 'rgba(135, 206, 235, 0.1)',
                      borderRadius: '4px',
                      border: '1px solid rgba(135, 206, 235, 0.2)',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  >
                    指向: {targetNode?.data?.label || targetNode?.id || '未知节点'}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        width: '320px',
        height: 'calc(100vh - 40px)',
        background: 'rgba(25, 25, 25, 0.9)',
        backdropFilter: 'blur(16px)',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 5,
      }}
    >
      <div
        style={{
          padding: '15px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h3 style={{ color: '#FFD700', margin: 0, fontSize: '16px' }}>
          🔍 属性检查器
        </h3>
        {selectedNodes.length > 0 && (
          <span style={{ color: '#aaa', fontSize: '12px' }}>
            已选择 {selectedNodes.length} 个节点
          </span>
        )}
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <button
          onClick={() => setInspectorTab('properties')}
          style={{
            flex: 1,
            padding: '10px',
            background: inspectorTab === 'properties' ? 'rgba(255,215,0,0.2)' : 'transparent',
            color: inspectorTab === 'properties' ? '#FFD700' : '#aaa',
            border: 'none',
            borderRight: '1px solid rgba(255,255,255,0.1)',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
          }}
        >
          属性
        </button>
        <button
          onClick={() => setInspectorTab('connections')}
          style={{
            flex: 1,
            padding: '10px',
            background: inspectorTab === 'connections' ? 'rgba(255,215,0,0.2)' : 'transparent',
            color: inspectorTab === 'connections' ? '#FFD700' : '#aaa',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
          }}
        >
          连接
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {inspectorTab === 'properties' ? renderPropertiesTab() : renderConnectionsTab()}
      </div>
    </div>
  );
};