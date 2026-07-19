import { Reminder } from "@prisma/client";
import { isBefore, isAfter, startOfDay, isSameDay } from "date-fns";

/**
 * Determines whether a recurring Reminder definition has an occurrence
 * scheduled on the given date. This is the single source of truth used both
 * when listing reminders for a date and when computing streaks, so the two
 * never disagree.
 */
export function isDueOn(reminder: Pick<Reminder, "startDate" | "endDate" | "frequency" | "customDays" | "isActive">, date: Date): boolean {
  if (!reminder.isActive) return false;

  const day = startOfDay(date);
  const start = startOfDay(reminder.startDate);

  if (isBefore(day, start)) return false;
  if (reminder.endDate && isAfter(day, startOfDay(reminder.endDate))) return false;

  // `frequency` is a plain String column (SQLite has no native enum support —
  // see schema.prisma), so we switch on the literal values directly.
  switch (reminder.frequency) {
    case "DAILY":
      return true;
    case "WEEKLY":
      return isSameDay(day, start) || day.getDay() === start.getDay();
    case "CUSTOM_DAYS": {
      const days = (reminder.customDays ?? "")
        .split(",")
        .filter(Boolean)
        .map(Number);
      return days.includes(day.getDay());
    }
    default:
      return false;
  }
}
