import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import { prisma } from "../../lib/prisma";

export const petRouter = Router();

// Pets are seeded reference data (see prisma/seed.ts). No create/update/delete
// routes are exposed here by design — out of scope for this assignment.
// Add more pets by editing the seed script and re-running `npm run prisma:seed`;
// the frontend needs zero changes since it always fetches this list live.
petRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const pets = await prisma.pet.findMany({ orderBy: { name: "asc" } });
    res.json({ data: pets });
  })
);
