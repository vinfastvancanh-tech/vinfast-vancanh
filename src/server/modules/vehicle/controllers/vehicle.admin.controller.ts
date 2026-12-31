import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import {
  jsonBody,
  queryParams,
  routeParam,
} from "@/server/api/validated-request";
import {
  PdpMigrationNotReadyError,
  VehicleWriteError,
  vehicleAdminService,
} from "../services/vehicle.admin.service";
import {
  vehicleAdminListQuerySchema,
  vehicleBodySchema,
  vehiclePdpFeaturesBodySchema,
  vehiclePdpHighlightsBodySchema,
  vehiclePdpSpecsBodySchema,
  vehiclePdpSummaryBodySchema,
} from "../dto/vehicle.admin.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;
type VehicleBody = z.infer<typeof vehicleBodySchema>;
type ListQuery = z.infer<typeof vehicleAdminListQuerySchema>;

function mapServiceError(c: AdminCtx, e: unknown) {
  if (e instanceof VehicleWriteError) {
    return c.json({ error: e.message }, 400);
  }
  if (e instanceof PdpMigrationNotReadyError) {
    return c.json({ error: e.message }, 503);
  }
  if (e instanceof Error && e.message === "INVALID_CURSOR") {
    return c.json({ error: "Invalid cursor" }, 400);
  }
  throw e;
}

export const vehicleAdminController = {
  async list(c: AdminCtx) {
    try {
      return c.json(
        await vehicleAdminService.list(queryParams<ListQuery>(c)),
      );
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async get(c: AdminCtx) {
    const row = await vehicleAdminService.getById(routeParam(c, "id"));
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },

  async create(c: AdminCtx) {
    try {
      const row = await vehicleAdminService.create(
        jsonBody<VehicleBody>(c),
        c.get("user").id,
      );
      return c.json(row, 201);
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async update(c: AdminCtx) {
    try {
      const row = await vehicleAdminService.update(
        routeParam(c, "id"),
        jsonBody<Partial<VehicleBody>>(c),
        c.get("user").id,
      );
      if (!row) return c.json({ error: "Not found" }, 404);
      return c.json(row);
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async remove(c: AdminCtx) {
    await vehicleAdminService.remove(routeParam(c, "id"), c.get("user").id);
    return c.json({ ok: true });
  },

  async getPdpSummary(c: AdminCtx) {
    const data = await vehicleAdminService.getPdpSummary(routeParam(c, "id"));
    if (!data) return c.json({ error: "Not found" }, 404);
    return c.json(data);
  },

  async updatePdpSummary(c: AdminCtx) {
    try {
      const saved = await vehicleAdminService.updatePdpSummary(
        routeParam(c, "id"),
        jsonBody<z.infer<typeof vehiclePdpSummaryBodySchema>>(c),
        c.get("user").id,
      );
      if (!saved) return c.json({ error: "Not found" }, 404);
      return c.json({ ok: true, summary: saved.summary });
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async getPdpFeatures(c: AdminCtx) {
    const data = await vehicleAdminService.getPdpFeatures(routeParam(c, "id"));
    if (!data) return c.json({ error: "Not found" }, 404);
    return c.json(data);
  },

  async updatePdpFeatures(c: AdminCtx) {
    try {
      const saved = await vehicleAdminService.updatePdpFeatures(
        routeParam(c, "id"),
        jsonBody<z.infer<typeof vehiclePdpFeaturesBodySchema>>(c),
        c.get("user").id,
      );
      if (!saved) return c.json({ error: "Not found" }, 404);
      return c.json({ ok: true, features: saved.features });
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async getPdpHighlights(c: AdminCtx) {
    const data = await vehicleAdminService.getPdpHighlights(routeParam(c, "id"));
    if (!data) return c.json({ error: "Not found" }, 404);
    return c.json(data);
  },

  async updatePdpHighlights(c: AdminCtx) {
    try {
      const saved = await vehicleAdminService.updatePdpHighlights(
        routeParam(c, "id"),
        jsonBody<z.infer<typeof vehiclePdpHighlightsBodySchema>>(c),
        c.get("user").id,
      );
      if (!saved) return c.json({ error: "Not found" }, 404);
      return c.json({ ok: true, highlights: saved.highlights });
    } catch (e) {
      return mapServiceError(c, e);
    }
  },

  async getPdpSpecs(c: AdminCtx) {
    const data = await vehicleAdminService.getPdpSpecs(routeParam(c, "id"));
    if (!data) return c.json({ error: "Not found" }, 404);
    return c.json(data);
  },

  async updatePdpSpecs(c: AdminCtx) {
    try {
      const saved = await vehicleAdminService.updatePdpSpecs(
        routeParam(c, "id"),
        jsonBody<z.infer<typeof vehiclePdpSpecsBodySchema>>(c),
        c.get("user").id,
      );
      if (!saved) return c.json({ error: "Not found" }, 404);
      return c.json({
        ok: true,
        specs: saved.specs,
        isPublished: saved.isPublished,
      });
    } catch (e) {
      return mapServiceError(c, e);
    }
  },
};