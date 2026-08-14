import { create } from 'zustand';
import { getProjects, createProject, deleteProject, type ProjectItem } from '../api/matrixServer';


interface ProjectState {
  projects: ProjectItem[];
  activeProjectId: string | null;
  isLoading: boolean;

  loadProjects: () => Promise<void>;
  selectProject: (id: string | null) => void;
  addProject: (name: string, description?: string, instructions?: string) => Promise<ProjectItem | null>;
  removeProject: (id: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProjectId: null,
  isLoading: false,

  loadProjects: async () => {
    try {
      set({ isLoading: true });
      const list = await getProjects();
      set({ projects: list, isLoading: false });
    } catch (err) {
      console.error('Failed to load projects:', err);
      set({ isLoading: false });
    }
  },

  selectProject: (id) => {
    set({ activeProjectId: id });
  },

  addProject: async (name, description, instructions) => {
    try {
      const proj = await createProject(name, description, instructions);
      await get().loadProjects();
      return proj;
    } catch (err) {
      console.error('Failed to add project:', err);
      return null;
    }
  },

  removeProject: async (id) => {
    try {
      await deleteProject(id);
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
      }));
    } catch (err) {
      console.error('Failed to remove project:', err);
    }
  },
}));
