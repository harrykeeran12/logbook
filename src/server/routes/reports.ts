import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createLogRepo } from "../repositories/logRepo.js";

const router = Router();

function repo(req: Request) {
  return createLogRepo(req.app.locals.prisma);
}

router.get(
  "/pilots",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const report = await repo(_req).getPilotReport();
      res.json(report);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/planes",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const report = await repo(_req).getPlaneReport();
      res.json(report);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/pilots/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hours = await repo(req).getPilotTotalHours(req.params.id as string);
      const logs = await repo(req).getByPilot(req.params.id as string);
      res.json({ totalHours: hours, flightCount: logs.length });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/planes/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hours = await repo(req).getPlaneTotalHours(req.params.id as string);
      const logs = await repo(req).getByPlane(req.params.id as string);
      res.json({ totalHours: hours, flightCount: logs.length });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
