import React from 'react';

// ==========================================
// 🎨 自定义节点组件
// ==========================================

export const DialogueNode = React.memo(({ data, selected }) => {
  const { Handle, Position } = window.ReactFlow;
  const { gameDB } = React.useContext(window.GameDBContext);

  const headerColor = window.resolveSpeakerColor(data.speaker, data.speakerColor, gameDB);
  const isStart = data.isStart;
  const isEditingSpeaker = data.inlineEditField === 'speaker';
  const isEditingText = data.inlineEditField === 'text';

  const glowStyle = selected
    ? '0 0 20px rgba(255, 215, 0, 0.8)'
    : isStart
    ? '0 0 20px rgba(0,255,0,0.4)'
    : '0 8px 15px rgba(0,0,0,0.5)';

  const borderStyle = selected
    ? '2px solid #FFD700'
    : `2px solid ${isStart ? '#00FF00' : headerColor}`;

  return (
    <div
      style={{
        background: '#222',
        borderRadius: '12px',
        color: '#fff',
        minWidth: '260px',
        maxWidth: '340px',
        border: borderStyle,
        boxShadow: glowStyle,
        transition: 'all 0.2s',
        overflow: 'visible',
        position: 'relative',
      }}
    >
      {!isStart && (
        <Handle
          type="target"
          position={Position.Top}
          title="拖到这里建立进入连线"
          style={window.getHandleStyle({
            selected,
            color: selected ? '#FFD700' : '#8fc7ff',
            size: selected ? 18 : 15,
            extra: { top: -10 },
          })}
        />
      )}

      <div
        className="node-drag-handle"
        style={{
          background: headerColor,
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          gap: '10px',
          fontSize: '13px',
          fontWeight: 'bold',
          textShadow: '1px 1px 2px rgba(0,0,0,0.6)',
          borderBottom: '1px solid rgba(0,0,0,0.2)',
          borderTopLeftRadius: '10px',
          borderTopRightRadius: '10px',
        }}
      >
        {isEditingSpeaker ? (
          <window.InlineEditField
            value={data.inlineEditValue}
            onChange={data.onInlineEditChange}
            onBlur={data.onInlineEditCommit}
            onCancel={data.onInlineEditCancel}
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.3)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.4)',
              borderRadius: '4px',
              padding: '4px 6px',
              fontSize: '12px',
            }}
          />
        ) : (
          <span
            onDoubleClick={(e) => {
              e.stopPropagation();
              data.onStartInlineEdit('speaker', data.speaker || '');
            }}
            title="双击快速编辑"
          >
            {isStart && <span style={{ marginRight: '4px' }}>🚩 起点 |</span>}
            {data.customId ? <span style={{ marginRight: '6px', opacity: 0.85 }}>#{data.customId}</span> : null}
            {data.speaker || '未知'}
          </span>
        )}
        <span>{data.emotion ? `[${data.emotion}]` : ''}</span>
      </div>

      {data.states && data.states.length > 0 && (
        <div style={{ padding: '8px 14px 0', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {data.states.map((state, idx) => {
            const tagConfig = gameDB.tags.find((t) => t.name === state);
            const tagColor = tagConfig ? tagConfig.color : '#444';
            return (
              <span
                key={idx}
                style={{
                  background: tagColor,
                  color: '#fff',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)',
                }}
              >
                {state}
              </span>
            );
          })}
        </div>
      )}

      <div style={{ padding: '14px', fontSize: '15px', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
        {isEditingText ? (
          <window.InlineEditField
            as="textarea"
            value={data.inlineEditValue}
            onChange={data.onInlineEditChange}
            onBlur={data.onInlineEditCommit}
            onCancel={data.onInlineEditCancel}
            style={{
              width: '100%',
              minHeight: '90px',
              background: '#111',
              color: '#fff',
              border: '1px solid #555',
              borderRadius: '6px',
              padding: '8px',
              resize: 'vertical',
              fontSize: '14px',
            }}
          />
        ) : (
          <div
            onDoubleClick={(e) => {
              e.stopPropagation();
              data.onStartInlineEdit('text', data.text || '');
            }}
            title="双击快速编辑台词"
          >
            {data.text || '请输入台词...'}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', padding: '0 14px 12px' }}>
        {data.backgroundAssetId && (
          <span
            style={{
              fontSize: '11px',
              background: 'rgba(65,105,225,0.15)',
              color: '#8fc7ff',
              border: '1px solid rgba(65,105,225,0.4)',
              padding: '3px 8px',
              borderRadius: '999px',
            }}
          >
            🖼 背景
          </span>
        )}
        {data.portraitAssetId && (
          <span
            style={{
              fontSize: '11px',
              background: 'rgba(255,215,0,0.15)',
              color: '#FFD700',
              border: '1px solid rgba(255,215,0,0.4)',
              padding: '3px 8px',
              borderRadius: '999px',
            }}
          >
            🎭 立绘
          </span>
        )}
        {data.bgmAssetId && (
          <span
            style={{
              fontSize: '11px',
              background: 'rgba(152,251,152,0.15)',
              color: '#98FB98',
              border: '1px solid rgba(152,251,152,0.4)',
              padding: '3px 8px',
              borderRadius: '999px',
            }}
          >
            🎵 音频
          </span>
        )}
      </div>

      {(data.condition || data.effect) && (
        <div
          style={{
            background: '#111',
            fontSize: '11px',
            padding: '8px 12px',
            color: '#FFD700',
            borderTop: '1px solid #333',
          }}
        >
          {data.condition && (
            <div>
              <span style={{ opacity: 0.7 }}>⚡条件:</span> {data.condition}
            </div>
          )}
          {data.effect && (
            <div style={{ marginTop: data.condition ? '4px' : '0' }}>
              <span style={{ opacity: 0.7 }}>⚡效果:</span> {data.effect}
            </div>
          )}
        </div>
      )}

      {(data.validation && !data.validation.conditionOk) ||
        (data.validation && !data.validation.effectOk) && (
        <div
          style={{
            background: 'rgba(120,20,20,0.92)',
            fontSize: '11px',
            padding: '8px 12px',
            color: '#ffd6d6',
            borderTop: '1px solid rgba(255,120,120,0.2)',
          }}
        >
          {!data.validation.conditionOk && (
            <div>❌ 条件表达式错误：{data.validation.conditionError}</div>
          )}
          {!data.validation.effectOk && (
            <div style={{ marginTop: !data.validation.conditionOk ? '4px' : 0 }}>
              ❌ 效果表达式错误：{data.validation.effectError}
            </div>
          )}
        </div>
      )}

      <div
        className="nodrag nopan"
        style={{
          display: 'flex',
          gap: '6px',
          padding: '10px 12px 12px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(255,255,255,0.02)',
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddDialogue?.('auto');
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(143,199,255,0.35)',
            background: 'rgba(143,199,255,0.12)',
            color: '#8fc7ff',
            cursor: 'pointer',
          }}
        >
          +继续对白
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddDialogue?.('choice');
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(255,215,0,0.35)',
            background: 'rgba(255,215,0,0.12)',
            color: '#FFD700',
            cursor: 'pointer',
          }}
        >
          +分支对白
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddCondition?.();
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(212,160,0,0.35)',
            background: 'rgba(212,160,0,0.12)',
            color: '#e6c200',
            cursor: 'pointer',
          }}
        >
          +条件
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddAction?.();
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(178,102,255,0.35)',
            background: 'rgba(178,102,255,0.12)',
            color: '#cc99ff',
            cursor: 'pointer',
          }}
        >
          +动作
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        title="从这里拖出建立后续连线"
        style={window.getHandleStyle({
          selected,
          color: selected ? '#FFD700' : '#aaa',
          size: selected ? 18 : 15,
          extra: { bottom: -10 },
        })}
      />
    </div>
  );
});

