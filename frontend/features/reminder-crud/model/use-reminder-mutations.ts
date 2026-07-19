import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiRequestError } from "@/shared/lib/api-client";
import {
  enqueueMutation,
  cacheReminders,
  getCachedReminders,
  deleteCachedReminder,
  patchCachedReminder,
  getCachedPets,
  getCachedCategories,
} from "@/shared/lib/dexie/db";
import { reminderKeys } from "@/entities/reminder/api/query-keys";
import { ReminderOccurrence } from "@/entities/reminder/model/types";
import { applyReminderFilters, filtersFromQueryKey } from "@/entities/reminder/model/filters";
import { ReminderFormSchema } from "@/entities/reminder/model/schema";

function toApiPayload(values: ReminderFormSchema) {
  return {
    petId: values.petId,
    categoryId: values.categoryId,
    title: values.title,
    notes: values.notes || undefined,
    startDate: values.startDate,
    endDate: values.endDate || undefined,
    reminderTime: values.reminderTime,
    frequency: values.frequency,
    customDays: values.customDays,
  };
}

async function buildOptimisticOccurrence(id: string, values: ReminderFormSchema): Promise<ReminderOccurrence | null> {
  const [pets, categories] = await Promise.all([getCachedPets(), getCachedCategories()]);
  const pet = pets.find((p) => p.id === values.petId);
  const category = categories.find((c) => c.id === values.categoryId);
  if (!pet || !category) return null; // no cached reference data to build a preview from — skip optimistic insert

  return {
    id,
    petId: values.petId,
    categoryId: values.categoryId,
    pet,
    category,
    title: values.title,
    notes: values.notes || null,
    startDate: values.startDate,
    endDate: values.endDate || null,
    reminderTime: values.reminderTime,
    frequency: values.frequency,
    customDays: values.customDays?.join(",") || null,
    isActive: true,
    scheduledDate: values.startDate,
    completedAt: null,
  };
}

/**
 * Re-derives every currently-mounted reminders-list query for a given date
 * from a fresh unfiltered array, using setQueryData — never invalidate.
 * Each query's own filters are recovered from its (primitive-only) queryKey.
 */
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

export function useCreateReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: ReminderFormSchema) => {
      const payload = toApiPayload(values);
      try {
        return await apiClient.post<{ data: ReminderOccurrence }>("/reminders", payload);
      } catch (err) {
        // Only queue for later replay if this was a network failure — a real
        // validation error from the server (400) should surface, not queue.
        if (!(err instanceof ApiRequestError)) {
          await enqueueMutation({ type: "create", payload });
        }
        throw err;
      }
    },
    onMutate: async (values: ReminderFormSchema) => {
      const dateKey = values.startDate;
      await queryClient.cancelQueries({ queryKey: ["reminders", dateKey] });

      const tempId = `local-${crypto.randomUUID()}`;
      const occurrence = await buildOptimisticOccurrence(tempId, values);
      if (occurrence) {
        const existing = await getCachedReminders(dateKey);
        const next = [...existing, occurrence];
        await cacheReminders(dateKey, next);
        syncRemindersCache(queryClient, dateKey, next);
      }
      return { tempId, dateKey, inserted: Boolean(occurrence) };
    },
    onError: async (err, _values, context) => {
      // Roll back the optimistic insert only if the server actually rejected
      // it — if it was just a network failure it stays queued and visible.
      if (context?.inserted && err instanceof ApiRequestError) {
        await deleteCachedReminder(context.tempId);
        const remaining = await getCachedReminders(context.dateKey);
        syncRemindersCache(queryClient, context.dateKey, remaining);
      }
    },
    onSuccess: async (_res, _values, context) => {
      if (context?.inserted) await deleteCachedReminder(context.tempId);
    },
    onSettled: () => {
      // The list itself is kept in sync via setQueryData above; streak totals
      // are server-computed, so that one still needs an actual refetch.
      queryClient.invalidateQueries({ queryKey: reminderKeys.streak });
    },
  });
}

export function useUpdateReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: ReminderFormSchema }) => {
      const payload = toApiPayload(values);
      try {
        return await apiClient.put<{ data: ReminderOccurrence }>(`/reminders/${id}`, payload);
      } catch (err) {
        if (!(err instanceof ApiRequestError)) {
          await enqueueMutation({ type: "update", reminderId: id, payload });
        }
        throw err;
      }
    },
    onMutate: async ({ id, values }: { id: string; values: ReminderFormSchema }) => {
      await queryClient.cancelQueries({ queryKey: reminderKeys.all });

      const [pets, categories] = await Promise.all([getCachedPets(), getCachedCategories()]);
      const pet = pets.find((p) => p.id === values.petId);
      const category = categories.find((c) => c.id === values.categoryId);

      const updated = await patchCachedReminder(id, {
        petId: values.petId,
        categoryId: values.categoryId,
        ...(pet ? { pet } : {}),
        ...(category ? { category } : {}),
        title: values.title,
        notes: values.notes || null,
        startDate: values.startDate,
        endDate: values.endDate || null,
        reminderTime: values.reminderTime,
        frequency: values.frequency,
        customDays: values.customDays?.join(",") || null,
      });

      if (updated) {
        const dayReminders = await getCachedReminders(updated.dateKey);
        syncRemindersCache(queryClient, updated.dateKey, dayReminders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.streak });
    },
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await apiClient.delete(`/reminders/${id}`);
      } catch (err) {
        if (!(err instanceof ApiRequestError)) {
          await enqueueMutation({ type: "delete", reminderId: id, payload: null });
        }
        throw err;
      }
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: reminderKeys.all });

      // Persist the removal to IndexedDB immediately, not just the in-memory
      // query cache — otherwise a refresh while offline resurrects the item.
      await deleteCachedReminder(id);

      const previous = queryClient.getQueriesData<ReminderOccurrence[]>({ queryKey: reminderKeys.all });
      previous.forEach(([key, data]) => {
        if (!data) return;
        queryClient.setQueryData(key, data.filter((r) => r.id !== id));
      });
      return { previous };
    },
    onError: (_err, _id, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      // Note: we deliberately do not restore the IndexedDB record on error —
      // if this was a network failure the delete is already queued for retry
      // and will complete once back online, so keeping it removed matches
      // what the person will actually end up with.
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: reminderKeys.streak });
    },
  });
}
