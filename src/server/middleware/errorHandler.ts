import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(err.stack || err.message);

  if (err.name === "ZodError") {
    const issues: { message: string; path: (string | number)[] }[] =
      JSON.parse(err.message);
    const msg = issues[0]?.message ?? "Validation error";
    res.status(400).json({ error: msg, issues });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const fields = (err.meta?.target as string[]) ?? ["field"];
      res
        .status(409)
        .json({ error: `${fields.join(", ")} already exists` });
      return;
    }
  }

  res.status(500).json({ error: err.message || "Internal server error" });
}
