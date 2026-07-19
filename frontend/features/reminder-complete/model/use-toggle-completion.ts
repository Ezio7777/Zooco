import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiRequestError } from "@/shared/lib/api-client";
import { enqueueMutation, patchCachedReminder, getCachedReminders } from "@/shared/lib/dexie/db";
import { reminderKeys } from "@/entities/reminder/api/query-keys";
import { ReminderOccurrence } from "@/entities/reminder/model/types";
import { applyReminderFilters, filtersFromQueryKey } from "@/entities/reminder/model/filters";

interface ToggleArgs {
  id: string;
  date: string;
  completed: boolean; // the NEW desired state
}

function syncRemindersCache(
  queryClient: ReturnType<typeof useQueryClient>,
  dateKey: string,
  dayReminders: ReminderOccurrence[]
) {
  const matches = queryClient.getQueriesData<ReminderOccurrence[]>({ queryKey: ["reminders", dateKey] });
  for (const [key] of matches) {
    const filters = filtersFromQueryKey(key);
    queryClient.setQueryData(key, applyReminderFilters(dayReminders, filters));
  }
}

export function useToggleReminderCompletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, date, completed }: ToggleArgs) => {
      const action = completed ? "complete" : "uncomplete";
      try {
        return await apiClient.patch(`/reminders/${id}/${action}`, { date });
      } catch (err) {
        if (!(err instanceof ApiRequestError)) {
          await enqueueMutation({ type: action, reminderId: id, payload: { date } });
        }
        throw err;
      }
    },
    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: reminderKeys.all });

      const completedAt = completed ? new Date().toISOString() : null;

      // Persist to IndexedDB immediately, not just the in-memory query cache
      // — this is what makes the checked state survive an offline reload.
      const updated = await patchCachedReminder(id, { completedAt });
      if (updated) {
        const dayReminders = await getCachedReminders(updated.dateKey);
        syncRemindersCache(queryClient, updated.dateKey, dayReminders);
      }

      return { dateKey: updated?.dateKey };
    },
    onError: async (err, vars, context) => {
      // Only roll back if the server actually rejected the change — a queued
      // network failure should keep showing the optimistic (soon-to-sync) state.
      if (err instanceof ApiRequestError) {
        const revertedAt = vars.completed ? null : new Date().toISOString();
        const reverted = await patchCachedReminder(vars.id, { completedAt: revertedAt });
        if (reverted) {
          const dayReminders = await getCachedReminders(reverted.dateKey);
          syncRemindersCache(queryClient, reverted.dateKey, dayReminders);
        } else if (context?.dateKey) {
          const dayReminders = await getCachedReminders(context.dateKey);
          syncRemindersCache(queryClient, context.dateKey, dayReminders);
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.streak });
    },
  });
}
