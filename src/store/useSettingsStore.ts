import { create } from 'zustand';
import { getModels, testConnection } from '../api/matrixServer';

interface SettingsState {
  userName: string;
  userHandle: string;
  userBio: string;
  avatarUrl: string;
  modelId: string;
  isLMStudioConnected: boolean;
  activeLMStudioModel: string;
  theme: 'amoled' | 'dark' | 'light';
  fontSize: number;
  sidebarOpen: boolean;
  desktopSidebarCollapsed: boolean;
  sidebarWidth: number;
  systemPrompt: string;
  temperature: number;
  activeTab: 'chat' | 'projects' | 'artifacts' | 'customize' | 'profile';
  settingsModalOpen: boolean;
  searchModalOpen: boolean;
  memoryDrawerOpen: boolean;
  tokenActivity: Record<string, number>;

  setUserName: (name: string) => void;
  setUserHandle: (handle: string) => void;
  setUserBio: (bio: string) => void;
  saveProfile: (name: string, handle: string, bio: string) => void;
  setModelId: (modelId: string) => void;
  setIsLMStudioConnected: (connected: boolean) => void;
  syncLMStudioStatus: () => Promise<void>;
  setTheme: (theme: 'amoled' | 'dark' | 'light') => void;
  setFontSize: (size: number) => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarWidth: (width: number) => void;
  toggleSidebar: () => void;
  toggleDesktopSidebar: () => void;
  setDesktopSidebarCollapsed: (collapsed: boolean) => void;
  setSystemPrompt: (prompt: string) => void;
  setTemperature: (temp: number) => void;
  setActiveTab: (tab: 'chat' | 'projects' | 'artifacts' | 'customize' | 'profile') => void;
  setSettingsModalOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  setMemoryDrawerOpen: (open: boolean) => void;
  backdateActivity: (dateStr: string, tokens: number) => void;
}

// Default activity seed matching user's reference screenshot
const defaultInitialActivity: Record<string, number> = {
  '2026-07-12': 38000,
  '2026-07-18': 45000,
  '2026-07-24': 82000,
  '2026-07-29': 61000,
  '2026-08-04': 95000,
  '2026-08-10': 140000,
  '2026-08-15': 210000,
  '2026-08-22': 88000,
  '2026-08-28': 175000,
  '2026-09-02': 110000,
  '2026-09-09': 195000,
  '2026-09-14': 240000,
  '2026-09-16': 180000,
  '2026-09-17': 260000,
};

