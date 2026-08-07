import React, { useState } from 'react';
import { X, User, Cpu, Palette, Brain, Wifi, Check, Copy } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { AISettingsPanel } from './AISettingsPanel';
import { useChatStore } from '../../store/useChatStore';

const GeneralProfilePanel: React.FC = () => {
  const { userName, userHandle, userBio, saveProfile } = useSettingsStore();
  const [name, setName] = useState(userName);
  const [handle, setHandle] = useState(userHandle);
  const [bio, setBio] = useState(userBio);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfile(name.trim() || 'there', handle.trim() || '@user', bio.trim());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            User Profile & Persona
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
            Customize your identity and how Matrix AI perceives you.
          </p>
        </div>
        {savedToast && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              color: '#4ADE80',
              fontSize: '0.78rem',
              fontWeight: 500,
              animation: 'fadeUp 0.2s ease',
            }}
          >
            <Check size={14} />
            <span>Profile saved successfully!</span>
          </div>
        )}
      </div>

      {/* Name */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          Display Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. kishan kumar"
          style={{
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 12px',
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            outline: 'none',
          }}
        />
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          Used on greeting headlines and within chat conversational context.
        </span>
      </div>

      {/* Handle */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          Username / Handle
        </label>
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="e.g. @kishan-1"
          style={{
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 12px',
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            outline: 'none',
          }}
        />
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          Displayed on your profile page and contributor activity cards.
        </span>
      </div>

      {/* Bio */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          Personal Bio & Style Preferences
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="Tell Matrix about yourself, your role, and how you prefer answers structured..."
          style={{
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 12px',
            color: 'var(--text-primary)',
            fontSize: '0.86rem',
            outline: 'none',
            resize: 'vertical',
          }}
        />
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          Injected into system instructions for deep personalization.
        </span>
      </div>

      {/* Save Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
        <button
          type="submit"
          className="matrix-btn matrix-btn-primary btn-tactile"
          style={{
            padding: '10px 22px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Check size={16} />
          <span>Save Changes</span>
        </button>
      </div>
    </form>
  );
};

export const SettingsModal: React.FC = () => {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    theme,
    setTheme,
    fontSize,
    setFontSize,
  } = useSettingsStore();

  const { activeSessionId, memoryBlocks } = useChatStore();
  const [activeNav, setActiveNav] = useState<'general' | 'ai' | 'appearance' | 'memory' | 'lan'>('ai');
  const [copiedLan, setCopiedLan] = useState(false);

  if (!settingsModalOpen) return null;

  const navItems = [
    { id: 'ai', label: 'AI Configuration', icon: <Cpu size={16} /> },
    { id: 'general', label: 'General Profile', icon: <User size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
    { id: 'memory', label: 'Infinite Memory', icon: <Brain size={16} /> },
    { id: 'lan', label: 'Mobile LAN Access', icon: <Wifi size={16} /> },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 110,
        animation: 'modalEnter 0.2s ease-out',
      }}
      onClick={() => setSettingsModalOpen(false)}
    >
      <div
        className="glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '780px',
          height: '82vh',
          maxHeight: '620px',
          background: 'rgba(15, 12, 9, 0.95)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.9), 0 0 25px rgba(224, 103, 56, 0.2)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Settings</span>
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body Split */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Nav Tabs */}
          <div
            style={{
              width: '210px',
              borderRight: '1px solid var(--border-subtle)',
              padding: '12px 8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              background: '#0A0907',
            }}
          >
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id as any)}
                  className="matrix-btn matrix-btn-ghost btn-tactile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: active ? 'rgba(224, 103, 56, 0.14)' : 'transparent',
                    color: active ? 'var(--glow-highlight)' : 'var(--text-secondary)',
                    fontWeight: active ? 500 : 400,
                    fontSize: '0.84rem',
                    textAlign: 'left',
                    justifyContent: 'flex-start',
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Content View */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            {activeNav === 'ai' && <AISettingsPanel />}
            {activeNav === 'general' && <GeneralProfilePanel />}

            {activeNav === 'appearance' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Visual Theme & Sizing
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                    Palette Preset
                  </label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {[
                      { id: 'amoled', label: 'AMOLED Black', desc: 'True #000000 + Amber' },
                      { id: 'dark', label: 'Dark Charcoal', desc: 'Deep subtle charcoal' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id as any)}
                        className="glass-card btn-tactile"
                        style={{
                          flex: 1,
                          padding: '14px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          borderColor: theme === t.id ? 'var(--glow-secondary)' : 'var(--border-subtle)',
                          background: theme === t.id ? 'rgba(224, 103, 56, 0.12)' : 'var(--bg-surface-3)',
                        }}
                      >
                        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t.label}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>{t.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Chat Font Size</span>
                    <span style={{ color: 'var(--glow-highlight)', fontFamily: 'var(--font-mono)' }}>{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="13"
                    max="19"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                    style={{ accentColor: 'var(--glow-secondary)', cursor: 'pointer' }}
                  />
                </div>
              </div>
            )}

            {activeNav === 'memory' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  3-Tier Infinite Memory Engine
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Matrix uses Neon PostgreSQL to store complete chat histories and compacts older conversation blocks into dense memory vectors, ensuring unlimited conversational context.
                </p>

                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-3)',
                    border: '1px solid var(--border-medium)',
                  }}
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--glow-highlight)', marginBottom: '4px' }}>
                    Active Conversation Memory
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {activeSessionId
                      ? `Session: ${activeSessionId} (${memoryBlocks.length} compacted blocks)`
                      : 'No active session selected.'}
                  </div>
                </div>
              </div>
            )}

            {activeNav === 'lan' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Mobile Phone / LAN Setup
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Open this application on your smartphone connected to the same Wi-Fi network.
                </p>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-3)',
                    border: '1px solid var(--border-accent)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Phone Browser Address</div>
                    <div style={{ fontSize: '0.94rem', fontFamily: 'var(--font-mono)', color: 'var(--glow-highlight)', marginTop: '2px' }}>
                      {window.location.protocol}//{window.location.hostname}:4000
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const url = `${window.location.protocol}//${window.location.hostname}:4000`;
                      navigator.clipboard.writeText(url);
                      setCopiedLan(true);
                      setTimeout(() => setCopiedLan(false), 2000);
                    }}
                    className="matrix-btn matrix-btn-secondary btn-tactile"
                    style={{ padding: '6px 12px', fontSize: '0.78rem', gap: '4px' }}
                  >
                    {copiedLan ? <Check size={14} color="#4ADE80" /> : <Copy size={14} />}
                    <span>{copiedLan ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
