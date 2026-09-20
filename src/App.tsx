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

export const App: React.FC = () => {
  const {
    activeTab,
    setSettingsModalOpen,
    theme,
    fontSize,
    desktopSidebarCollapsed,
    toggleDesktopSidebar,
    syncLMStudioStatus,
  } = useSettingsStore();
  const { loadSessions } = useChatStore();

  // Synchronize active theme and font size directly to root DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.fontSize = `${fontSize}px`;
    document.documentElement.style.setProperty('--chat-font-size', `${fontSize}px`);
  }, [theme, fontSize]);

  // 15-second Heartbeat: auto-detect loaded model in LM Studio and update online/disconnected status
  useEffect(() => {
    syncLMStudioStatus();
    const heartbeatInterval = setInterval(() => {
      syncLMStudioStatus();
    }, 15000);
    return () => clearInterval(heartbeatInterval);
  }, [syncLMStudioStatus]);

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
