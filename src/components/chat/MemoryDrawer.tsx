import React from 'react';
import { X, Brain, Trash2 } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useChatStore } from '../../store/useChatStore';
import { clearMemory } from '../../api/matrixServer';

export const MemoryDrawer: React.FC = () => {
  const { memoryDrawerOpen, setMemoryDrawerOpen } = useSettingsStore();
  const { memoryBlocks, activeSessionId, selectSession } = useChatStore();

  if (!memoryDrawerOpen) return null;

  const handleClearMemory = async () => {
    if (!activeSessionId) return;
    if (confirm('Clear all compacted memory blocks for this chat? Raw chat history will remain intact.')) {
      await clearMemory(activeSessionId);
      await selectSession(activeSessionId);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 105,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setMemoryDrawerOpen(false)}
    >
      <div
        className="glass-surface"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          height: '100%',
          background: '#0D0B09',
          borderLeft: '1px solid var(--border-medium)',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px',
          animation: 'slideInRight 0.2s ease-out',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Brain size={18} color="#F0894A" />
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Conversation Memory</span>
          </div>
          <button
            onClick={() => setMemoryDrawerOpen(false)}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.4 }}>
          Matrix compacts older conversation turns into dense factual summaries to maintain infinite memory context without exceeding model limits.
        </p>

        {/* Blocks List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {memoryBlocks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-tertiary)', fontSize: '0.84rem' }}>
              No compacted blocks yet. Memory compaction triggers automatically as conversations grow.
            </div>
          ) : (
            memoryBlocks.map((b) => (
              <div
                key={b.id}
                style={{
                  background: 'var(--bg-surface-3)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span className="matrix-badge matrix-badge-amber">
                    Turns {b.turn_start}–{b.turn_end}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>
                    {new Date(b.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                  {b.summary}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Bottom Actions */}
        {memoryBlocks.length > 0 && (
          <div style={{ paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            <button
              onClick={handleClearMemory}
              className="matrix-btn matrix-btn-secondary btn-tactile"
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: '0.82rem',
                color: '#F87171',
                gap: '6px',
              }}
            >
              <Trash2 size={14} />
              <span>Clear Compacted Memory</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
