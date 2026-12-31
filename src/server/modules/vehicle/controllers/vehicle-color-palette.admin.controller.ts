import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody, routeParam } from "@/server/api/validated-request";
import { vehicleColorPaletteService } from "../services/vehicle-color-palette.service";
import {
  vehicleColorPaletteBodySchema,
  vehicleColorPalettePatchSchema,
} from "../dto/vehicle-color-palette.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const vehicleColorPaletteAdminController = {
  async list(c: AdminCtx) {
    return c.json(await vehicleColorPaletteService.list());
  },

  async create(c: AdminCtx) {
    const body = jsonBody<z.infer<typeof vehicleColorPaletteBodySchema>>(c);
    const result = await vehicleColorPaletteService.create(body);
    if (!result.ok) {
      return c.json({ error: result.error }, result.status as 400 | 503);
    }
    return c.json(result.item, 201);
  },

  async patch(c: AdminCtx) {
    const result = await vehicleColorPaletteService.patch(
      routeParam(c, "id"),
      jsonBody<z.infer<typeof vehicleColorPalettePatchSchema>>(c),
    );
    if (!result.ok) {
      return c.json({ error: result.error }, result.status as 400 | 503);
    }
    return c.json(result.item);
  },
};