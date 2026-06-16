import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createPilotRepo } from "../repositories/pilotRepo.js";
import { pilotSchema } from "../services/validation.js";

const router = Router();

function repo(req: Request) {
  return createPilotRepo(req.app.locals.prisma);
}

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pilots = await repo(_req).getAll();
    res.json(pilots);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pilot = await repo(req).getById(req.params.id as string);
    if (!pilot) {
      res.status(404).json({ error: "Pilot not found" });
      return;
    }
    res.json(pilot);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = pilotSchema.parse(req.body);
    const pilot = await repo(req).create(data.pilotName);
    res.status(201).json(pilot);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = pilotSchema.parse(req.body);
    const pilot = await repo(req).update(
      req.params.id as string,
      data.pilotName,
    );
    res.json(pilot);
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
