import { describe, it, expect, beforeEach } from "vitest";
import supertest from "supertest";
import express from "express";
import { prisma } from "../../setup.js";
import modificationRoutes from "../../../src/server/routes/modifications.js";
import { errorHandler } from "../../../src/server/middleware/errorHandler.js";

function app() {
  const a = express();
  a.use(express.json());
  a.locals.prisma = prisma;
  a.use("/api/modifications", modificationRoutes);
  a.use(errorHandler);
  return a;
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

async function createPlane() {
  const owner = await createOwner();
  return prisma.plane.create({
    data: {
      planeName: "G-ABCD",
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

const modPayload = (planeID: string) => ({
  subject: "Wing inspection",
  dateOfModification: "2025-06-01T10:00:00.000Z",
  status: "Complied" as const,
  type: "Modification" as const,
  modificationNotes: "All good",
  partID: "WING-001",
  serialNo: "SN1234567",
  planePlaneID: planeID,
});

describe("GET /api/modifications", () => {
  it("returns all modifications", async () => {
    const plane = await createPlane();
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (UUID(), ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "Wing inspection",
      new Date("2025-06-01T10:00:00Z"),
      plane.planeID,
      "All good",
      "WING-001",
      "SN1234567",
    );
    const res = await supertest(app()).get("/api/modifications");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].subject).toBe("Wing inspection");
  });

  it("filters by planeId query param", async () => {
    const plane1 = await createPlane();
    const owner = await createOwner();
    const plane2 = await prisma.plane.create({
      data: {
        planeName: "G-EFGH",
        transponderCode: "D4E5F6",
        transponderType: "ADSB",
        ownerOwnerID: owner.ownerID,
        aircraftHours: "200:00",
        engineHours: "100:00",
        propellerHours: "050:00",
        totalFlights: 20,
      },
    });
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (UUID(), ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "Plane 1 mod", new Date("2025-06-01T10:00:00Z"), plane1.planeID, "notes", "PART-01", "SN001",
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (UUID(), ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "Plane 2 mod", new Date("2025-06-01T11:00:00Z"), plane2.planeID, "notes", "PART-02", "SN002",
    );
    const res = await supertest(app()).get(`/api/modifications?planeId=${plane1.planeID}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].subject).toBe("Plane 1 mod");
  });

  it("returns empty array when no modifications", async () => {
    const res = await supertest(app()).get("/api/modifications");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/modifications/:id", () => {
  it("returns a modification by id", async () => {
    const plane = await createPlane();
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (?, ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
      "Wing inspection",
      new Date("2025-06-01T10:00:00Z"),
      plane.planeID,
      "Notes",
      "WING-001",
      "SN1234567",
    );
    const res = await supertest(app()).get("/api/modifications/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
    expect(res.status).toBe(200);
    expect(res.body.subject).toBe("Wing inspection");
  });

  it("returns 404 when not found", async () => {
    const res = await supertest(app()).get("/api/modifications/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Modification not found" });
  });
});

describe("POST /api/modifications", () => {
  it("creates a modification and returns 201", async () => {
    const plane = await createPlane();
    const res = await supertest(app()).post("/api/modifications").send(modPayload(plane.planeID));
    expect(res.status).toBe(201);
    expect(res.body.equipmentID).toBeDefined();
  });

  it("returns 400 on validation error", async () => {
    const res = await supertest(app()).post("/api/modifications").send({ subject: "" });
    expect(res.status).toBe(400);
  });
});

describe("PUT /api/modifications/:id", () => {
  it("updates a modification", async () => {
    const plane = await createPlane();
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (?, ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
      "Wing inspection",
      new Date("2025-06-01T10:00:00Z"),
      plane.planeID,
      "Notes",
      "WING-001",
      "SN1234567",
    );
    const res = await supertest(app()).put("/api/modifications/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee").send({ subject: "Updated" });
    expect(res.status).toBe(200);
    expect(res.body.subject).toBe("Updated");
  });
});

describe("DELETE /api/modifications/:id", () => {
  it("deletes a modification and returns 204", async () => {
    const plane = await createPlane();
    await prisma.$executeRawUnsafe(
      `INSERT INTO ModificationDoc (equipmentID, subject, dateOfModification, status, type, planePlaneID, modificationNotes, partID, serialNo)
       VALUES (?, ?, ?, 'Complied', 'Modification', ?, ?, ?, ?)`,
      "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
      "Wing inspection",
      new Date("2025-06-01T10:00:00Z"),
      plane.planeID,
      "Notes",
      "WING-001",
      "SN1234567",
    );
    const res = await supertest(app()).delete("/api/modifications/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
    expect(res.status).toBe(204);
  });
});
