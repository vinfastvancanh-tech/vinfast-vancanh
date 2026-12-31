import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { publicPriceImportSchema, publicPriceApplySchema } from "@/features/vehicles/lib/price-sync";
import { vehiclePriceSyncService } from "../services/vehicle-price-sync.service";
import type { AuthVariables } from "@/server/api/middleware/session";
import { requireRoles } from "@/server/api/middleware/session";
import { vehicleAdminController } from "../controllers/vehicle.admin.controller";
import {
  vehicleAdminListQuerySchema,
  vehicleBodySchema,
  vehiclePdpFeaturesBodySchema,
  vehiclePdpHighlightsBodySchema,
  vehiclePdpSpecsBodySchema,
  vehiclePdpSummaryBodySchema,
} from "../dto/vehicle.admin.dto";

export const adminVehiclesRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", requireRoles("admin"))
  .post("/price-sync/preview", zValidator("json", publicPriceImportSchema), async (c) => {
    return c.json(await vehiclePriceSyncService.preview(c.req.valid("json")));
  })
  .post("/price-sync/apply", zValidator("json", publicPriceApplySchema), async (c) => {
    const {data,previewHash}=c.req.valid("json");
    const result=await vehiclePriceSyncService.apply(data,previewHash,c.get("user").id);
    if (!result.ok) return c.json(result,409);
    return c.json(result);
  })
  .get(
    "/",
    zValidator("query", vehicleAdminListQuerySchema),
    (c) => vehicleAdminController.list(c),
  )
  .get("/:id/pdp-summary", (c) => vehicleAdminController.getPdpSummary(c))
  .put(
    "/:id/pdp-summary",
    zValidator("json", vehiclePdpSummaryBodySchema),
    (c) => vehicleAdminController.updatePdpSummary(c),
  )
  .get("/:id/pdp-features", (c) => vehicleAdminController.getPdpFeatures(c))
  .put(
    "/:id/pdp-features",
    zValidator("json", vehiclePdpFeaturesBodySchema),
    (c) => vehicleAdminController.updatePdpFeatures(c),
  )
  .get("/:id/pdp-highlights", (c) => vehicleAdminController.getPdpHighlights(c))
  .put(
    "/:id/pdp-highlights",
    zValidator("json", vehiclePdpHighlightsBodySchema),
    (c) => vehicleAdminController.updatePdpHighlights(c),
  )
  .get("/:id/pdp-specs", (c) => vehicleAdminController.getPdpSpecs(c))
  .put(
    "/:id/pdp-specs",
    zValidator("json", vehiclePdpSpecsBodySchema),
    (c) => vehicleAdminController.updatePdpSpecs(c),
  )
  .get("/:id", (c) => vehicleAdminController.get(c))
  .post(
    "/",
    zValidator("json", vehicleBodySchema),
    (c) => vehicleAdminController.create(c),
  )
  .patch(
    "/:id",
    zValidator("json", vehicleBodySchema.partial()),
    (c) => vehicleAdminController.update(c),
  )
  .delete("/:id", (c) => vehicleAdminController.remove(c));