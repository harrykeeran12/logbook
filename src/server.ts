import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { auditLogger } from "./server/middleware/audit.js";
import { errorHandler } from "./server/middleware/errorHandler.js";
import pilotRoutes from "./server/routes/pilots.js";
import planeRoutes from "./server/routes/planes.js";
import logRoutes from "./server/routes/logs.js";
import reportRoutes from "./server/routes/reports.js";
import ownerRoutes from "./server/routes/owners.js";
import modificationRoutes from "./server/routes/modifications.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = parseInt(process.env.SERVER_PORT || "8080", 10);

app.use(cors());
app.use(express.json());
app.use(auditLogger);

const databaseUrl =
  process.env.DATABASE_URL ?? "mysql://root:@localhost:3306/planetracker";
const adapter = new PrismaMariaDb(databaseUrl);
const prisma = new PrismaClient({ adapter });

app.locals.prisma = prisma;

app.use("/api/pilots", pilotRoutes);
app.use("/api/planes", planeRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/owners", ownerRoutes);
app.use("/api/modifications", modificationRoutes);

const clientDist = path.resolve(__dirname, "../dist/client");
app.use(express.static(clientDist));
app.get("/{*path}", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.use(errorHandler);

async function main() {
  try {
    await prisma.$connect();
    console.log(`Server listening on http://localhost:${PORT}`);
    app.listen(PORT);
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

main();
