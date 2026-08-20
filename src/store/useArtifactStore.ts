import { create } from 'zustand';
import { getArtifacts, createArtifact, deleteArtifact, type ArtifactItem } from '../api/matrixServer';


interface ArtifactState {
  artifacts: ArtifactItem[];
  activeArtifactId: string | null;
  isLoading: boolean;
  filterType: 'all' | 'code' | 'document' | 'note';

  loadArtifacts: () => Promise<void>;
  selectArtifact: (id: string | null) => void;
  saveArtifact: (title: string, type: string, content: string, conversationId?: string) => Promise<ArtifactItem | null>;
  removeArtifact: (id: string) => Promise<void>;
  setFilterType: (type: 'all' | 'code' | 'document' | 'note') => void;
}

export const useArtifactStore = create<ArtifactState>((set, get) => ({
  artifacts: [],
  activeArtifactId: null,
  isLoading: false,
  filterType: 'all',

  loadArtifacts: async () => {
    try {
      set({ isLoading: true });
      const list = await getArtifacts();
      set({ artifacts: list, isLoading: false });
    } catch (err) {
      console.error('Failed to load artifacts:', err);
      set({ isLoading: false });
    }
  },

  selectArtifact: (id) => {
    set({ activeArtifactId: id });
  },

  saveArtifact: async (title, type, content, conversationId) => {
    try {
      const art = await createArtifact(title, type, content, conversationId);
      await get().loadArtifacts();
      return art;
    } catch (err) {
      console.error('Failed to save artifact:', err);
      return null;
    }
  },

  removeArtifact: async (id) => {
    try {
      await deleteArtifact(id);
      set((state) => ({
        artifacts: state.artifacts.filter((a) => a.id !== id),
        activeArtifactId: state.activeArtifactId === id ? null : state.activeArtifactId,
      }));
    } catch (err) {
      console.error('Failed to remove artifact:', err);
    }
  },

  setFilterType: (type) => set({ filterType: type }),
}));
