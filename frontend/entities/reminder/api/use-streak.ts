import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";
import { cacheStreak, getCachedStreak } from "@/shared/lib/dexie/db";
import { StreakData } from "@/entities/reminder/model/types";
import { reminderKeys } from "./query-keys";

export type { StreakData };

async function fetchStreak(dateKey: string): Promise<StreakData> {
  const res = await apiClient.get<{ data: StreakData }>("/streak", { date: dateKey });
  return res.data;
}

export function useStreak(dateKey: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [...reminderKeys.streak, dateKey],
    queryFn: async () => {
      // Cache-first: IndexedDB is checked before any network attempt, so a
      // cold reload while offline still has something to paint immediately.
      const cached = await getCachedStreak(dateKey);

      if (cached) {
        if (typeof navigator !== "undefined" && navigator.onLine) {
          // Refresh in the background without blocking the cached render.
          fetchStreak(dateKey)
            .then(async (fresh) => {
              await cacheStreak(dateKey, fresh);
              queryClient.setQueryData([...reminderKeys.streak, dateKey], fresh);
            })
            .catch(() => {
              // Offline or server error — cached value remains the source of truth.
            });
        }
        const { dateKey: _drop, ...streak } = cached;
        return streak;
      }

      // Nothing cached yet for this date — this must go to the network.
      // If we're offline and have never seen this date before, this throws,
      // which is the correct signal for the UI's error/empty state.
      const fresh = await fetchStreak(dateKey);
      await cacheStreak(dateKey, fresh);
      return fresh;
    },
    staleTime: 1000 * 30,
    retry: 1,
  });
}
