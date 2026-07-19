import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import { computeStreak } from "../../lib/streak";
import { ApiError } from "../../lib/ApiError";

export const streakRouter = Router();

streakRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    let dateParam = new Date();
    if (req.query.date) {
      const parsed = new Date(String(req.query.date));
      if (Number.isNaN(parsed.getTime())) {
        throw ApiError.badRequest("Invalid `date` query parameter");
      }
      dateParam = parsed;
    }
    const streak = await computeStreak(dateParam);
    res.json({ data: streak });
  })
);
