import { describe, it, expect, beforeEach } from "vitest";
import supertest from "supertest";
import express from "express";
import { prisma } from "../../setup.js";
import ownerRoutes from "../../../src/server/routes/owners.js";
import { errorHandler } from "../../../src/server/middleware/errorHandler.js";

function app() {
  const a = express();
  a.use(express.json());
  a.locals.prisma = prisma;
  a.use("/api/owners", ownerRoutes);
  a.use(errorHandler);
  return a;
}

const ownerData = {
  ownerName: "John Smith",
  address: "123 Main St",
  billingAddress: "123 Main St",
  telephoneNumber: "01234567890",
  emailAddress: "john@example.com",
  mobileNumber: "07123456789",
  accountNumber: "12345678",
};

describe("GET /api/owners", () => {
  it("returns all owners ordered by name", async () => {
    await prisma.owner.create({ data: { ...ownerData, ownerName: "Zoe" } });
    await prisma.owner.create({ data: { ...ownerData, ownerName: "Alice" } });
    const res = await supertest(app()).get("/api/owners");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].ownerName).toBe("Alice");
    expect(res.body[1].ownerName).toBe("Zoe");
  });

  it("returns empty array when no owners", async () => {
    const res = await supertest(app()).get("/api/owners");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/owners/:id", () => {
  it("returns an owner by id", async () => {
    const created = await prisma.owner.create({ data: ownerData });
    const res = await supertest(app()).get(`/api/owners/${created.ownerID}`);
    expect(res.status).toBe(200);
    expect(res.body.ownerName).toBe("John Smith");
  });

  it("returns 404 when not found", async () => {
    const res = await supertest(app()).get("/api/owners/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Owner not found" });
  });
});

describe("POST /api/owners", () => {
  it("creates an owner and returns 201", async () => {
    const res = await supertest(app()).post("/api/owners").send(ownerData);
    expect(res.status).toBe(201);
    expect(res.body.ownerName).toBe("John Smith");
    expect(res.body.ownerID).toBeDefined();
  });

  it("returns 400 on validation error", async () => {
    const res = await supertest(app()).post("/api/owners").send({ ownerName: "" });
    expect(res.status).toBe(400);
  });
});

describe("PUT /api/owners/:id", () => {
  it("updates an owner", async () => {
    const created = await prisma.owner.create({ data: ownerData });
    const res = await supertest(app()).put(`/api/owners/${created.ownerID}`).send({ ownerName: "Jane Smith" });
    expect(res.status).toBe(200);
    expect(res.body.ownerName).toBe("Jane Smith");
  });
});

describe("DELETE /api/owners/:id", () => {
  it("deletes an owner and returns 204", async () => {
    const created = await prisma.owner.create({ data: ownerData });
    const res = await supertest(app()).delete(`/api/owners/${created.ownerID}`);
    expect(res.status).toBe(204);
    const exists = await prisma.owner.findUnique({ where: { ownerID: created.ownerID } });
    expect(exists).toBeNull();
  });
});