export const ConditionNode = React.memo(({ data, selected }) => {
  const { Handle, Position } = window.ReactFlow;
  return (
    <div
      style={{
        background: '#3b2b00',
        borderRadius: '10px',
        border: `2px solid ${selected ? '#FFD700' : '#8a6600'}`,
        color: '#FFD700',
        padding: '12px',
        width: '220px',
        textAlign: 'center',
        boxShadow: selected
          ? '0 0 20px rgba(255, 215, 0, 0.6)'
          : '0 8px 15px rgba(0,0,0,0.5)',
        transition: '0.2s',
        position: 'relative',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={window.getHandleStyle({
          selected,
          color: selected ? '#FFD700' : '#aaa',
          size: selected ? 18 : 15,
          extra: { top: -10 },
        })}
      />

      <div className="node-drag-handle" style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', color: '#e6c200' }}>
        {data.customId ? `#${data.customId} ` : ''}🤔 逻辑条件 (If)
      </div>

      <div
        style={{
          fontSize: '14px',
          background: '#211800',
          padding: '8px',
          borderRadius: '6px',
          border: '1px solid #5c4400',
        }}
      >
        {data.conditionExpr || '未设置条件'}
      </div>

      {data.validation && !data.validation.exprOk && (
        <div
          style={{
            marginTop: '10px',
            background: 'rgba(120,20,20,0.92)',
            color: '#ffd6d6',
            border: '1px solid rgba(255,120,120,0.25)',
            borderRadius: '8px',
            padding: '8px',
            fontSize: '11px',
            textAlign: 'left',
            lineHeight: '1.5',
          }}
        >
          ❌ 表达式错误：{data.validation.exprError}
        </div>
      )}

      <div className="nodrag nopan" style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddTrueDialogue?.();
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(0,255,0,0.35)',
            background: 'rgba(0,255,0,0.12)',
            color: '#00FF00',
            cursor: 'pointer',
          }}
        >
          +True对白
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddFalseDialogue?.();
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(255,68,68,0.35)',
            background: 'rgba(255,68,68,0.12)',
            color: '#FF7777',
            cursor: 'pointer',
          }}
        >
          +False对白
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={window.getHandleStyle({
          selected,
          color: '#00FF00',
          size: selected ? 18 : 15,
          extra: { left: '30%', bottom: -10 },
        })}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={window.getHandleStyle({
          selected,
          color: '#FF4444',
          size: selected ? 18 : 15,
          extra: { left: '70%', bottom: -10 },
        })}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '11px',
          marginTop: '12px',
          padding: '0 8px',
          pointerEvents: 'none',
          fontWeight: 'bold',
        }}
      >
        <span style={{ color: '#00FF00' }}>True</span>
        <span style={{ color: '#FF4444' }}>False</span>
      </div>
    </div>
  );
});

