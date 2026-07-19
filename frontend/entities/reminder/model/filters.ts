import { ReminderOccurrence, ReminderFilters } from "./types";

export function applyReminderFilters(
  reminders: ReminderOccurrence[],
  filters: ReminderFilters
): ReminderOccurrence[] {
  return reminders.filter((r) => {
    if (filters.petId && r.petId !== filters.petId) return false;

    if (filters.categoryId && r.categoryId !== filters.categoryId)
      return false;

    if (filters.status === "pending" && r.completedAt) return false;

    if (filters.status === "completed" && !r.completedAt) return false;

    if (
      filters.q &&
      !r.title.toLowerCase().includes(filters.q.trim().toLowerCase())
    )
      return false;

    return true;
  });
}

export function filtersFromQueryKey(queryKey: readonly unknown[]): ReminderFilters {
  return {
    petId: (queryKey[2] as string) || "",
    categoryId: (queryKey[3] as string) || "",
    status: (queryKey[4] as ReminderFilters["status"]) || "all",
    q: (queryKey[5] as string) || "",
  };
}