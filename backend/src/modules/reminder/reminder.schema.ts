import { z } from "zod";
import { FREQUENCY_VALUES } from "./reminder.types";

export const frequencyEnum = z.enum(FREQUENCY_VALUES);

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const createReminderSchema = z.object({
  petId: z.string().min(1, "Please select a pet"),
  categoryId: z.string().min(1, "Please select a category"),
  title: z.string().trim().min(1, "Title is required").max(100, "Keep it under 100 characters"),
  notes: z.string().trim().max(500).optional().nullable(),
  startDate: z.coerce.date({ errorMap: () => ({ message: "Please pick a valid start date" }) }),
  endDate: z.coerce.date().optional().nullable(),
  reminderTime: z.string().regex(timeRegex, "Use a valid time (HH:mm)"),
  frequency: frequencyEnum.default("DAILY"),
  customDays: z.array(z.number().min(0).max(6)).optional(),
});

export const updateReminderSchema = createReminderSchema.partial();

export const completeReminderSchema = z.object({
  date: z.coerce.date({ errorMap: () => ({ message: "A date is required" }) }),
});

export const listRemindersQuerySchema = z.object({
  date: z.coerce.date().optional(),
  petId: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(["pending", "completed", "all"]).optional(),
  q: z.string().optional(),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
