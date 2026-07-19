import { startOfDay } from "date-fns";
import { Category, Pet, Reminder, ReminderHistory } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ApiError } from "../../lib/ApiError";
import { isDueOn } from "../../lib/occurrences";
import { CreateReminderInput, UpdateReminderInput } from "./reminder.schema";

type ReminderWithRelations = Reminder & { pet: Pet; category: Category };

interface ListFilters {
  date?: Date;
  petId?: string;
  categoryId?: string;
  status?: "pending" | "completed" | "all";
  q?: string;
}

// Resolves recurring Reminder definitions into concrete occurrences for a
// given date, joined with that date's completion state from ReminderHistory.
export async function listReminders(filters: ListFilters) {
  const targetDate = startOfDay(filters.date ?? new Date());

  const reminders: ReminderWithRelations[] = await prisma.reminder.findMany({
    where: {
      isActive: true,
      ...(filters.petId ? { petId: filters.petId } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.q
        ? { title: { contains: filters.q } }
        : {}),
    },
    include: { pet: true, category: true },
    orderBy: { reminderTime: "asc" },
  });

  const due = reminders.filter((r: ReminderWithRelations) => isDueOn(r, targetDate));

  const historyRows: ReminderHistory[] = await prisma.reminderHistory.findMany({
    where: {
      reminderId: { in: due.map((r: ReminderWithRelations) => r.id) },
      scheduledDate: targetDate,
    },
  });
  const historyByReminder = new Map(historyRows.map((h: ReminderHistory) => [h.reminderId, h]));

  let occurrences = due.map((r: ReminderWithRelations) => {
    const history = historyByReminder.get(r.id);
    return {
      ...r,
      scheduledDate: targetDate,
      completedAt: history?.completedAt ?? null,
    };
  });

  if (filters.status === "pending") {
    occurrences = occurrences.filter((o) => !o.completedAt);
  } else if (filters.status === "completed") {
    occurrences = occurrences.filter((o) => Boolean(o.completedAt));
  }

  return occurrences;
}

export async function getReminderById(id: string) {
  const reminder = await prisma.reminder.findUnique({
    where: { id },
    include: { pet: true, category: true },
  });
  if (!reminder) throw ApiError.notFound("Reminder not found");
  return reminder;
}

export async function createReminder(input: CreateReminderInput) {
  const [pet, category] = await Promise.all([
    prisma.pet.findUnique({ where: { id: input.petId } }),
    prisma.category.findUnique({ where: { id: input.categoryId } }),
  ]);
  if (!pet) throw ApiError.badRequest("Selected pet does not exist");
  if (!category) throw ApiError.badRequest("Selected category does not exist");

  return prisma.reminder.create({
    data: {
      petId: input.petId,
      categoryId: input.categoryId,
      title: input.title,
      notes: input.notes ?? null,
      startDate: startOfDay(input.startDate),
      endDate: input.endDate ? startOfDay(input.endDate) : null,
      reminderTime: input.reminderTime,
      frequency: input.frequency,
      customDays: input.customDays?.join(",") ?? null,
    },
    include: { pet: true, category: true },
  });
}

export async function updateReminder(id: string, input: UpdateReminderInput) {
  await getReminderById(id); // 404s if missing

  return prisma.reminder.update({
    where: { id },
    data: {
      ...(input.petId ? { petId: input.petId } : {}),
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      ...(input.title ? { title: input.title } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.startDate ? { startDate: startOfDay(input.startDate) } : {}),
      ...(input.endDate !== undefined ? { endDate: input.endDate ? startOfDay(input.endDate) : null } : {}),
      ...(input.reminderTime ? { reminderTime: input.reminderTime } : {}),
      ...(input.frequency ? { frequency: input.frequency } : {}),
      ...(input.customDays ? { customDays: input.customDays.join(",") } : {}),
    },
    include: { pet: true, category: true },
  });
}

// Soft delete — preserves ReminderHistory for streak integrity.
export async function deleteReminder(id: string) {
  await getReminderById(id);
  await prisma.reminder.update({ where: { id }, data: { isActive: false } });
}

export async function setCompletion(id: string, date: Date, completed: boolean) {
  await getReminderById(id);
  const scheduledDate = startOfDay(date);

  return prisma.reminderHistory.upsert({
    where: { reminderId_scheduledDate: { reminderId: id, scheduledDate } },
    create: { reminderId: id, scheduledDate, completedAt: completed ? new Date() : null },
    update: { completedAt: completed ? new Date() : null },
  });
}
