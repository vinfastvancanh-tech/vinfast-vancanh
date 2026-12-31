import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { vehiclePublicController } from "../controllers/vehicle.public.controller";

const listQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  budget: z.coerce.number().optional(),
});

export const publicVehiclesRouter = new Hono()
  .get(
    "/",
    zValidator("query", listQuerySchema),
    (c) => vehiclePublicController.list(c),
  )
  .get("/:slug", (c) => vehiclePublicController.getBySlug(c));