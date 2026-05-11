import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  bgColor: string;
  setBgColor: (color: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      isModalOpen: false,
      openModal: () => set({ isModalOpen: true }),
      closeModal: () => set({ isModalOpen: false }),
      bgColor: 'default', // Chế độ mặc định
      setBgColor: (color) => set({ bgColor: color }),
    }),
    {
      name: 'nexus-theme-storage',
      // Chỉ lưu màu nền vào bộ nhớ, KHÔNG lưu trạng thái mở popup
      partialize: (state) => ({ bgColor: state.bgColor }), 
    }
  )
);