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
      modificationNotes: data.modificationNotes ?? undefined,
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
    const updateData: Record<string, unknown> = {};
    if (data.subject !== undefined) updateData.subject = data.subject;
    if (data.dateOfModification !== undefined)
      updateData.dateOfModification = new Date(data.dateOfModification);
    if (data.status !== undefined) updateData.status = data.status;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.modificationNotes !== undefined)
      updateData.modificationNotes = data.modificationNotes;
    if (data.partID !== undefined) updateData.partID = data.partID;
    if (data.serialNo !== undefined) updateData.serialNo = data.serialNo;
    if (data.planePlaneID !== undefined)
      updateData.planePlaneID = data.planePlaneID;

    const modification = await repo(req).update(
      req.params.id as string,
      updateData,
    );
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
