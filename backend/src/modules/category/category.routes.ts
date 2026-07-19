import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import { prisma } from "../../lib/prisma";

export const categoryRouter = Router();

// Same reference-data pattern as pets — seeded, read-only, fetched live.
categoryRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    res.json({ data: categories });
  })
);
