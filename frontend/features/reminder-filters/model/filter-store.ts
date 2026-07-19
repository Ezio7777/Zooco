import { create } from "zustand";
import { CompletionStatus, ReminderFilters } from "@/entities/reminder/model/types";

export type { CompletionStatus, ReminderFilters };

interface FilterState extends ReminderFilters {
  setPet: (petId?: string) => void;
  setCategory: (categoryId?: string) => void;
  setStatus: (status: CompletionStatus) => void;
  setQuery: (q: string) => void;
  reset: () => void;
}

const initial: ReminderFilters = { petId: undefined, categoryId: undefined, status: "all", q: "" };

export const useFilterStore = create<FilterState>((set) => ({
  ...initial,
  setPet: (petId) => set({ petId }),
  setCategory: (categoryId) => set({ categoryId }),
  setStatus: (status) => set({ status }),
  setQuery: (q) => set({ q }),
  reset: () => set(initial),
}));
