import { describe, it, expect, beforeEach } from "vitest";
import supertest from "supertest";
import express from "express";
import { prisma } from "../../setup.js";
import planeRoutes from "../../../src/server/routes/planes.js";
import { errorHandler } from "../../../src/server/middleware/errorHandler.js";

function app() {
  const a = express();
  a.use(express.json());
  a.locals.prisma = prisma;
  a.use("/api/planes", planeRoutes);
  a.use(errorHandler);
  return a;
}

async function createOwner() {
  return prisma.owner.create({
    data: {
      ownerName: "Test Owner",
      address: "123 Street",
      billingAddress: "123 Street",
      telephoneNumber: "01234567890",
      emailAddress: "owner@test.com",
      mobileNumber: "07123456789",
      accountNumber: "12345678",
    },
  });
}

const planePayload = (ownerID: string) => ({
  planeName: "G-ABCD",
  transponderCode: "A1B2C3",
  transponderType: "ADSB" as const,
  ownerOwnerID: ownerID,
  aircraftHours: "100:00",
  engineHours: "050:00",
  propellerHours: "025:00",
  totalFlights: 42,
});

describe("GET /api/planes", () => {
  it("returns all planes with owner included", async () => {
    const owner = await createOwner();
    await prisma.plane.create({
      data: { ...planePayload(owner.ownerID) },
    });
    const res = await supertest(app()).get("/api/planes");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].planeName).toBe("G-ABCD");
    expect(res.body[0].owner).toBeDefined();
    expect(res.body[0].owner.ownerName).toBe("Test Owner");
  });

  it("returns empty array when no planes", async () => {
    const res = await supertest(app()).get("/api/planes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/planes/:id", () => {
  it("returns a plane by id", async () => {
    const owner = await createOwner();
    const created = await prisma.plane.create({
      data: { ...planePayload(owner.ownerID) },
    });
    const res = await supertest(app()).get(`/api/planes/${created.planeID}`);
    expect(res.status).toBe(200);
    expect(res.body.planeName).toBe("G-ABCD");
  });

  it("returns 404 when not found", async () => {
    const res = await supertest(app()).get("/api/planes/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Plane not found" });
  });
});

describe("POST /api/planes", () => {
  it("creates a plane and returns 201", async () => {
    const owner = await createOwner();
    const res = await supertest(app()).post("/api/planes").send(planePayload(owner.ownerID));
    expect(res.status).toBe(201);
    expect(res.body.planeName).toBe("G-ABCD");
    expect(res.body.planeID).toBeDefined();
  });

  it("returns 400 on validation error", async () => {
    const res = await supertest(app()).post("/api/planes").send({ planeName: "" });
    expect(res.status).toBe(400);
  });
});

describe("PUT /api/planes/:id", () => {
  it("updates a plane", async () => {
    const owner = await createOwner();
    const created = await prisma.plane.create({
      data: { ...planePayload(owner.ownerID) },
    });
    const res = await supertest(app()).put(`/api/planes/${created.planeID}`).send({
      ...planePayload(owner.ownerID),
      planeName: "G-EFGH",
    });
    expect(res.status).toBe(200);
    expect(res.body.planeName).toBe("G-EFGH");
  });
});

describe("DELETE /api/planes/:id", () => {
  it("deletes a plane and returns 204", async () => {
    const owner = await createOwner();
    const created = await prisma.plane.create({
      data: { ...planePayload(owner.ownerID) },
    });
    const res = await supertest(app()).delete(`/api/planes/${created.planeID}`);
    expect(res.status).toBe(204);
    const exists = await prisma.plane.findUnique({ where: { planeID: created.planeID } });
    expect(exists).toBeNull();
  });
});
