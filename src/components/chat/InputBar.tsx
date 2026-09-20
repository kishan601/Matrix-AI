import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square, AtSign, Cpu } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useProjectStore } from '../../store/useProjectStore';

export const InputBar: React.FC = () => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isStreaming, sendMessage, stopStreaming } = useChatStore();
  const { modelId, setSettingsModalOpen } = useSettingsStore();
  const { activeProjectId, projects } = useProjectStore();

  const activeProject = projects.find((p) => p.id === activeProjectId);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollH = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollH, 180)}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming) {
      stopStreaming();
      return;
    }
    if (!text.trim()) return;

    sendMessage(text, activeProject?.instructions);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 16px',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
        background: 'linear-gradient(to top, rgba(0,0,0,0.92) 50%, rgba(0,0,0,0) 100%)',
        zIndex: 35,
        pointerEvents: 'none',
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-input-bar"
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: '768px',
          padding: '10px 14px 10px 14px',
          pointerEvents: 'auto',
          boxShadow: '0 12px 40px rgba(0,0,0,0.85), 0 0 1px rgba(240, 137, 74, 0.3)',
        }}
      >
        {/* Active Project Tag if selected */}
        {activeProject && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '2px 8px',
              marginBottom: '6px',
              background: 'rgba(224, 103, 56, 0.12)',
              border: '1px solid rgba(224, 103, 56, 0.25)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.74rem',
              color: 'var(--glow-highlight)',
              width: 'fit-content',
            }}
          >
            <span>Project: {activeProject.name}</span>
          </div>
        )}

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Reply to Matrix..."
          rows={1}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.96rem',
            lineHeight: 1.5,
            resize: 'none',
            padding: '4px 0',
            fontFamily: 'var(--font-sans)',
            maxHeight: '180px',
          }}
        />

        {/* Bottom controls row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '8px',
          }}
        >
          {/* Left tools: Attachment + Model Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                padding: 0,
                color: 'var(--text-tertiary)',
              }}
              title="Add attachment"
            >
              <AtSign size={16} />
            </button>

            {/* Model Pill Chip */}
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              title={modelId ? `Matrix-1 Ultra (LM Studio: ${modelId})` : 'Matrix-1 Ultra'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              <Cpu size={12} color="#E06738" />
              <span style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                Matrix-1 Ultra • Local
              </span>
            </button>
          </div>

          {/* Right Action: Send / Stop button */}
          <button
            type="submit"
            className="matrix-btn matrix-btn-primary btn-tactile"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              padding: 0,
              background: isStreaming
                ? '#EF4444'
                : text.trim()
                ? 'linear-gradient(135deg, #F0894A, #C44C1E)'
                : 'rgba(255, 255, 255, 0.12)',
              color: text.trim() || isStreaming ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
              boxShadow: text.trim() || isStreaming ? '0 0 14px rgba(224, 103, 56, 0.45)' : 'none',
              cursor: text.trim() || isStreaming ? 'pointer' : 'default',
            }}
            disabled={!text.trim() && !isStreaming}
          >
            {isStreaming ? <Square size={14} fill="#FFFFFF" /> : <ArrowUp size={18} strokeWidth={2.5} />}
          </button>
        </div>
      </form>
    </div>
  );
};
