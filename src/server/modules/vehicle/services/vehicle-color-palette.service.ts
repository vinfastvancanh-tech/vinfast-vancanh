import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { vehicleColorPalette } from "@/server/db/schema";
import { slugify } from "@/server/shared/slug";
import type { z } from "zod";
import {
  vehicleColorPaletteBodySchema,
  vehicleColorPalettePatchSchema,
} from "../dto/vehicle-color-palette.dto";
import {
  insertVehicleColorPalette,
  listVehicleColorPalette,
  updateVehicleColorPalette,
} from "../repositories/vehicle-color-palette.repository";

type Body = z.infer<typeof vehicleColorPaletteBodySchema>;
type Patch = z.infer<typeof vehicleColorPalettePatchSchema>;

export const vehicleColorPaletteService = {
  async list() {
    const items = await listVehicleColorPalette({ activeOnly: false });
    return { items };
  },

  async create(body: Body) {
    const colorKey = slugify(body.colorKey);
    const existing = await db.query.vehicleColorPalette.findFirst({
      where: eq(vehicleColorPalette.colorKey, colorKey),
    });
    if (existing) {
      return { ok: false as const, error: "color_key đã tồn tại.", status: 409 };
    }
    const item = await insertVehicleColorPalette({ ...body, colorKey });
    return { ok: true as const, item };
  },

  async patch(id: string, body: Patch) {
    const patch = {
      ...body,
      ...(body.colorKey !== undefined
        ? { colorKey: slugify(body.colorKey) }
        : {}),
    };
    const item = await updateVehicleColorPalette(id, patch);
    if (!item) return { ok: false as const, error: "Not found", status: 404 };
    return { ok: true as const, item };
  },
};