import { create } from "zustand";

export interface Toast {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: "default" | "success" | "error";
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) => {
    const id = crypto.randomUUID();
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  show: (message: string, opts?: Partial<Omit<Toast, "id" | "message">>) =>
    useToastStore.getState().show({ message, ...opts }),
  success: (message: string) => useToastStore.getState().show({ message, variant: "success" }),
  error: (message: string) => useToastStore.getState().show({ message, variant: "error" }),
  undo: (message: string, onAction: () => void) =>
    useToastStore.getState().show({ message, actionLabel: "Undo", onAction }),
};
