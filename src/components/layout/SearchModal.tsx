import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MessageSquare, ArrowRight } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useSettingsStore } from '../../store/useSettingsStore';

export const SearchModal: React.FC = () => {
  const { searchModalOpen, setSearchModalOpen, setActiveTab, setSidebarOpen } = useSettingsStore();
  const { sessions, selectSession } = useChatStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchModalOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchModalOpen]);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(!searchModalOpen);
      }
      if (e.key === 'Escape' && searchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchModalOpen, setSearchModalOpen]);

  if (!searchModalOpen) return null;

  const filteredSessions = sessions.filter((s) =>
    (s.title || 'Untitled Chat').toLowerCase().includes(query.toLowerCase().trim())
  );

  const handleSelect = (id: string) => {
    setActiveTab('chat');
    selectSession(id);
    setSearchModalOpen(false);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredSessions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredSessions.length) % Math.max(1, filteredSessions.length));
    } else if (e.key === 'Enter' && filteredSessions[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredSessions[selectedIndex].id);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh',
        zIndex: 150,
        paddingLeft: '16px',
        paddingRight: '16px',
        animation: 'modalEnter 0.15s ease-out',
      }}
      onClick={() => setSearchModalOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '560px',
          background: 'var(--bg-surface-2)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-md)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 25px rgba(224, 103, 56, 0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Search Input Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface-1)',
          }}
        >
          <Search size={18} color="var(--glow-highlight)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search chats and conversations..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.96rem',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{ padding: '3px', color: 'var(--text-tertiary)' }}
            >
              <X size={14} />
            </button>
          )}
          <span
            style={{
              fontSize: '0.68rem',
              color: 'var(--text-tertiary)',
              padding: '2px 6px',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            ESC to close
          </span>
        </div>

        {/* Results List */}
        <div
          className="custom-scrollbar"
          style={{
            maxHeight: '340px',
            overflowY: 'auto',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
          }}
        >
          {filteredSessions.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                textAlign: 'center',
                color: 'var(--text-tertiary)',
                fontSize: '0.86rem',
              }}
            >
              {query ? `No chats found matching "${query}"` : 'No conversations yet'}
            </div>
          ) : (
            filteredSessions.map((s, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={s.id}
                  onClick={() => handleSelect(s.id)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className="btn-tactile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: isSelected ? 'rgba(224, 103, 56, 0.14)' : 'transparent',
                    border: isSelected ? '1px solid rgba(224, 103, 56, 0.3)' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <MessageSquare
                      size={15}
                      color={isSelected ? 'var(--glow-highlight)' : 'var(--text-tertiary)'}
                      style={{ flexShrink: 0 }}
                    />
                    <span
                      style={{
                        fontSize: '0.88rem',
                        color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontWeight: isSelected ? 500 : 400,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {s.title || 'Untitled Chat'}
                    </span>
                  </div>

                  <ArrowRight
                    size={14}
                    color={isSelected ? 'var(--glow-highlight)' : 'transparent'}
                    style={{ flexShrink: 0 }}
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div
          style={{
            padding: '8px 16px',
            background: 'var(--bg-surface-1)',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.72rem',
            color: 'var(--text-tertiary)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Use ↑ ↓ to navigate</span>
          <span>ENTER to select</span>
        </div>
      </div>
    </div>
  );
};
