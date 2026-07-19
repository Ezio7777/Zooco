import { create } from "zustand";

interface UIState {
  isFormOpen: boolean;
  editingReminderId: string | null;
  openCreateForm: () => void;
  openEditForm: (id: string) => void;
  closeForm: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isFormOpen: false,
  editingReminderId: null,
  openCreateForm: () => set({ isFormOpen: true, editingReminderId: null }),
  openEditForm: (id) => set({ isFormOpen: true, editingReminderId: id }),
  closeForm: () => set({ isFormOpen: false, editingReminderId: null }),
}));