export const ActionNode = React.memo(({ data, selected }) => {
  const { Handle, Position } = window.ReactFlow;
  return (
    <div
      style={{
        background: '#2e1b3d',
        borderRadius: '10px',
        border: `2px solid ${selected ? '#FFD700' : '#5c367a'}`,
        color: '#e6ccff',
        padding: '12px',
        width: '220px',
        textAlign: 'center',
        boxShadow: selected
          ? '0 0 20px rgba(255, 215, 0, 0.6)'
          : '0 8px 15px rgba(0,0,0,0.5)',
        transition: '0.2s',
        position: 'relative',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={window.getHandleStyle({
          selected,
          color: selected ? '#FFD700' : '#aaa',
          size: selected ? 18 : 15,
          extra: { top: -10 },
        })}
      />

      <div className="node-drag-handle" style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', color: '#cc99ff' }}>
        {data.customId ? `#${data.customId} ` : ''}⚙️ 执行操作 (Action)
      </div>

      <div
        style={{
          fontSize: '14px',
          background: '#170d1f',
          padding: '8px',
          borderRadius: '6px',
          border: '1px solid #4a2b61',
        }}
      >
        {data.actionExpr || '未设置操作'}
      </div>

      {data.validation && !data.validation.exprOk && (
        <div
          style={{
            marginTop: '10px',
            background: 'rgba(120,20,20,0.92)',
            color: '#ffd6d6',
            border: '1px solid rgba(255,120,120,0.25)',
            borderRadius: '8px',
            padding: '8px',
            fontSize: '11px',
            textAlign: 'left',
            lineHeight: '1.5',
          }}
        >
          ❌ 表达式错误：{data.validation.exprError}
        </div>
      )}

      <div className="nodrag nopan" style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onQuickAddDialogue?.('auto');
          }}
          style={{
            fontSize: '11px',
            padding: '5px 8px',
            borderRadius: '999px',
            border: '1px solid rgba(143,199,255,0.35)',
            background: 'rgba(143,199,255,0.12)',
            color: '#8fc7ff',
            cursor: 'pointer',
          }}
        >
          +后续对白
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={window.getHandleStyle({
          selected,
          color: '#b266ff',
          size: selected ? 18 : 15,
          extra: { bottom: -10 },
        })}
      />
    </div>
  );
});

