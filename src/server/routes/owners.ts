import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createOwnerRepo } from "../repositories/ownerRepo.js";
import { ownerSchema, ownerUpdateSchema } from "../services/validation.js";

const router = Router();

function repo(req: Request) {
  return createOwnerRepo(req.app.locals.prisma);
}

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const owners = await repo(_req).getAll();
    res.json(owners);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const owner = await repo(req).getById(req.params.id as string);
    if (!owner) {
      res.status(404).json({ error: "Owner not found" });
      return;
    }
    res.json(owner);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = ownerSchema.parse(req.body);
    const owner = await repo(req).create(data);
    res.status(201).json(owner);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = ownerUpdateSchema.parse(req.body);
    const owner = await repo(req).update(req.params.id as string, data);
    res.json(owner);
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
