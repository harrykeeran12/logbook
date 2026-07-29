import { describe, it, expect, beforeEach } from "vitest";
import supertest from "supertest";
import express from "express";
import { prisma } from "../../setup.js";
import logRoutes from "../../../src/server/routes/logs.js";
import { errorHandler } from "../../../src/server/middleware/errorHandler.js";

function app() {
  const a = express();
  a.use(express.json());
  a.locals.prisma = prisma;
  a.use("/api/logs", logRoutes);
  a.use(errorHandler);
  return a;
}

async function createPilot(name = "Test Pilot") {
  return prisma.pilot.create({ data: { pilotName: name } });
}

async function createOwner() {
  return prisma.owner.create({
    data: {
      ownerName: "Owner",
      address: "Addr",
      billingAddress: "Billing",
      telephoneNumber: "01234567890",
      emailAddress: "e@e.com",
      mobileNumber: "07123456789",
      accountNumber: "12345678",
    },
  });
}

async function createPlane(name = "G-ABCD") {
  const owner = await createOwner();
  return prisma.plane.create({
    data: {
      planeName: name,
      transponderCode: "A1B2C3",
      transponderType: "ADSB",
      ownerOwnerID: owner.ownerID,
      aircraftHours: "100:00",
      engineHours: "050:00",
      propellerHours: "025:00",
      totalFlights: 10,
    },
  });
}

const logPayload = (pilotID: string, planeID: string) => ({
  pilotID,
  planeID,
  startDatetime: "2025-01-01T10:00:00.000Z",
  endDatetime: "2025-01-01T12:00:00.000Z",
  notes: "Test flight",
  category: "INSTRUCTED",
});

describe("GET /api/logs", () => {
  it("returns all logs with relations", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    await prisma.flightLog.create({
      data: {
        pilotID: pilot.pilotID,
        planeID: plane.planeID,
        startDatetime: new Date("2025-01-01T10:00:00Z"),
        endDatetime: new Date("2025-01-01T12:00:00Z"),
        notes: "Test flight",
        category: "INSTRUCTED",
      },
    });
    const res = await supertest(app()).get("/api/logs");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].pilot).toBeDefined();
    expect(res.body[0].plane).toBeDefined();
  });

  it("returns empty array when no logs", async () => {
    const res = await supertest(app()).get("/api/logs");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/logs/:id", () => {
  it("returns a log by id", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    const created = await prisma.flightLog.create({
      data: {
        pilotID: pilot.pilotID,
        planeID: plane.planeID,
        startDatetime: new Date("2025-01-01T10:00:00Z"),
        endDatetime: new Date("2025-01-01T12:00:00Z"),
      },
    });
    const res = await supertest(app()).get(`/api/logs/${created.logID}`);
    expect(res.status).toBe(200);
    expect(res.body.logID).toBe(created.logID);
  });

  it("returns 404 when not found", async () => {
    const res = await supertest(app()).get("/api/logs/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Log not found" });
  });
});

describe("POST /api/logs", () => {
  it("creates a log and returns 201", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    const res = await supertest(app()).post("/api/logs").send(logPayload(pilot.pilotID, plane.planeID));
    expect(res.status).toBe(201);
    expect(res.body.logID).toBeDefined();
  });

  it("returns 400 on invalid UUID", async () => {
    const res = await supertest(app()).post("/api/logs").send({ pilotID: "not-a-uuid" });
    expect(res.status).toBe(400);
  });

  it("returns 400 when end time is before start time", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    const res = await supertest(app()).post("/api/logs").send({
      ...logPayload(pilot.pilotID, plane.planeID),
      startDatetime: "2025-01-01T14:00:00.000Z",
      endDatetime: "2025-01-01T12:00:00.000Z",
    });
    expect(res.status).toBe(400);
  });
});

describe("PUT /api/logs/:id", () => {
  it("updates a log", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    const created = await prisma.flightLog.create({
      data: {
        pilotID: pilot.pilotID,
        planeID: plane.planeID,
        startDatetime: new Date("2025-01-01T10:00:00Z"),
        endDatetime: new Date("2025-01-01T12:00:00Z"),
      },
    });
    const res = await supertest(app()).put(`/api/logs/${created.logID}`).send({ notes: "Updated notes" });
    expect(res.status).toBe(200);
    expect(res.body.notes).toBe("Updated notes");
  });
});

describe("DELETE /api/logs/:id", () => {
  it("deletes a log and returns 204", async () => {
    const pilot = await createPilot();
    const plane = await createPlane();
    const created = await prisma.flightLog.create({
      data: {
        pilotID: pilot.pilotID,
        planeID: plane.planeID,
        startDatetime: new Date("2025-01-01T10:00:00Z"),
        endDatetime: new Date("2025-01-01T12:00:00Z"),
      },
    });
    const res = await supertest(app()).delete(`/api/logs/${created.logID}`);
    expect(res.status).toBe(204);
    const exists = await prisma.flightLog.findUnique({ where: { logID: created.logID } });
    expect(exists).toBeNull();
  });
});
