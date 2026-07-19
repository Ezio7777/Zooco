import { Request, Response } from "express";
import * as reminderService from "./reminder.service";

export async function list(req: Request, res: Response) {
  const q = (req as Request & { validatedQuery?: Record<string, unknown> }).validatedQuery ?? {};
  const reminders = await reminderService.listReminders(q as never);
  res.json({ data: reminders });
}

export async function getOne(req: Request, res: Response) {
  const reminder = await reminderService.getReminderById(req.params.id);
  res.json({ data: reminder });
}

export async function create(req: Request, res: Response) {
  const reminder = await reminderService.createReminder(req.body);
  res.status(201).json({ data: reminder });
}

export async function update(req: Request, res: Response) {
  const reminder = await reminderService.updateReminder(req.params.id, req.body);
  res.json({ data: reminder });
}

export async function remove(req: Request, res: Response) {
  await reminderService.deleteReminder(req.params.id);
  res.status(204).send();
}

export async function complete(req: Request, res: Response) {
  const { date } = req.body as { date: Date };
  const history = await reminderService.setCompletion(req.params.id, date, true);
  res.json({ data: history });
}

export async function uncomplete(req: Request, res: Response) {
  const { date } = req.body as { date: Date };
  const history = await reminderService.setCompletion(req.params.id, date, false);
  res.json({ data: history });
}
