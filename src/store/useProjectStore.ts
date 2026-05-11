import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import ky from 'ky';

export interface Task { id: string; title: string; isCompleted: boolean; }
export interface Member { id: string; name: string; avatar: string; }
export interface Project {
  id: number | string;
  title: string;
  category: string;
  progress: number;
  members: Member[];
  tasks: Task[];
  image: string;
  status: string;
  isFavourite?: boolean;
}

interface ProjectState {
  projects: Project[];
  recentIds: (number | string)[];
  activeModalProject: Project | null;
  
  // Thêm tín hiệu điều khiển Modal từ xa
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (val: boolean) => void;
  isAddDocumentOpen: boolean;
  setIsAddDocumentOpen: (val: boolean) => void;
  
  fetchInitial: () => Promise<void>;
  addProject: (p: Project) => void;
  markAsRecent: (id: number | string) => void;
  toggleFavourite: (id: number | string) => void;
  toggleTask: (projectId: number | string, taskId: string) => void;
  setActiveModalProject: (p: Project | null) => void;
  editProject: (id: number | string, updatedData: Partial<Project>) => void;
  deleteProject: (id: number | string) => void;
}

const mapApiToProject = (item: any): Project => {
  const fakeTasks = [
    { id: `t1-${item.id}`, title: "UI Design", isCompleted: true },
    { id: `t2-${item.id}`, title: "API Integration", isCompleted: false },
  ];
  const completedTasks = fakeTasks.filter(t => t.isCompleted).length;

  return {
    id: item.id,
    title: item.title,
    category: item.category || 'Development',
    progress: Math.round((completedTasks / fakeTasks.length) * 100), 
    members: Array.from({ length: 3 }).map((_, i) => ({
      id: `u${i}`, name: `User ${i}`, avatar: `https://i.pravatar.cc/150?u=${item.id}${i}`
    })),
    tasks: fakeTasks,
    image: item.thumbnail,
    status: "In Progress",
    isFavourite: false,
  };
};

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      recentIds: [],
      activeModalProject: null, 
      
      // Khởi tạo tín hiệu
      isCreateModalOpen: false,
      setIsCreateModalOpen: (val) => set({ isCreateModalOpen: val }),
      isAddDocumentOpen: false,
      setIsAddDocumentOpen: (val) => set({ isAddDocumentOpen: val }),

      fetchInitial: async () => {
        if (get().projects.length > 0) return; 
        try {
          const res: any = await ky.get('https://dummyjson.com/products?limit=200').json();
          set({ projects: res.products.map(mapApiToProject) });
        } catch (e) { console.warn("API Error"); }
      },

      addProject: (p) => set((s) => ({ projects: [p, ...s.projects] })),
      markAsRecent: (id) => set((s) => ({ recentIds: [id, ...s.recentIds.filter(rid => rid !== id)].slice(0, 10) })),
      toggleFavourite: (id) => set((s) => ({ projects: s.projects.map(p => p.id === id ? { ...p, isFavourite: !p.isFavourite } : p) })),
      toggleTask: (pId, tId) => set((s) => ({
        projects: s.projects.map(p => {
          if (p.id !== pId) return p;
          const updatedTasks = p.tasks.map(t => t.id === tId ? { ...t, isCompleted: !t.isCompleted } : t);
          const completed = updatedTasks.filter(t => t.isCompleted).length;
          return { ...p, tasks: updatedTasks, progress: Math.round((completed / updatedTasks.length) * 100) };
        })
      })),

      setActiveModalProject: (p) => set({ activeModalProject: p }),
      editProject: (id, updatedData) => set((s) => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...updatedData } : p) })),
      deleteProject: (id) => set((s) => ({ projects: s.projects.filter(p => p.id !== id), recentIds: s.recentIds.filter(rid => rid !== id) })),
    }),
    { 
      name: 'nexus-storage',
      // CHỈ LƯU DATA VÀO LOCALSTORAGE, KHÔNG LƯU TRẠNG THÁI MODAL TRÁNH LỖI F5
      partialize: (state) => ({ projects: state.projects, recentIds: state.recentIds }),
    }
  )
);