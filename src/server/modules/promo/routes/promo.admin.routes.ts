import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { requireRoles } from "@/server/api/middleware/session";
import { promoAdminController } from "../controllers/promo.admin.controller";
import { promoBodySchema } from "../dto/promo.dto";

export const adminPromoRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", requireRoles("admin"))
  .get("/", (c) => promoAdminController.get(c))
  .put("/", zValidator("json", promoBodySchema), (c) =>
    promoAdminController.save(c),
  );