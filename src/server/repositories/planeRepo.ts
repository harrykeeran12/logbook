import type { PrismaClient, Plane } from "@prisma/client";
import type { TransponderType } from "../../shared/types.js";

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
      transponderType: TransponderType;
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
          transponderType: data.transponderType,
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
        transponderType?: TransponderType;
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
          ...(data.transponderType !== undefined && { transponderType: data.transponderType }),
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
