import winston from "winston";
import type { Request, Response, NextFunction } from "express";

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(
      ({ timestamp, message }) => `${timestamp} ${message}`,
    ),
  ),
  transports: [new winston.transports.File({ filename: "tracker.log" })],
});

export function auditLogger(req: Request, res: Response, next: NextFunction) {
  const original = res.json.bind(res);
  res.json = function (body: unknown) {
    if (req.method !== "GET") {
      logger.info(`[${req.method}] ${req.path} - ${JSON.stringify(req.body)}`);
    }
    return original(body);
  };
  next();
}
