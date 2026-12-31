import { z } from "zod";

export const contactPublicBodySchema = z.object({
  fullName: z.string().min(2).max(120),
  consent: z.literal(true),
  phone: z
    .string()
    .regex(/^(\+84|0)(3|5|7|8|9)[0-9]{8}$/, "Số điện thoại không hợp lệ"),
  email: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().email().max(255).optional().nullable(),
  ),
  interestedVehicleId: z.string().uuid().optional().nullable(),
  interestedModelName: z.string().max(120).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
  deviceId: z.string().min(8).max(64),
  contactHp: z.string().max(0).optional(),
  leadPosition: z.enum(["landing", "footer"]).optional().nullable(),
});

export const contactAdminListQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  cursor: z.string().optional(),
  search: z.string().optional(),
  status: z.string().optional(),
});

export const contactStatusPatchSchema = z.object({
  status: z.enum(["new", "read", "archived"]),
});