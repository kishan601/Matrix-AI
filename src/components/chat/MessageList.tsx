import React, { useEffect, useRef, useState } from 'react';
import { useChatStore } from '../../store/useChatStore';
import { MessageBubble } from './MessageBubble';
import { ThinkingIndicator } from './ThinkingIndicator';
import { MarkdownRenderer } from './MarkdownRenderer';
import { HomePage } from '../home/HomePage';
import { Pencil, Check, X, Brain } from 'lucide-react';
import { BreathingLED } from '../layout/BreathingLED';

export const MessageList: React.FC = () => {
  const {
    messages,
    isStreaming,
    streamingContent,
    regenerateMessage,
    editUserMessage,
    navigateResponseVersion,
    responseVersions,
    activeSessionId,
    sessions,
    renameSession,
    memoryBlocks,
  } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const currentTitle = activeSession?.title || 'Current Chat';

  // Auto-scroll on new message or token
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent, isStreaming]);

  const handleStartEditing = () => {
    setTitleInput(currentTitle);
    setIsEditingTitle(true);
  };

  const handleSaveTitle = async () => {
    if (activeSessionId && titleInput.trim()) {
      await renameSession(activeSessionId, titleInput.trim());
    }
    setIsEditingTitle(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false);
    }
  };

  if (messages.length === 0 && !isStreaming) {
    return <HomePage />;
  }

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '0 20px 140px 20px',
        maxWidth: '768px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Subtle Sticky Chat Header */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          padding: '12px 0',
          marginBottom: '8px',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.92) 70%, rgba(0,0,0,0) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          {isEditingTitle ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                autoFocus
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleSaveTitle}
                style={{
                  background: 'var(--bg-surface-3)',
                  border: '1px solid var(--border-accent)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '3px 8px',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  outline: 'none',
                }}
              />
              <button
                onClick={handleSaveTitle}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{ padding: '4px', color: 'var(--glow-highlight)' }}
                title="Save Title"
              >
                <Check size={14} />
              </button>
              <button
                onClick={() => setIsEditingTitle(false)}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{ padding: '4px', color: 'var(--text-tertiary)' }}
                title="Cancel"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '4px 6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'background 0.15s ease',
              }}
              className="btn-tactile"
              onClick={handleStartEditing}
              title="Click to rename header"
            >
              <h2
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '450px',
                }}
              >
                {currentTitle}
              </h2>
              <button
                className="matrix-btn matrix-btn-ghost"
                style={{ padding: '2px', color: 'var(--text-tertiary)' }}
                title="Edit header title"
              >
                <Pencil size={13} />
              </button>
            </div>
          )}
        </div>

        {/* Status Indicators */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {memoryBlocks.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(224, 103, 56, 0.12)',
                border: '1px solid rgba(224, 103, 56, 0.25)',
                fontSize: '0.72rem',
                color: 'var(--glow-highlight)',
              }}
            >
              <Brain size={12} />
              <span>Memory active</span>
            </div>
          )}
          <BreathingLED showLabel={true} />
        </div>
      </div>

      {messages.map((msg, idx) => {
        const slotKey = String(idx);
        const versionEntry = responseVersions[slotKey];
        return (
          <MessageBubble
            key={msg.id || idx}
            message={msg}
            slotKey={slotKey}
            versionEntry={versionEntry}
            onRegenerate={
              msg.role === 'assistant' && idx === messages.length - 1
                ? () => regenerateMessage(msg.id)
                : undefined
            }
            onEdit={(id, newText) => editUserMessage(id, newText)}
            onNavigateVersion={(dir) => navigateResponseVersion(slotKey, dir)}
          />
        );
      })}

      {/* Live Streaming Assistant Message */}
      {isStreaming && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            margin: '18px 0',
            paddingRight: '24px',
            animation: 'fadeUp 0.2s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #F0894A 0%, #E06738 60%, #7A2808 100%)',
                boxShadow: '0 0 10px rgba(224, 103, 56, 0.4)',
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1rem',
                fontStyle: 'italic',
                color: 'var(--text-primary)',
              }}
            >
              Matrix
            </span>
          </div>

          <div style={{ paddingLeft: '26px' }}>
            {streamingContent ? (
              <MarkdownRenderer content={streamingContent} />
            ) : (
              <ThinkingIndicator />
            )}
          </div>
        </div>
      )}

      <div ref={bottomRef} style={{ height: '1px' }} />
    </div>
  );
};
