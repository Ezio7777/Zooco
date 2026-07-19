import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";
import { cacheReminders, getCachedReminders } from "@/shared/lib/dexie/db";
import { ReminderOccurrence, ReminderFilters } from "@/entities/reminder/model/types";
import { reminderKeys } from "./query-keys";

// Cache the full, unfiltered set of a day's occurrences — filters are then
// applied client-side against that single cached snapshot. This means any
// filter combination (including ones never hit over the network) can be
// served instantly and correctly from IndexedDB, online or off.
async function fetchDay(dateKey: string): Promise<ReminderOccurrence[]> {
  const res = await apiClient.get<{ data: ReminderOccurrence[] }>("/reminders", { date: dateKey });
  return res.data;
}

function applyFilters(reminders: ReminderOccurrence[], filters: ReminderFilters): ReminderOccurrence[] {
  return reminders.filter((r) => {
    if (filters.petId && r.petId !== filters.petId) return false;
    if (filters.categoryId && r.categoryId !== filters.categoryId) return false;
    if (filters.status === "pending" && r.completedAt) return false;
    if (filters.status === "completed" && !r.completedAt) return false;
    if (filters.q && !r.title.toLowerCase().includes(filters.q.trim().toLowerCase())) return false;
    return true;
  });
}

export function useReminders(dateKey: string, filters: ReminderFilters) {

  return useQuery({
    queryKey: reminderKeys.list(dateKey, filters),
    queryFn: async () => {
      const cached = await getCachedReminders(dateKey);

      if (cached.length > 0) {
        return applyFilters(cached, filters);
      }

      const fresh = await fetchDay(dateKey);

      await cacheReminders(dateKey, fresh);

      return applyFilters(fresh, filters);
    },
    staleTime: 1000 * 30,
  });
}
