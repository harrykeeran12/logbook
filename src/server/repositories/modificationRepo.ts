import type { PrismaClient, ModificationDoc } from "@prisma/client";

export function createModificationRepo(prisma: PrismaClient) {
  return {
    async getAll(planeId?: string): Promise<ModificationDoc[]> {
      const where = planeId ? { planePlaneID: planeId } : {};
      return prisma.modificationDoc.findMany({
        where,
        orderBy: { dateOfModification: "desc" },
        include: { plane: true },
      });
    },

    async getById(id: string): Promise<ModificationDoc | null> {
      return prisma.modificationDoc.findUnique({
        where: { equipmentID: id },
        include: { plane: true },
      });
    },

    async create(data: {
      subject: string;
      dateOfModification: Date;
      status: string;
      type: string;
      modificationNotes?: string | null;
      partID: string;
      serialNo: string;
      planePlaneID: string;
    }): Promise<ModificationDoc> {
      return prisma.modificationDoc.create({
        data: {
          subject: data.subject,
          dateOfModification: data.dateOfModification,
          status: data.status as any,
          type: data.type as any,
          modificationNotes: data.modificationNotes ?? null,
          partID: data.partID,
          serialNo: data.serialNo,
          planePlaneID: data.planePlaneID,
        },
        include: { plane: true },
      });
    },

    async update(
      id: string,
      data: {
        subject?: string;
        dateOfModification?: Date;
        status?: string;
        type?: string;
        modificationNotes?: string | null;
        partID?: string;
        serialNo?: string;
        planePlaneID?: string;
      },
    ): Promise<ModificationDoc> {
      const updateData: Record<string, unknown> = {};
      if (data.subject !== undefined) updateData.subject = data.subject;
      if (data.dateOfModification !== undefined)
        updateData.dateOfModification = data.dateOfModification;
      if (data.status !== undefined) updateData.status = data.status;
      if (data.type !== undefined) updateData.type = data.type;
      if (data.modificationNotes !== undefined)
        updateData.modificationNotes = data.modificationNotes;
      if (data.partID !== undefined) updateData.partID = data.partID;
      if (data.serialNo !== undefined) updateData.serialNo = data.serialNo;
      if (data.planePlaneID !== undefined)
        updateData.planePlaneID = data.planePlaneID;

      return prisma.modificationDoc.update({
        where: { equipmentID: id },
        data: updateData,
        include: { plane: true },
      });
    },

    async delete(id: string): Promise<ModificationDoc> {
      return prisma.modificationDoc.delete({ where: { equipmentID: id } });
    },
  };
}
