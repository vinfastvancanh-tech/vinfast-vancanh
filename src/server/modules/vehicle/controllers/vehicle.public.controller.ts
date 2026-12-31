import type { Context } from "hono";
import { queryParams, routeParam } from "@/server/api/validated-request";
import { vehiclePublicService } from "../services/vehicle.public.service";

type VehicleListQuery = {
  category?: string;
  search?: string;
  budget?: number;
};

export const vehiclePublicController = {
  async list(c: Context) {
    const query = queryParams<VehicleListQuery>(c);
    const result = await vehiclePublicService.list(query);
    return c.json(result.payload);
  },

  async getBySlug(c: Context) {
    const result = await vehiclePublicService.getBySlug(routeParam(c, "slug"));
    if (!result) return c.json({ error: "Not found" }, 404);
    return c.json(result.payload);
  },
};