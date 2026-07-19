import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const reminderFormSchema = z.object({
  petId: z.string().min(1, "Pick a pet for this reminder"),
  categoryId: z.string().min(1, "Pick a category"),
  title: z
    .string()
    .trim()
    .min(1, "Give your reminder a title")
    .max(100, "Keep the title under 100 characters"),
  notes: z.string().trim().max(500, "Notes are limited to 500 characters").optional(),
  startDate: z.string().min(1, "Choose a start date"),
  endDate: z.string().optional(),
  reminderTime: z.string().regex(timeRegex, "Pick a valid time"),
  frequency: z.enum(["DAILY", "WEEKLY", "CUSTOM_DAYS"]),
  customDays: z.array(z.number().min(0).max(6)).optional(),
});

export type ReminderFormSchema = z.infer<typeof reminderFormSchema>;
