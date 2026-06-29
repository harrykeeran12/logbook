import type { PrismaClient, Plane } from "@prisma/client";

export function createPlaneRepo(prisma: PrismaClient) {
  return {
    async getAll(): Promise<Plane[]> {
      return prisma.plane.findMany({
        orderBy: { planeName: "asc" },
        include: { owner: true },
      });
    },

    async getById(id: string): Promise<Plane | null> {
      return prisma.plane.findUnique({
        where: { planeID: id },
        include: { owner: true },
      });
    },

    async create(data: {
      planeName: string;
      transponderCode?: string | null;
      transponderType?: string | null;
      ownerOwnerID: string;
      aircraftHours: string;
      engineHours: string;
      propellerHours: string;
      totalFlights: number;
    }): Promise<Plane> {
      return prisma.plane.create({
        data: {
          planeName: data.planeName,
          transponderCode: data.transponderCode ?? null,
          transponderType: data.transponderType ?? null,
          ownerOwnerID: data.ownerOwnerID,
          aircraftHours: data.aircraftHours,
          engineHours: data.engineHours,
          propellerHours: data.propellerHours,
          totalFlights: data.totalFlights,
        },
        include: { owner: true },
      });
    },

    async update(
      id: string,
      data: {
        planeName: string;
        transponderCode?: string | null;
        transponderType?: string | null;
        ownerOwnerID?: string;
        aircraftHours?: string;
        engineHours?: string;
        propellerHours?: string;
        totalFlights?: number;
      },
    ): Promise<Plane> {
      return prisma.plane.update({
        where: { planeID: id },
        data: {
          planeName: data.planeName,
          transponderCode: data.transponderCode ?? null,
          transponderType: data.transponderType ?? null,
          ...(data.ownerOwnerID !== undefined && { ownerOwnerID: data.ownerOwnerID }),
          ...(data.aircraftHours !== undefined && { aircraftHours: data.aircraftHours }),
          ...(data.engineHours !== undefined && { engineHours: data.engineHours }),
          ...(data.propellerHours !== undefined && { propellerHours: data.propellerHours }),
          ...(data.totalFlights !== undefined && { totalFlights: data.totalFlights }),
        },
        include: { owner: true },
      });
    },

    async delete(id: string): Promise<Plane> {
      return prisma.plane.delete({ where: { planeID: id } });
    },
  };
}
