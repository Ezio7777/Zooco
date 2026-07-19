import { ReminderOccurrence } from "@/entities/reminder/model/types";

export function getMotivationalMessage(
  completionPct: number,
  streak: number,
  reminders: ReminderOccurrence[]
): string {
  const petName = reminders[0]?.pet.name;

  if (completionPct === 100 && reminders.length > 0) {
    return petName ? `🎉 ${petName} is proud of you — everything's done!` : "🎉 All done for today!";
  }
  if (completionPct >= 75) {
    return "Almost there — keep the streak alive!";
  }
  if (streak >= 3 && completionPct > 0) {
    return `${streak}-day streak going strong. Don't stop now!`;
  }
  if (completionPct > 0) {
    return "Great start — a few more to go today.";
  }
  if (reminders.length === 0) {
    return "No reminders scheduled for this day.";
  }
  return petName ? `${petName} is waiting on you today 🐾` : "Let's take care of today's reminders.";
}
