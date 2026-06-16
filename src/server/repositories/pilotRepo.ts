import type { PrismaClient, Pilot } from "@prisma/client";

export function createPilotRepo(prisma: PrismaClient) {
  return {
    async getAll(): Promise<Pilot[]> {
      return prisma.pilot.findMany({ orderBy: { pilotName: "asc" } });
    },

    async getById(id: string): Promise<Pilot | null> {
      return prisma.pilot.findUnique({ where: { pilotID: id } });
    },

    async create(name: string): Promise<Pilot> {
      return prisma.pilot.create({ data: { pilotName: name } });
    },

    async update(id: string, name: string): Promise<Pilot> {
      return prisma.pilot.update({
        where: { pilotID: id },
        data: { pilotName: name },
      });
    },

    async delete(id: string): Promise<Pilot> {
      return prisma.pilot.delete({ where: { pilotID: id } });
    },
  };
}
