import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createLogRepo } from "../repositories/logRepo.js";
import { logSchema, logUpdateSchema } from "../services/validation.js";

const router = Router();

function repo(req: Request) {
  return createLogRepo(req.app.locals.prisma);
}

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const logs = await repo(_req).getAll();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const log = await repo(req).getById(req.params.id as string);
    if (!log) {
      res.status(404).json({ error: "Log not found" });
      return;
    }
    res.json(log);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = logSchema.parse(req.body);
    const log = await repo(req).create({
      pilotID: data.pilotID,
      planeID: data.planeID,
      startDatetime: new Date(data.startDatetime),
      endDatetime: new Date(data.endDatetime),
      notes: data.notes ?? undefined,
      category: data.category ?? undefined,
    });
    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = logUpdateSchema.parse(req.body);
    const updateData: Record<string, unknown> = {};
    if (data.pilotID) updateData.pilotID = data.pilotID;
    if (data.planeID) updateData.planeID = data.planeID;
    if (data.startDatetime)
      updateData.startDatetime = new Date(data.startDatetime);
    if (data.endDatetime) updateData.endDatetime = new Date(data.endDatetime);
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.category !== undefined) updateData.category = data.category;
    const log = await repo(req).update(req.params.id as string, updateData);
    res.json(log);
  } catch (err) {
    next(err);
  }
});

router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await repo(req).delete(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

export default router;
