import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { requireRoles } from "@/server/api/middleware/session";
import { vehicleColorPaletteAdminController } from "../controllers/vehicle-color-palette.admin.controller";
import {
  vehicleColorPaletteBodySchema,
  vehicleColorPalettePatchSchema,
} from "../dto/vehicle-color-palette.dto";

export const adminVehicleColorPaletteRouter = new Hono<{
  Variables: AuthVariables;
}>()
  .use("*", requireRoles("admin"))
  .get("/", (c) => vehicleColorPaletteAdminController.list(c))
  .post(
    "/",
    zValidator("json", vehicleColorPaletteBodySchema),
    (c) => vehicleColorPaletteAdminController.create(c),
  )
  .patch(
    "/:id",
    zValidator("json", vehicleColorPalettePatchSchema),
    (c) => vehicleColorPaletteAdminController.patch(c),
  );