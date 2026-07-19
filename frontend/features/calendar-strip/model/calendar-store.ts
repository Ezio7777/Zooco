import { create } from "zustand";
import { format } from "date-fns";

interface CalendarState {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  goToToday: () => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  selectedDate: new Date(),
  setSelectedDate: (date) => set({ selectedDate: date }),
  goToToday: () => set({ selectedDate: new Date() }),
}));

export function dateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}
