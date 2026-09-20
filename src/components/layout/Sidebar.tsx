import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Layers,
  Code2,
  Sliders,
  Plus,
  Search,
  PanelLeftClose,
  Trash2,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { UserProfileBar } from './UserProfileBar';
import { BreathingLED } from './BreathingLED';

export const Sidebar: React.FC = () => {
  const { sessions, activeSessionId, loadSessions, selectSession, createNewSession, deleteSession, renameSession } = useChatStore();
  const {
    sidebarOpen,
    setSidebarOpen,
    activeTab,
    setActiveTab,
    desktopSidebarCollapsed,
    toggleDesktopSidebar,
    setSearchModalOpen,
    sidebarWidth,
    setSidebarWidth,
  } = useSettingsStore();

  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');
  const [hoveredSessionId, setHoveredSessionId] = useState<string | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  // Resize handler for desktop sidebar
  const startResizing = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.userSelect = 'none';

    const onPointerMove = (moveEvent: PointerEvent) => {
      const maxAllowed = window.innerWidth / 3;
      const newWidth = Math.max(260, Math.min(moveEvent.clientX, maxAllowed));
      setSidebarWidth(newWidth);
    };

    const onPointerUp = () => {
      setIsResizing(false);
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleDoubleClickReset = () => {
    setSidebarWidth(280);
  };

  const handleNewChat = async () => {
    setActiveTab('chat');
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    await createNewSession();
  };

  const handleSelectSession = (id: string) => {
    setActiveTab('chat');
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    selectSession(id);
  };

  const handleStartRename = (e: React.MouseEvent, id: string, currentTitle: string) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitleText(currentTitle);
  };

  const handleSaveRename = async (id: string) => {
    if (editTitleText.trim()) {
      await renameSession(id, editTitleText.trim());
    }
    setEditingSessionId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(null);
  };

  const handleKeyDownRename = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveRename(id);
    } else if (e.key === 'Escape') {
      setEditingSessionId(null);
    }
  };

  const handleCollapseClick = () => {
    if (window.innerWidth >= 768) {
      toggleDesktopSidebar();
    } else {
      setSidebarOpen(false);
    }
  };

  const navItems = [
    { id: 'projects', label: 'Projects', icon: <FolderKanban size={16} /> },
    { id: 'artifacts', label: 'Artifacts', icon: <Layers size={16} /> },
    { id: 'code', label: 'Code', icon: <Code2 size={16} />, badge: 'Local' },
    { id: 'customize', label: 'Customize', icon: <Sliders size={16} /> },
  ];

  const sidebarContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        background: '#0A0907',
        borderRight: '1px solid var(--border-subtle)',
        padding: '12px 12px',
        overflow: 'hidden',
      }}
    >
      {/* Top Brand Header (Height 58px with generous spacing) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '58px',
          padding: '4px 6px 12px 6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '6px',
              background: 'radial-gradient(circle at 30% 30%, #F0894A, #C44C1E)',
              boxShadow: '0 0 12px rgba(224, 103, 56, 0.45)',
              flexShrink: 0,
            }}
          />
          <span
            className="font-editorial"
            style={{
              fontSize: '1.65rem',
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
              fontWeight: 400,
            }}
          >
            matrix
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BreathingLED showLabel={false} />
          <button
            onClick={handleCollapseClick}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ padding: '7px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
            title="Collapse sidebar"
          >
            <PanelLeftClose size={17} />
          </button>
          <button
            onClick={() => setSearchModalOpen(true)}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ padding: '7px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
            title="Search chats (Ctrl+K)"
          >
            <Search size={17} />
          </button>
        </div>
      </div>

      {/* + New Pill Action Button */}
      <button
        onClick={handleNewChat}
        className="glass-card matrix-btn-ghost btn-tactile"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px',
          width: '100%',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(26, 21, 16, 0.7)',
          border: '1px solid var(--border-medium)',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          fontWeight: 500,
          cursor: 'pointer',
          marginBottom: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
      >
        <Plus size={17} color="#F0894A" />
        <span>New chat</span>
      </button>

      {/* Primary Navigation Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '16px' }}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                if (window.innerWidth < 768) {
                  setSidebarOpen(false);
                }
              }}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                background: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 500 : 400,
                fontSize: '0.86rem',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: isActive ? 'var(--glow-highlight)' : 'var(--text-tertiary)' }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(224, 103, 56, 0.15)',
                    color: 'var(--glow-highlight)',
                    border: '1px solid rgba(224, 103, 56, 0.3)',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Chats & Tasks Divider */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 6px 6px 6px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-tertiary)',
          }}
        >
          Chats and tasks
        </span>
        <span
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-tertiary)',
          }}
        >
          {sessions.length}
        </span>
      </div>

      {/* Chat History List */}
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          padding: '4px 0',
        }}
      >
        {sessions.length === 0 ? (
          <div
            style={{
              padding: '24px 12px',
              textAlign: 'center',
              color: 'var(--text-tertiary)',
              fontSize: '0.8rem',
            }}
          >
            No conversations yet
          </div>
        ) : (
          sessions.map((s) => {
            const isSelected = activeTab === 'chat' && activeSessionId === s.id;
            const isEditing = editingSessionId === s.id;
            const isHovered = hoveredSessionId === s.id;

            return (
              <div
                key={s.id}
                onMouseEnter={() => setHoveredSessionId(s.id)}
                onMouseLeave={() => setHoveredSessionId(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 8px',
                  borderRadius: 'var(--radius-sm)',
                  background: isSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                  position: 'relative',
                }}
                className="btn-tactile"
                onClick={() => handleSelectSession(s.id)}
              >
                {isEditing ? (
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      autoFocus
                      type="text"
                      value={editTitleText}
                      onChange={(e) => setEditTitleText(e.target.value)}
                      onKeyDown={(e) => handleKeyDownRename(e, s.id)}
                      onBlur={() => handleSaveRename(s.id)}
                      style={{
                        flex: 1,
                        background: 'var(--bg-surface-3)',
                        border: '1px solid var(--border-accent)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '3px 8px',
                        color: 'var(--text-primary)',
                        fontSize: '0.82rem',
                        outline: 'none',
                      }}
                    />
                    <button
                      onClick={() => handleSaveRename(s.id)}
                      className="matrix-btn matrix-btn-ghost btn-tactile"
                      style={{ padding: '3px', color: 'var(--glow-highlight)' }}
                      title="Save"
                    >
                      <Check size={13} />
                    </button>
                    <button
                      onClick={handleCancelRename}
                      className="matrix-btn matrix-btn-ghost btn-tactile"
                      style={{ padding: '3px', color: 'var(--text-tertiary)' }}
                      title="Cancel"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          background: isSelected ? 'var(--glow-highlight)' : 'var(--text-tertiary)',
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: '0.84rem',
                          color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          fontWeight: isSelected ? 500 : 400,
                        }}
                      >
                        {s.title || 'Untitled Chat'}
                      </span>
                    </div>

                    {/* Action Buttons (Edit + Delete) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px',
                        opacity: isHovered || isSelected ? 1 : 0,
                        transition: 'opacity 0.15s ease',
                      }}
                    >
                      {/* Rename Pencil */}
                      <button
                        onClick={(e) => handleStartRename(e, s.id, s.title || 'Untitled Chat')}
                        className="matrix-btn matrix-btn-ghost btn-tactile"
                        style={{
                          padding: '4px',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--text-tertiary)',
                        }}
                        title="Rename conversation"
                      >
                        <Pencil size={12} />
                      </button>

                      {/* Delete Trash */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(s.id);
                        }}
                        className="matrix-btn matrix-btn-ghost btn-tactile"
                        style={{
                          padding: '4px',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--text-tertiary)',
                        }}
                        title="Delete conversation"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom User Profile Section */}
      <div style={{ paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
        <UserProfileBar />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed ≥768px Overlay) */}
      <div
        className={`desktop-sidebar ${desktopSidebarCollapsed ? 'collapsed' : ''} ${isResizing ? 'is-resizing' : ''}`}
        style={{
          width: `${sidebarWidth}px`,
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 40,
        }}
      >
        {sidebarContent}

        {/* Draggable Resize Handle on Right Edge */}
        <div
          className={`sidebar-resize-handle ${isResizing ? 'active' : ''}`}
          onPointerDown={startResizing}
          onDoubleClick={handleDoubleClickReset}
          title="Drag to resize · Double-click to reset (280px)"
        />
      </div>

      {/* Mobile Drawer Overlay (<768px) */}
      {sidebarOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 90,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '280px',
              height: '100%',
              animation: 'slideInLeft 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