export const StickyNode = React.memo(({ data, selected }) => {
  const { NodeResizer } = window.ReactFlow || {};
  const isEditingTitle = data.inlineEditField === 'title';
  const isEditingText = data.inlineEditField === 'text';
  const glowStyle = selected ? '0 0 25px rgba(255, 215, 0, 0.6)' : '5px 5px 20px rgba(0,0,0,0.3)';
  const borderStyle = selected ? '2px solid #FFD700' : '2px solid transparent';

  return (
    <>
      {NodeResizer && <NodeResizer color="#FFD700" isVisible={selected} minWidth={150} minHeight={150} />}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#FDFD96',
          borderRadius: '4px',
          color: '#000',
          minWidth: '220px',
          minHeight: '200px',
          padding: '18px',
          boxShadow: glowStyle,
          border: borderStyle,
          borderBottomRightRadius: '24px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: '24px',
            height: '24px',
            background: '#e5e587',
            borderTopLeftRadius: '4px',
            boxShadow: '-2px -2px 5px rgba(0,0,0,0.1)',
          }}
        />
        <div
          className="node-drag-handle"
          style={{
            fontSize: '16px',
            fontWeight: 'bold',
            borderBottom: '1px solid #d4ca20',
            paddingBottom: '8px',
            marginBottom: '12px',
            flexShrink: 0,
          }}
        >
          {isEditingTitle ? (
            <window.InlineEditField
              value={data.inlineEditValue}
              onChange={data.onInlineEditChange}
              onBlur={data.onInlineEditCommit}
              onCancel={data.onInlineEditCancel}
              style={{
                width: '100%',
                background: '#fff9b8',
                color: '#000',
                border: '1px solid #b7aa3e',
                borderRadius: '4px',
                padding: '4px 6px',
              }}
            />
          ) : (
            <div
              onDoubleClick={(e) => {
                e.stopPropagation();
                data.onStartInlineEdit('title', data.title || '');
              }}
            >
              📌 {data.customId ? `#${data.customId} ` : ''}{data.title || '灵感便签'}
            </div>
          )}
        </div>
        <div style={{ fontSize: '14px', whiteSpace: 'pre-wrap', lineHeight: '1.6', flexGrow: 1, overflowY: 'auto' }}>
          {isEditingText ? (
            <window.InlineEditField
              as="textarea"
              value={data.inlineEditValue}
              onChange={data.onInlineEditChange}
              onBlur={data.onInlineEditCommit}
              onCancel={data.onInlineEditCancel}
              style={{
                width: '100%',
                minHeight: '120px',
                background: '#fff9b8',
                color: '#000',
                border: '1px solid #b7aa3e',
                borderRadius: '6px',
                padding: '8px',
                resize: 'vertical',
              }}
            />
          ) : (
            <div
              onDoubleClick={(e) => {
                e.stopPropagation();
                data.onStartInlineEdit('text', data.text || '');
              }}
            >
              {data.text || '在这里写下设定...'}
            </div>
          )}
        </div>
      </div>
    </>
  );
});

