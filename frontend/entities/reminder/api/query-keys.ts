import { ReminderFilters } from "@/entities/reminder/model/types";

export const reminderKeys = {
  all: ["reminders"] as const,

  list: (
    dateKey: string,
    filters: ReminderFilters
  ) =>
    [
      "reminders",
      dateKey,
      filters.petId ?? "",
      filters.categoryId ?? "",
      filters.status ?? "all",
      filters.q ?? "",
    ] as const,

  streak: ["streak"] as const,
};