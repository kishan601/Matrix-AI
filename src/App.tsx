import React, { useEffect } from 'react';
import { useSettingsStore } from './store/useSettingsStore';
import { useChatStore } from './store/useChatStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MessageList } from './components/chat/MessageList';
import { InputBar } from './components/chat/InputBar';
import { ProjectsPage } from './components/projects/ProjectsPage';
import { ArtifactsPage } from './components/artifacts/ArtifactsPage';
import { CustomizePage } from './components/customize/CustomizePage';
import { ProfilePage } from './components/profile/ProfilePage';
import { SettingsModal } from './components/settings/SettingsModal';
import { SearchModal } from './components/layout/SearchModal';
import { MemoryDrawer } from './components/chat/MemoryDrawer';
import { PanelLeftOpen } from 'lucide-react';

export const App: React.FC = () => {
  const {
    activeTab,
    setSettingsModalOpen,
    theme,
    fontSize,
    desktopSidebarCollapsed,
    toggleDesktopSidebar,
  } = useSettingsStore();
  const { loadSessions } = useChatStore();

  // Synchronize active theme and font size directly to root DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.fontSize = `${fontSize}px`;
    document.documentElement.style.setProperty('--chat-font-size', `${fontSize}px`);
  }, [theme, fontSize]);

  useEffect(() => {
    loadSessions();

    // Global keyboard shortcut: Ctrl+Shift+, for Settings
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === ',' || e.key === '<')) {
        e.preventDefault();
        setSettingsModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      className="amoled-bg"
      style={{
        display: 'flex',
        minHeight: '100vh',
        fontSize: `${fontSize}px`,
      }}
    >
      {/* Sidebar (Desktop fixed / Mobile drawer) */}
      <Sidebar />

      {/* Floating Reopen Button on Desktop when Sidebar is Collapsed */}
      {desktopSidebarCollapsed && (
        <button
          onClick={toggleDesktopSidebar}
          className="matrix-btn matrix-btn-ghost btn-tactile"
          style={{
            position: 'fixed',
            top: '14px',
            left: '14px',
            zIndex: 45,
            background: 'rgba(26, 21, 16, 0.9)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px',
            color: 'var(--text-secondary)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
            cursor: 'pointer',
          }}
          title="Expand sidebar"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}

      {/* Main App Container */}
      <div
        className={`app-main-viewport ${desktopSidebarCollapsed ? 'sidebar-collapsed' : ''}`}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Mobile Sticky TopBar */}
        <TopBar />

        {/* View Routing */}
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            width: '100%',
          }}
        >
          {activeTab === 'chat' && (
            <>
              <MessageList />
              <InputBar />
            </>
          )}

          {activeTab === 'projects' && <ProjectsPage />}
          {activeTab === 'artifacts' && <ArtifactsPage />}
          {activeTab === 'customize' && <CustomizePage />}
          {activeTab === 'profile' && <ProfilePage />}
        </main>
      </div>

      {/* Global Overlays */}
      <SearchModal />
      <SettingsModal />
      <MemoryDrawer />
    </div>
  );
};

export default App;
