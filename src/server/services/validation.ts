import { z } from "zod/v4";

const hex6 = /^[0-9A-Fa-f]{6}$/;

export const pilotSchema = z.object({
  pilotName: z.string().min(1).max(255),
});

export const planeSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
});

export const planeUpdateSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
});

export const logSchema = z
  .object({
    pilotID: z.string().uuid(),
    planeID: z.string().uuid(),
    startDatetime: z.iso.datetime(),
    endDatetime: z.iso.datetime(),
  })
  .refine((data) => new Date(data.endDatetime) > new Date(data.startDatetime), {
    message: "End time must be after start time",
  });

export const logUpdateSchema = z.object({
  pilotID: z.string().uuid().optional(),
  planeID: z.string().uuid().optional(),
  startDatetime: z.iso.datetime().optional(),
  endDatetime: z.iso.datetime().optional(),
});
