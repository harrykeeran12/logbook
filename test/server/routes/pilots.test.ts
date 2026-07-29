import { describe, it, expect, beforeEach } from "vitest";
import supertest from "supertest";
import express from "express";
import { prisma } from "../../setup.js";
import pilotRoutes from "../../../src/server/routes/pilots.js";
import { errorHandler } from "../../../src/server/middleware/errorHandler.js";

function app() {
  const a = express();
  a.use(express.json());
  a.locals.prisma = prisma;
  a.use("/api/pilots", pilotRoutes);
  a.use(errorHandler);
  return a;
}

describe("GET /api/pilots", () => {
  it("returns all pilots ordered by name", async () => {
    await prisma.pilot.create({ data: { pilotName: "Zoe" } });
    await prisma.pilot.create({ data: { pilotName: "Alice" } });
    const res = await supertest(app()).get("/api/pilots");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].pilotName).toBe("Alice");
    expect(res.body[1].pilotName).toBe("Zoe");
  });

  it("returns empty array when no pilots", async () => {
    const res = await supertest(app()).get("/api/pilots");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/pilots/:id", () => {
  it("returns a pilot by id", async () => {
    const created = await prisma.pilot.create({ data: { pilotName: "Alice" } });
    const res = await supertest(app()).get(`/api/pilots/${created.pilotID}`);
    expect(res.status).toBe(200);
    expect(res.body.pilotName).toBe("Alice");
  });

  it("returns 404 when not found", async () => {
    const res = await supertest(app()).get("/api/pilots/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Pilot not found" });
  });
});

describe("POST /api/pilots", () => {
  it("creates a pilot and returns 201", async () => {
    const res = await supertest(app()).post("/api/pilots").send({ pilotName: "Bob" });
    expect(res.status).toBe(201);
    expect(res.body.pilotName).toBe("Bob");
    expect(res.body.pilotID).toBeDefined();
  });

  it("returns 400 on empty name", async () => {
    const res = await supertest(app()).post("/api/pilots").send({ pilotName: "" });
    expect(res.status).toBe(400);
  });

  it("returns 409 on duplicate name", async () => {
    await prisma.pilot.create({ data: { pilotName: "Bob" } });
    const res = await supertest(app()).post("/api/pilots").send({ pilotName: "Bob" });
    expect(res.status).toBe(409);
  });
});

describe("PUT /api/pilots/:id", () => {
  it("updates a pilot name", async () => {
    const created = await prisma.pilot.create({ data: { pilotName: "Alice" } });
    const res = await supertest(app()).put(`/api/pilots/${created.pilotID}`).send({ pilotName: "Alice Updated" });
    expect(res.status).toBe(200);
    expect(res.body.pilotName).toBe("Alice Updated");
  });

  it("returns 400 on empty name", async () => {
    const created = await prisma.pilot.create({ data: { pilotName: "Alice" } });
    const res = await supertest(app()).put(`/api/pilots/${created.pilotID}`).send({ pilotName: "" });
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/pilots/:id", () => {
  it("deletes a pilot and returns 204", async () => {
    const created = await prisma.pilot.create({ data: { pilotName: "Alice" } });
    const res = await supertest(app()).delete(`/api/pilots/${created.pilotID}`);
    expect(res.status).toBe(204);
    const exists = await prisma.pilot.findUnique({ where: { pilotID: created.pilotID } });
    expect(exists).toBeNull();
  });
});
