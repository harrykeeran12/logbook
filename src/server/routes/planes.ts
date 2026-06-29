import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createPlaneRepo } from "../repositories/planeRepo.js";
import { planeSchema, planeUpdateSchema } from "../services/validation.js";

const router = Router();

function repo(req: Request) {
  return createPlaneRepo(req.app.locals.prisma);
}

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const planes = await repo(_req).getAll();
    res.json(planes);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plane = await repo(req).getById(req.params.id as string);
    if (!plane) {
      res.status(404).json({ error: "Plane not found" });
      return;
    }
    res.json(plane);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = planeSchema.parse(req.body);
    const plane = await repo(req).create({
      planeName: data.planeName,
      transponderCode: data.transponderCode ?? undefined,
      transponderType: data.transponderType,
      ownerOwnerID: data.ownerOwnerID,
      aircraftHours: data.aircraftHours,
      engineHours: data.engineHours,
      propellerHours: data.propellerHours,
      totalFlights: data.totalFlights,
    });
    res.status(201).json(plane);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = planeUpdateSchema.parse(req.body);
    const plane = await repo(req).update(req.params.id as string, {
      planeName: data.planeName,
      transponderCode: data.transponderCode ?? undefined,
      transponderType: data.transponderType,
      ownerOwnerID: data.ownerOwnerID,
      aircraftHours: data.aircraftHours,
      engineHours: data.engineHours,
      propellerHours: data.propellerHours,
      totalFlights: data.totalFlights,
    });
    res.json(plane);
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
