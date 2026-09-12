import React, { useState, useRef, useEffect } from 'react';
import { Settings, HelpCircle, Globe, LogOut, ChevronDown, Sparkles, Brain, Download, User } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';

export const UserProfileBar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { userName, userHandle, setSettingsModalOpen, setMemoryDrawerOpen, setActiveTab, setSidebarOpen } = useSettingsStore();

  const displayName = userName && userName.trim() !== '' ? userName : 'User';
  const displayHandle = userHandle && userHandle.trim() !== '' ? userHandle : '@user';
  const initial = displayName.charAt(0).toUpperCase();

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleOpenProfile = () => {
    setMenuOpen(false);
    setActiveTab('profile');
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div ref={menuRef} style={{ position: 'relative', width: '100%' }}>
      {/* Popover Menu */}
      {menuOpen && (
        <div
          className="glass-card"
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            marginBottom: '8px',
            background: 'rgba(17, 14, 11, 0.95)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 -8px 32px rgba(0,0,0,0.8), 0 0 15px rgba(224, 103, 56, 0.15)',
            padding: '6px',
            zIndex: 100,
            animation: 'modalEnter 0.15s ease-out',
          }}
        >
          {/* User Email/Name Header */}
          <div
            onClick={handleOpenProfile}
            style={{
              padding: '8px 10px',
              borderBottom: '1px solid var(--border-subtle)',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
              transition: 'background 0.15s ease',
            }}
            className="btn-tactile"
          >
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-primary)' }}>{displayName}</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--glow-highlight)', fontWeight: 500 }}>{displayHandle} · Ultra Premium Tier 👑</div>
          </div>

          <div style={{ padding: '4px 0' }}>
            {/* View Profile Dashboard */}
            <button
              onClick={handleOpenProfile}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
              }}
            >
              <User size={15} color="#F0894A" />
              <span>Profile Dashboard</span>
            </button>

            {/* Settings Option */}
            <button
              onClick={() => {
                setMenuOpen(false);
                setSettingsModalOpen(true);
              }}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Settings size={15} color="#A89A8A" />
                <span>Settings</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Ctrl+Shift+,</span>
            </button>

            {/* Infinite Memory Manager */}
            <button
              onClick={() => {
                setMenuOpen(false);
                setMemoryDrawerOpen(true);
              }}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
              }}
            >
              <Brain size={15} color="#F0894A" />
              <span>Memory Engine</span>
            </button>

            {/* Language */}
            <button
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={15} color="#A89A8A" />
                <span>Language</span>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>English</span>
            </button>

            {/* Help */}
            <button
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
              }}
            >
              <HelpCircle size={15} color="#A89A8A" />
              <span>Help & Docs</span>
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '4px 0' }}>
            <button
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
                color: 'var(--glow-highlight)',
              }}
            >
              <Sparkles size={15} />
              <span>Matrix Pro (Local Unlimited)</span>
            </button>

            <button
              onClick={() => {
                alert('Matrix AI is PWA-ready! Tap "Install App" or "Add to Home screen" in your mobile browser menu.');
              }}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
              }}
            >
              <Download size={15} color="#A89A8A" />
              <span>Install Mobile PWA</span>
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '4px' }}>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '8px 10px',
                fontSize: '0.84rem',
                borderRadius: 'var(--radius-sm)',
                gap: '8px',
                color: '#F87171',
              }}
            >
              <LogOut size={15} />
              <span>Reset Local Preferences</span>
            </button>
          </div>
        </div>
      )}

      {/* Trigger Pill */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="matrix-btn matrix-btn-ghost btn-tactile"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 10px',
          borderRadius: 'var(--radius-md)',
          background: menuOpen ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
          transition: 'background 0.15s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          {/* Avatar initial circle */}
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F0894A, #7A2808)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#FFFFFF',
              boxShadow: '0 0 8px rgba(224, 103, 56, 0.3)',
            }}
          >
            {initial}
          </div>
          <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--text-primary)' }}>{displayName}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Local Node</div>
          </div>
        </div>
        <ChevronDown size={14} color="var(--text-tertiary)" style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
      </button>
    </div>
  );
};
