import React from 'react';
import { Menu, Plus, Cpu, Brain } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useChatStore } from '../../store/useChatStore';
import { BreathingLED } from './BreathingLED';

export const TopBar: React.FC = () => {
  const { toggleSidebar, toggleDesktopSidebar, modelId, setSettingsModalOpen, setMemoryDrawerOpen, isLMStudioConnected } = useSettingsStore();
  const { createNewSession, memoryBlocks } = useChatStore();

  return (
    <header
      className="mobile-topbar"
      style={{
        position: 'sticky',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--topbar-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        background: 'rgba(10, 9, 7, 0.82)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-subtle)',
        zIndex: 30,
      }}
    >
      {/* Navigation Toggle Trigger */}
      <button
        onClick={() => {
          if (window.innerWidth >= 768) {
            toggleDesktopSidebar();
          } else {
            toggleSidebar();
          }
        }}
        className="matrix-btn matrix-btn-ghost btn-tactile"
        style={{ padding: '8px', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)' }}
        title="Toggle navigation"
      >
        <Menu size={20} />
      </button>

      {/* Center Model Selector Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          onClick={() => setSettingsModalOpen(true)}
          className="matrix-btn matrix-btn-ghost btn-tactile"
          title={modelId ? `Matrix-1 Ultra (LM Studio: ${modelId})` : 'Matrix-1 Ultra'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(26, 21, 16, 0.8)',
            border: isLMStudioConnected ? '1px solid var(--border-medium)' : '1px solid rgba(239, 68, 68, 0.4)',
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            maxWidth: '195px',
          }}
        >
          <Cpu size={13} color="#E06738" />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
            Matrix-1 Ultra • Local
          </span>
        </button>

        {/* Memory Indicator Badge if active memory blocks exist */}
        {memoryBlocks.length > 0 && (
          <button
            onClick={() => setMemoryDrawerOpen(true)}
            className="matrix-badge matrix-badge-amber btn-tactile"
            style={{
              padding: '3px 8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Active conversation memory"
          >
            <Brain size={12} />
            <span>{memoryBlocks.length}</span>
          </button>
        )}
      </div>

      {/* Right Side Navigation Controls: Breathing LED + New Chat */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <BreathingLED showLabel={false} />
        <button
          onClick={() => createNewSession()}
          className="matrix-btn matrix-btn-ghost btn-tactile"
          style={{ padding: '8px', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)' }}
          title="New chat"
        >
          <Plus size={20} color="#F0894A" />
        </button>
      </div>
    </header>
  );
};
