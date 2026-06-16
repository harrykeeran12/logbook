import type { PrismaClient, FlightLog } from "@prisma/client";
import type { Pilot, Plane } from "@prisma/client";

type LogWithRelations = FlightLog & {
  pilot: Pilot | null;
  plane: Plane | null;
};

export function createLogRepo(prisma: PrismaClient) {
  return {
    async getAll(): Promise<LogWithRelations[]> {
      return prisma.flightLog.findMany({
        include: { pilot: true, plane: true },
        orderBy: { startDatetime: "desc" },
      });
    },

    async getById(id: string): Promise<LogWithRelations | null> {
      return prisma.flightLog.findUnique({
        where: { logID: id },
        include: { pilot: true, plane: true },
      });
    },

    async getByPilot(pilotID: string): Promise<LogWithRelations[]> {
      return prisma.flightLog.findMany({
        where: { pilotID },
        include: { pilot: true, plane: true },
        orderBy: { startDatetime: "desc" },
      });
    },

    async getByPlane(planeID: string): Promise<LogWithRelations[]> {
      return prisma.flightLog.findMany({
        where: { planeID },
        include: { pilot: true, plane: true },
        orderBy: { startDatetime: "desc" },
      });
    },

    async create(data: {
      pilotID: string;
      planeID: string;
      startDatetime: Date;
      endDatetime: Date;
    }): Promise<LogWithRelations> {
      return prisma.flightLog.create({
        data: {
          pilotID: data.pilotID,
          planeID: data.planeID,
          startDatetime: data.startDatetime,
          endDatetime: data.endDatetime,
        },
        include: { pilot: true, plane: true },
      });
    },

    async update(
      id: string,
      data: {
        pilotID?: string;
        planeID?: string;
        startDatetime?: Date;
        endDatetime?: Date;
      },
    ): Promise<LogWithRelations> {
      return prisma.flightLog.update({
        where: { logID: id },
        data,
        include: { pilot: true, plane: true },
      });
    },

    async delete(id: string): Promise<FlightLog> {
      return prisma.flightLog.delete({ where: { logID: id } });
    },

    async getPilotTotalHours(pilotID: string): Promise<number> {
      const logs = await prisma.flightLog.findMany({
        where: { pilotID },
        select: { startDatetime: true, endDatetime: true },
      });
      return logs.reduce((sum: number, l) => {
        return (
          sum + (l.endDatetime.getTime() - l.startDatetime.getTime()) / 3600000
        );
      }, 0);
    },

    async getPlaneTotalHours(planeID: string): Promise<number> {
      const logs = await prisma.flightLog.findMany({
        where: { planeID },
        select: { startDatetime: true, endDatetime: true },
      });
      return logs.reduce((sum: number, l) => {
        return (
          sum + (l.endDatetime.getTime() - l.startDatetime.getTime()) / 3600000
        );
      }, 0);
    },

    async getPilotReport(): Promise<
      { id: string; name: string; totalHours: number; flightCount: number }[]
    > {
      const pilots = await prisma.pilot.findMany({
        include: {
          flightLogs: { select: { startDatetime: true, endDatetime: true } },
        },
        orderBy: { pilotName: "asc" },
      });
      return pilots.map(
        (p: {
          pilotID: string;
          pilotName: string;
          flightLogs: { startDatetime: Date; endDatetime: Date }[];
        }) => ({
          id: p.pilotID,
          name: p.pilotName,
          totalHours: p.flightLogs.reduce(
            (sum: number, l) =>
              sum +
              (l.endDatetime.getTime() - l.startDatetime.getTime()) / 3600000,
            0,
          ),
          flightCount: p.flightLogs.length,
        }),
      );
    },

    async getPlaneReport(): Promise<
      { id: string; name: string; totalHours: number; flightCount: number }[]
    > {
      const planes = await prisma.plane.findMany({
        include: {
          flightLogs: { select: { startDatetime: true, endDatetime: true } },
        },
        orderBy: { planeName: "asc" },
      });
      return planes.map(
        (p: {
          planeID: string;
          planeName: string;
          flightLogs: { startDatetime: Date; endDatetime: Date }[];
        }) => ({
          id: p.planeID,
          name: p.planeName,
          totalHours: p.flightLogs.reduce(
            (sum: number, l) =>
              sum +
              (l.endDatetime.getTime() - l.startDatetime.getTime()) / 3600000,
            0,
          ),
          flightCount: p.flightLogs.length,
        }),
      );
    },
  };
}