export const useSettingsStore = create<SettingsState>((set, get) => {
  // Load saved UI prefs from localStorage
  const savedName = localStorage.getItem('matrix_userName') || 'kishan kumar';
  const savedHandle = localStorage.getItem('matrix_userHandle') || '@kishan-1';
  const savedBio = localStorage.getItem('matrix_userBio') || 'Exploring ideas, designing systems, and building with Matrix AI.';
  const savedModel = localStorage.getItem('matrix_modelId') || '';
  const savedTheme = (localStorage.getItem('matrix_theme') as any) || 'amoled';
  const savedFontSize = parseInt(localStorage.getItem('matrix_fontSize') || '15', 10);
  const savedTemp = parseFloat(localStorage.getItem('matrix_temperature') || '0.7');
  const savedDesktopCollapsed = localStorage.getItem('matrix_desktopSidebarCollapsed') === 'true';
  const parsedWidth = parseInt(localStorage.getItem('matrix_sidebarWidth') || '280', 10);
  const initialMax = typeof window !== 'undefined' ? window.innerWidth / 3 : 520;
  const savedSidebarWidth = isNaN(parsedWidth) ? 280 : Math.round(Math.max(260, Math.min(parsedWidth, initialMax)));
  const savedSystemPrompt = localStorage.getItem('matrix_systemPrompt') || '';

  // Apply initial theme & font size to DOM root immediately
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.documentElement.style.fontSize = `${savedFontSize}px`;
    document.documentElement.style.setProperty('--chat-font-size', `${savedFontSize}px`);
    document.documentElement.style.setProperty('--sidebar-width', `${savedSidebarWidth}px`);
  }
  
  let savedActivity = defaultInitialActivity;
  try {
    const rawAct = localStorage.getItem('matrix_tokenActivity');
    if (rawAct) {
      savedActivity = { ...defaultInitialActivity, ...JSON.parse(rawAct) };
    }
  } catch {
    // fallback to default
  }

  return {
    userName: savedName,
    userHandle: savedHandle,
    userBio: savedBio,
    avatarUrl: '',
    modelId: savedModel,
    isLMStudioConnected: true,
    activeLMStudioModel: savedModel,
    theme: savedTheme,
    fontSize: savedFontSize,
    sidebarOpen: false, // Default closed on mobile
    desktopSidebarCollapsed: savedDesktopCollapsed,
    sidebarWidth: savedSidebarWidth,
    systemPrompt: savedSystemPrompt,
    temperature: savedTemp,
    activeTab: 'chat',
    settingsModalOpen: false,
    searchModalOpen: false,
    memoryDrawerOpen: false,
    tokenActivity: savedActivity,

    setUserName: (name) => {
      localStorage.setItem('matrix_userName', name);
      set({ userName: name });
    },
    setUserHandle: (handle) => {
      localStorage.setItem('matrix_userHandle', handle);
      set({ userHandle: handle });
    },
    setUserBio: (bio) => {
      localStorage.setItem('matrix_userBio', bio);
      set({ userBio: bio });
    },
    saveProfile: (name, handle, bio) => {
      localStorage.setItem('matrix_userName', name);
      localStorage.setItem('matrix_userHandle', handle);
      localStorage.setItem('matrix_userBio', bio);
      set({ userName: name, userHandle: handle, userBio: bio });
    },
    setModelId: (modelId) => {
      localStorage.setItem('matrix_modelId', modelId);
      set({ modelId, activeLMStudioModel: modelId });
    },
    setIsLMStudioConnected: (isLMStudioConnected) => set({ isLMStudioConnected }),
    syncLMStudioStatus: async () => {
      try {
        const models = await getModels();
        if (models && models.length > 0) {
          const firstModelId = models[0].id;
          const currentModel = get().modelId;
          const isStillValid = currentModel && models.some((m) => m.id === currentModel);
          const resolvedModel = isStillValid ? currentModel : firstModelId;

          if (resolvedModel !== currentModel) {
            get().setModelId(resolvedModel);
          }
          set({
            isLMStudioConnected: true,
            activeLMStudioModel: resolvedModel,
          });
          return;
        }

        // If no models actively returned, check if LM Studio server is reachable
        const testRes = await testConnection();
        if (testRes && testRes.ok) {
          set({
            isLMStudioConnected: true,
            activeLMStudioModel: 'Online (Ready)',
          });
        } else {
          set({ isLMStudioConnected: false });
        }
      } catch (err) {
        console.warn('LM Studio heartbeat check failed:', err);
        set({ isLMStudioConnected: false });
      }
    },
    setTheme: (theme) => {
      localStorage.setItem('matrix_theme', theme);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', theme);
      }
      set({ theme });
    },
    setFontSize: (fontSize) => {
      localStorage.setItem('matrix_fontSize', fontSize.toString());
      if (typeof document !== 'undefined') {
        document.documentElement.style.fontSize = `${fontSize}px`;
        document.documentElement.style.setProperty('--chat-font-size', `${fontSize}px`);
      }
      set({ fontSize });
    },
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    setSidebarWidth: (width) => {
      const maxAllowed = typeof window !== 'undefined' ? window.innerWidth / 3 : 520;
      const clamped = Math.round(Math.max(260, Math.min(width, maxAllowed)));
      localStorage.setItem('matrix_sidebarWidth', clamped.toString());
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--sidebar-width', `${clamped}px`);
      }
      set({ sidebarWidth: clamped });
    },
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    toggleDesktopSidebar: () =>
      set((state) => {
        const next = !state.desktopSidebarCollapsed;
        localStorage.setItem('matrix_desktopSidebarCollapsed', next ? 'true' : 'false');
        return { desktopSidebarCollapsed: next };
      }),
    setDesktopSidebarCollapsed: (collapsed) => {
      localStorage.setItem('matrix_desktopSidebarCollapsed', collapsed ? 'true' : 'false');
      set({ desktopSidebarCollapsed: collapsed });
    },
    setSystemPrompt: (systemPrompt) => {
      localStorage.setItem('matrix_systemPrompt', systemPrompt);
      set({ systemPrompt });
    },
    setTemperature: (temperature) => {
      localStorage.setItem('matrix_temperature', temperature.toString());
      set({ temperature });
    },
    setActiveTab: (tab) => set({ activeTab: tab }),
    setSettingsModalOpen: (open) => set({ settingsModalOpen: open }),
    setSearchModalOpen: (open) => set({ searchModalOpen: open }),
    setMemoryDrawerOpen: (open) => set({ memoryDrawerOpen: open }),
    backdateActivity: (dateStr, tokens) =>
      set((state) => {
        const updated = { ...state.tokenActivity, [dateStr]: Math.max(0, tokens) };
        localStorage.setItem('matrix_tokenActivity', JSON.stringify(updated));
        return { tokenActivity: updated };
      }),
  };
});
