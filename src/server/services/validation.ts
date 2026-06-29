import { z } from "zod/v4";

const hex6 = /^[0-9A-Fa-f]{6}$/;

export const pilotSchema = z.object({
  pilotName: z.string().min(1).max(255),
});

const transponderTypeSchema = z.enum(["MODE_S", "ADSB"]);

export const ownerSchema = z.object({
  ownerName: z.string().min(1).max(255),
  address: z.string().min(1).max(255),
  billingAddress: z.string().min(1).max(255),
  telephoneNumber: z.string().regex(/^\d{11}$/, "Must be 11 digits"),
  emailAddress: z.string().min(1).max(255),
  mobileNumber: z.string().regex(/^\d{11}$/, "Must be 11 digits"),
  accountNumber: z.string().regex(/^\d{8}$/, "Must be 8 digits"),
});

export const ownerUpdateSchema = z.object({
  ownerName: z.string().min(1).max(255).optional(),
  address: z.string().min(1).max(255).optional(),
  billingAddress: z.string().min(1).max(255).optional(),
  telephoneNumber: z.string().regex(/^\d{11}$/, "Must be 11 digits").optional(),
  emailAddress: z.string().min(1).max(255).optional(),
  mobileNumber: z.string().regex(/^\d{11}$/, "Must be 11 digits").optional(),
  accountNumber: z.string().regex(/^\d{8}$/, "Must be 8 digits").optional(),
});

export const planeSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
  transponderType: transponderTypeSchema,
  ownerOwnerID: z.string().uuid(),
  aircraftHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format"),
  engineHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format"),
  propellerHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format"),
  totalFlights: z.number().int().min(0),
});

export const planeUpdateSchema = z.object({
  planeName: z.string().min(1).max(255),
  transponderCode: z
    .string()
    .regex(hex6, "Must be 6 hex characters")
    .nullable()
    .optional(),
  transponderType: transponderTypeSchema,
  ownerOwnerID: z.string().uuid().optional(),
  aircraftHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format").optional(),
  engineHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format").optional(),
  propellerHours: z.string().regex(/^\d{1,3}:[0-5]?\d$/, "Must be in HHH:MM format").optional(),
  totalFlights: z.number().int().min(0).optional(),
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

export const statusSchema = z.enum(["Complied", "NotComplied"]);
export const modTypeSchema = z.enum(["AirworthinessDirective", "ServiceBulletin", "Modification"]);

export const modificationSchema = z.object({
  subject: z.string().min(1),
  dateOfModification: z.iso.datetime(),
  status: statusSchema,
  type: modTypeSchema,
  modificationNotes: z.string().nullable().optional(),
  partID: z.string().min(1).max(12),
  serialNo: z.string().min(1).max(9),
  planePlaneID: z.string().uuid(),
});

export const modificationUpdateSchema = z.object({
  subject: z.string().min(1).optional(),
  dateOfModification: z.iso.datetime().optional(),
  status: statusSchema.optional(),
  type: modTypeSchema.optional(),
  modificationNotes: z.string().nullable().optional(),
  partID: z.string().min(1).max(12).optional(),
  serialNo: z.string().min(1).max(9).optional(),
  planePlaneID: z.string().uuid().optional(),
});

export const logUpdateSchema = z.object({
  pilotID: z.string().uuid().optional(),
  planeID: z.string().uuid().optional(),
  startDatetime: z.iso.datetime().optional(),
  endDatetime: z.iso.datetime().optional(),
  notes: z.string().max(5000).nullable().optional(),
  category: categoryEnum.nullable().optional(),
});
