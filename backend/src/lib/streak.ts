import { subDays, startOfDay } from "date-fns";
import { Reminder, ReminderHistory } from "@prisma/client";
import { prisma } from "./prisma";
import { isDueOn } from "./occurrences";

/**
 * A day counts as a "streak day" if every reminder that was due on that day
 * was completed. Walks backward from today until it finds a broken day.
 * Days with zero reminders due are skipped (neither break nor extend the streak).
 */
export async function computeStreak(referenceDate: Date = new Date()) {
  const reminders: Reminder[] = await prisma.reminder.findMany({ where: { isActive: true } });
  const history: ReminderHistory[] = await prisma.reminderHistory.findMany();

  const completedSet = new Set(
    history
      .filter((h: ReminderHistory) => h.completedAt)
      .map((h: ReminderHistory) => `${h.reminderId}:${startOfDay(h.scheduledDate).toISOString()}`)
  );

  let streak = 0;
  let cursor = startOfDay(referenceDate);

  // Cap the lookback so a fresh/empty DB doesn't loop forever.
  for (let i = 0; i < 365; i++) {
    const dueToday = reminders.filter((r: Reminder) => isDueOn(r, cursor));

    if (dueToday.length === 0) {
      cursor = subDays(cursor, 1);
      continue;
    }

    const allDone = dueToday.every((r: Reminder) => completedSet.has(`${r.id}:${cursor.toISOString()}`));

    if (!allDone) break;

    streak += 1;
    cursor = subDays(cursor, 1);
  }

  const today = startOfDay(referenceDate);
  const dueToday = reminders.filter((r: Reminder) => isDueOn(r, today));
  const completedToday = dueToday.filter((r: Reminder) => completedSet.has(`${r.id}:${today.toISOString()}`));
  const completionPct = dueToday.length === 0 ? 0 : Math.round((completedToday.length / dueToday.length) * 100);

  return {
    currentStreak: streak,
    todayCompletionPct: completionPct,
    todayTotal: dueToday.length,
    todayCompleted: completedToday.length,
  };
}
