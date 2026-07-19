export type Frequency = "DAILY" | "WEEKLY" | "CUSTOM_DAYS";

export interface Pet {
  id: string;
  name: string;
  species: string;
  emoji: string;
  avatarUrl?: string | null;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  colorToken: "emerald" | "amber" | "rose" | "sky" | "slate" | string;
}

export interface ReminderOccurrence {
  id: string;
  petId: string;
  categoryId: string;
  pet: Pet;
  category: Category;
  title: string;
  notes?: string | null;
  startDate: string;
  endDate?: string | null;
  reminderTime: string; // "HH:mm"
  frequency: Frequency;
  customDays?: string | null;
  isActive: boolean;
  scheduledDate: string;
  completedAt: string | null;
}

export interface ReminderFormValues {
  petId: string;
  categoryId: string;
  title: string;
  notes?: string;
  startDate: string;
  endDate?: string;
  reminderTime: string;
  frequency: Frequency;
  customDays?: number[];
}

export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

export function getTimeOfDay(reminderTime: string): TimeOfDay {
  const hour = Number(reminderTime.split(":")[0]);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

export const TIME_OF_DAY_LABEL: Record<TimeOfDay, string> = {
  morning: "morning",
  afternoon: "afternoon",
  evening: "evening",
  night: "night",
};

export const TIME_OF_DAY_ORDER: TimeOfDay[] = ["morning", "afternoon", "evening", "night"];

export interface StreakData {
  currentStreak: number;
  todayCompletionPct: number;
  todayTotal: number;
  todayCompleted: number;
}

export type CompletionStatus = "all" | "pending" | "completed";

export interface ReminderFilters {
  petId?: string;
  categoryId?: string;
  status: CompletionStatus;
  q: string;
}
