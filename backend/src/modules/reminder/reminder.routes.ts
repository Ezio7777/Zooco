import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import { validateBody, validateQuery } from "../../middleware/validate";
import {
  createReminderSchema,
  updateReminderSchema,
  listRemindersQuerySchema,
  completeReminderSchema,
} from "./reminder.schema";
import * as controller from "./reminder.controller";

export const reminderRouter = Router();

reminderRouter.get("/", validateQuery(listRemindersQuerySchema), asyncHandler(controller.list));
reminderRouter.get("/:id", asyncHandler(controller.getOne));
reminderRouter.post("/", validateBody(createReminderSchema), asyncHandler(controller.create));
reminderRouter.put("/:id", validateBody(updateReminderSchema), asyncHandler(controller.update));
reminderRouter.delete("/:id", asyncHandler(controller.remove));
reminderRouter.patch("/:id/complete", validateBody(completeReminderSchema), asyncHandler(controller.complete));
reminderRouter.patch("/:id/uncomplete", validateBody(completeReminderSchema), asyncHandler(controller.uncomplete));
