import type { PrismaClient, ModificationDoc, Status, ModType } from "@prisma/client";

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
      status: Status;
      type: ModType;
      modificationNotes: string;
      partID: string;
      serialNo: string;
      planePlaneID: string;
    }): Promise<ModificationDoc> {
      return prisma.modificationDoc.create({
        data: {
          subject: data.subject,
          dateOfModification: data.dateOfModification,
          status: data.status,
          type: data.type,
          modificationNotes: data.modificationNotes,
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
        status?: Status;
        type?: ModType;
        modificationNotes?: string;
        partID?: string;
        serialNo?: string;
        planePlaneID?: string;
      },
    ): Promise<ModificationDoc> {
      return prisma.modificationDoc.update({
        where: { equipmentID: id },
        data: {
          ...(data.subject !== undefined && { subject: data.subject }),
          ...(data.dateOfModification !== undefined && {
            dateOfModification: data.dateOfModification,
          }),
          ...(data.status !== undefined && { status: data.status }),
          ...(data.type !== undefined && { type: data.type }),
          ...(data.modificationNotes !== undefined && {
            modificationNotes: data.modificationNotes,
          }),
          ...(data.partID !== undefined && { partID: data.partID }),
          ...(data.serialNo !== undefined && { serialNo: data.serialNo }),
          ...(data.planePlaneID !== undefined && {
            planePlaneID: data.planePlaneID,
          }),
        },
        include: { plane: true },
      });
    },

    async delete(id: string): Promise<ModificationDoc> {
      return prisma.modificationDoc.delete({ where: { equipmentID: id } });
    },
  };
}
