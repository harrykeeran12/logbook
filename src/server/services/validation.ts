import { z } from "zod/v4";

const hex6 = /^[0-9A-Fa-f]{6}$/;

export const pilotSchema = z.object({
  pilotName: z.string().min(1).max(255),
});

const transponderTypeSchema = z.enum(["MODE_S", "ADSB"]).nullable().optional();

export const planeSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
  transponderType: transponderTypeSchema,
});

export const planeUpdateSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
  transponderType: transponderTypeSchema,
});

const categoryEnum = z.enum([
  "INSTRUCTED",
  "DUAL_INSTRUCTION",
  "SOLO",
  "CROSS_COUNTRY",
  "SIMULATED_INSTRUMENT",
  "NIGHT",
]);

export const logSchema = z
  .object({
    pilotID: z.string().uuid(),
    planeID: z.string().uuid(),
    startDatetime: z.iso.datetime(),
    endDatetime: z.iso.datetime(),
    notes: z.string().max(5000).nullable().optional(),
    category: categoryEnum.default("INSTRUCTED").nullable().optional(),
  })
  .refine((data) => new Date(data.endDatetime) > new Date(data.startDatetime), {
    message: "End time must be after start time",
  });

export const logUpdateSchema = z.object({
  pilotID: z.string().uuid().optional(),
  planeID: z.string().uuid().optional(),
  startDatetime: z.iso.datetime().optional(),
  endDatetime: z.iso.datetime().optional(),
  notes: z.string().max(5000).nullable().optional(),
  category: categoryEnum.nullable().optional(),
});
