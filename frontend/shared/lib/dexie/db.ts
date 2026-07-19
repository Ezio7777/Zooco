import Dexie, { Table } from "dexie";
import { ReminderOccurrence, Pet, Category, StreakData } from "@/entities/reminder/model/types";

export interface QueuedMutation {
  id?: number;
  type: "create" | "update" | "delete" | "complete" | "uncomplete";
  payload: unknown;
  reminderId?: string;
  createdAt: number;
}

interface CachedStreak extends StreakData {
  dateKey: string;
}

// Local-first cache. TanStack Query is the runtime cache; Dexie is the
// persisted layer that survives refreshes and powers true offline reads,
// plus a queue of writes made while offline to replay once back online.
class ZoocoDB extends Dexie {
  reminders!: Table<ReminderOccurrence & { dateKey: string }, string>;
  pets!: Table<Pet, string>;
  categories!: Table<Category, string>;
  streaks!: Table<CachedStreak, string>;
  mutationQueue!: Table<QueuedMutation, number>;

  constructor() {
    super("zooco-db");
    this.version(1).stores({
      reminders: "id, dateKey, petId, categoryId",
      pets: "id",
      categories: "id",
      mutationQueue: "++id, createdAt",
    });
    // v2 adds a streaks cache so "today's progress" also survives an offline
    // reload — v1 installs (if any) get this table added automatically with
    // no data loss to the existing stores.
    this.version(2).stores({
      reminders: "id, dateKey, petId, categoryId",
      pets: "id",
      categories: "id",
      streaks: "dateKey",
      mutationQueue: "++id, createdAt",
    });
  }
}

export const db = new ZoocoDB();

export async function cacheReminders(dateKey: string, reminders: ReminderOccurrence[]) {
  await db.transaction("rw", db.reminders, async () => {
    await db.reminders.where("dateKey").equals(dateKey).delete();
    await db.reminders.bulkPut(reminders.map((r) => ({ ...r, dateKey })));
  });
}

export async function getCachedReminders(dateKey: string) {
  return db.reminders.where("dateKey").equals(dateKey).toArray();
}

/**
 * Optimistically patch a single cached reminder (completion toggle, edits)
 * without waiting for the next full-day refresh. Deliberately keeps the
 * reminder filed under its existing dateKey bucket even if the patch changes
 * `startDate` or `frequency` — correctly re-deriving which calendar day(s) a
 * recurring reminder belongs to requires the same occurrence-resolution
 * logic the backend runs, so that reconciliation is left to the background
 * network refresh rather than guessed at optimistically.
 */
export async function patchCachedReminder(id: string, patch: Partial<ReminderOccurrence>) {
  const existing = await db.reminders.get(id);
  if (!existing) return null;
  const merged = { ...existing, ...patch, dateKey: existing.dateKey };
  await db.reminders.put(merged);
  return merged;
}

/** Optimistically remove a single cached reminder (delete) so an offline reload doesn't resurrect it. */
export async function deleteCachedReminder(id: string) {
  await db.reminders.delete(id);
}

export async function cachePets(pets: Pet[]) {
  await db.pets.bulkPut(pets);
}

export async function getCachedPets() {
  return db.pets.toArray();
}

export async function cacheCategories(categories: Category[]) {
  await db.categories.bulkPut(categories);
}

export async function getCachedCategories() {
  return db.categories.toArray();
}

export async function cacheStreak(dateKey: string, streak: StreakData) {
  await db.streaks.put({ ...streak, dateKey });
}

export async function getCachedStreak(dateKey: string) {
  return db.streaks.get(dateKey);
}

export async function enqueueMutation(mutation: Omit<QueuedMutation, "id" | "createdAt">) {
  await db.mutationQueue.add({ ...mutation, createdAt: Date.now() });
}

export async function drainQueue(replay: (m: QueuedMutation) => Promise<void>): Promise<number> {
  const pending = await db.mutationQueue.orderBy("createdAt").toArray();
  let replayed = 0;
  for (const mutation of pending) {
    try {
      await replay(mutation);
      if (mutation.id !== undefined) await db.mutationQueue.delete(mutation.id);
      replayed += 1;
    } catch {
      // Stop on first failure — keep remaining queue order intact, retry next time.
      break;
    }
  }
  return replayed;
}
