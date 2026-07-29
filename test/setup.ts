import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { beforeAll, afterAll, beforeEach } from "vitest";

const databaseUrl = process.env.TEST_DATABASE_URL || "mysql://root:@localhost:3306/planetracker_test";
const adapter = new PrismaMariaDb(`${databaseUrl}?connectionLimit=1`);
const prisma = new PrismaClient({ adapter });

export { prisma };

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  const tables = [
    "ModificationDoc",
    "FlightLog",
    "Plane",
    "Owner",
    "Pilot",
    "FlyingSchool",
  ];
  for (const table of tables) {
    await prisma.$executeRawUnsafe(`DELETE FROM \`${table}\``);
  }
});
