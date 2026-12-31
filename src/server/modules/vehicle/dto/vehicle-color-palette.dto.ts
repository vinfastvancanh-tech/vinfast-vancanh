import { z } from "zod";

export const vehicleColorPaletteBodySchema = z.object({
  colorKey: z.string().min(1).max(64),
  name: z.string().min(1),
  colorCode: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Mã màu dạng #RRGGBB"),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
});

export const vehicleColorPalettePatchSchema =
  vehicleColorPaletteBodySchema.partial();