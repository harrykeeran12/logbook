import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { createModificationRepo } from "../repositories/modificationRepo.js";
import {
  modificationSchema,
  modificationUpdateSchema,
} from "../services/validation.js";

const router = Router();

function repo(req: Request) {
  return createModificationRepo(req.app.locals.prisma);
}

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const planeId = req.query.planeId as string | undefined;
    const modifications = await repo(req).getAll(planeId);
    res.json(modifications);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const modification = await repo(req).getById(req.params.id as string);
    if (!modification) {
      res.status(404).json({ error: "Modification not found" });
      return;
    }
    res.json(modification);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = modificationSchema.parse(req.body);
    const modification = await repo(req).create({
      subject: data.subject,
      dateOfModification: new Date(data.dateOfModification),
      status: data.status,
      type: data.type,
      modificationNotes: data.modificationNotes ?? "",
      partID: data.partID,
      serialNo: data.serialNo,
      planePlaneID: data.planePlaneID,
    });
    res.status(201).json(modification);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = modificationUpdateSchema.parse(req.body);
    const modification = await repo(req).update(req.params.id as string, {
      ...(data.subject !== undefined && { subject: data.subject }),
      ...(data.dateOfModification !== undefined && {
        dateOfModification: new Date(data.dateOfModification),
      }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.modificationNotes !== undefined && {
        modificationNotes: data.modificationNotes ?? "",
      }),
      ...(data.partID !== undefined && { partID: data.partID }),
      ...(data.serialNo !== undefined && { serialNo: data.serialNo }),
      ...(data.planePlaneID !== undefined && {
        planePlaneID: data.planePlaneID,
      }),
    });
    res.json(modification);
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