export const ImageNode = React.memo(({ data, selected }) => {
  const { Handle, Position, NodeResizer } = window.ReactFlow;
  const isEditingTitle = data.inlineEditField === 'title';
  const glowStyle = selected ? '0 0 20px rgba(255, 215, 0, 0.8)' : '0 8px 20px rgba(0,0,0,0.6)';
  const borderStyle = selected ? '2px solid #FFD700' : '1px solid #444';

  const getTypeColor = (type) =>
    type === 'background' ? '#4169E1' : type === 'portrait' ? '#FFD700' : '#9370DB';
  const getTypeLabel = (type) =>
    type === 'background' ? '背景资源' : type === 'portrait' ? '立绘资源' : '通用参考';

  return (
    <>
      {NodeResizer && (
        <NodeResizer
          color="#FFD700"
          isVisible={selected}
          minWidth={200}
          minHeight={200}
          keepAspectRatio={!!data.url}
        />
      )}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#222',
          borderRadius: '12px',
          padding: '12px',
          boxShadow: glowStyle,
          border: borderStyle,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minWidth: '220px',
          transition: 'box-shadow 0.2s',
        }}
      >
        <div
          className="node-drag-handle"
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '10px',
            flexShrink: 0,
          }}
        >
          <div style={{ color: selected ? '#FFD700' : '#aaa', fontSize: '13px', fontWeight: 'bold', flex: 1 }}>
            {isEditingTitle ? (
              <window.InlineEditField
                value={data.inlineEditValue}
                onChange={data.onInlineEditChange}
                onBlur={data.onInlineEditCommit}
                onCancel={data.onInlineEditCancel}
                style={{
                  width: '100%',
                  background: '#111',
                  color: '#fff',
                  border: '1px solid #444',
                  borderRadius: '4px',
                  padding: '4px 6px',
                  fontSize: '12px',
                }}
              />
            ) : (
              <div
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  data.onStartInlineEdit('title', data.title || '');
                }}
              >
                🖼️ {data.customId ? `#${data.customId} ` : ''}{data.title || '未命名'}
              </div>
            )}
          </div>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '999px',
              background: `${getTypeColor(data.assetType)}22`,
              border: `1px solid ${getTypeColor(data.assetType)}66`,
              color: getTypeColor(data.assetType),
              whiteSpace: 'nowrap',
            }}
          >
            {getTypeLabel(data.assetType)}
          </span>
        </div>

        {data.url ? (
          <div
            style={{
              flexGrow: 1,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            <img
              src={data.url}
              alt="Reference"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                borderRadius: '6px',
                objectFit: 'contain',
                background: '#000',
              }}
              onError={(e) => {
                console.error('图片节点加载失败:', data.url);
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div
            style={{
              flexGrow: 1,
              width: '100%',
              background: '#111',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#555',
              border: '1px dashed #555',
              borderRadius: '6px',
              textAlign: 'center',
              padding: '10px',
            }}
          >
            拖拽图片到画布
          </div>
        )}

        <Handle
          type="target"
          position={Position.Top}
          title="拖到这里建立进入连线"
          style={window.getHandleStyle({
            selected,
            color: selected ? '#FFD700' : '#aaa',
            size: selected ? 18 : 15,
            extra: { top: -10 },
          })}
        />
        <Handle
          type="source"
          position={Position.Bottom}
          title="从这里拖出建立后续连线"
          style={window.getHandleStyle({
            selected,
            color: selected ? '#FFD700' : '#aaa',
            size: selected ? 18 : 15,
            extra: { bottom: -10 },
          })}
        />
      </div>
    </>
  );
});

export const AudioNode = React.memo(({ data, selected }) => {
  const { Handle, Position } = window.ReactFlow;
  const isEditingTitle = data.inlineEditField === 'title';

  return (
    <div
      style={{
        background: '#1d241d',
        borderRadius: '12px',
        padding: '12px',
        boxShadow: selected ? '0 0 20px rgba(152, 251, 152, 0.6)' : '0 8px 20px rgba(0,0,0,0.45)',
        border: `2px solid ${selected ? '#98FB98' : '#365136'}`,
        minWidth: '240px',
        color: '#eaf6ea',
        transition: '0.2s',
      }}
    >
      <div
        className="node-drag-handle"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}
      >
        <div style={{ flex: 1, fontWeight: 'bold', fontSize: '13px' }}>
          {isEditingTitle ? (
            <window.InlineEditField
              value={data.inlineEditValue}
              onChange={data.onInlineEditChange}
              onBlur={data.onInlineEditCommit}
              onCancel={data.onInlineEditCancel}
              style={{
                width: '100%',
                background: '#101510',
                color: '#eaf6ea',
                border: '1px solid #4d6a4d',
                borderRadius: '4px',
                padding: '4px 6px',
                fontSize: '12px',
              }}
            />
          ) : (
            <div
              onDoubleClick={(e) => {
                e.stopPropagation();
                data.onStartInlineEdit('title', data.title || '');
              }}
            >
              🎵 {data.customId ? `#${data.customId} ` : ''}{data.title || '未命名音频'}
            </div>
          )}
        </div>
        <span
          style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '999px',
            background: 'rgba(152,251,152,0.16)',
            border: '1px solid rgba(152,251,152,0.45)',
            color: '#98FB98',
          }}
        >
          BGM资源
        </span>
      </div>

      {data.url ? (
        <audio className="nodrag nopan nowheel" controls src={data.url} style={{ width: '100%', outline: 'none' }} />
      ) : (
        <div
          style={{
            background: '#101510',
            border: '1px dashed #4d6a4d',
            borderRadius: '8px',
            padding: '18px 14px',
            textAlign: 'center',
            color: '#88aa88',
          }}
        >
          拖拽音频到画布
        </div>
      )}

      <Handle
        type="target"
        position={Position.Top}
        style={window.getHandleStyle({
          selected,
          color: '#98FB98',
          size: selected ? 18 : 15,
          extra: { top: -10 },
        })}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={window.getHandleStyle({
          selected,
          color: '#98FB98',
          size: selected ? 18 : 15,
          extra: { bottom: -10 },
        })}
      />
    </div>
  );
});