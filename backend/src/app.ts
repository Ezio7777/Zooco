import express from "express";
import cors from "cors";
import { reminderRouter } from "./modules/reminder/reminder.routes";
import { petRouter } from "./modules/pet/pet.routes";
import { categoryRouter } from "./modules/category/category.routes";
import { streakRouter } from "./modules/streak/streak.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/reminders", reminderRouter);
  app.use("/api/pets", petRouter);
  app.use("/api/categories", categoryRouter);
  app.use("/api/streak", streakRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
