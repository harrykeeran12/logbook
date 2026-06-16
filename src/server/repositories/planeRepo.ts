import type { PrismaClient, Plane } from "@prisma/client";

export function createPlaneRepo(prisma: PrismaClient) {
  return {
    async getAll(): Promise<Plane[]> {
      return prisma.plane.findMany({ orderBy: { planeName: "asc" } });
    },

    async getById(id: string): Promise<Plane | null> {
      return prisma.plane.findUnique({ where: { planeID: id } });
    },

    async create(
      name: string,
      transponderCode?: string,
      transponderType?: string,
    ): Promise<Plane> {
      return prisma.plane.create({
        data: {
          planeName: name,
          transponderCode: transponderCode || null,
          transponderType: transponderType || null,
        },
      });
    },

    async update(
      id: string,
      name: string,
      transponderCode?: string,
      transponderType?: string,
    ): Promise<Plane> {
      return prisma.plane.update({
        where: { planeID: id },
        data: {
          planeName: name,
          transponderCode: transponderCode || null,
          transponderType: transponderType || null,
        },
      });
    },

    async delete(id: string): Promise<Plane> {
      return prisma.plane.delete({ where: { planeID: id } });
    },
  };
}
