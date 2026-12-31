import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { requireRoles } from "@/server/api/middleware/session";
import { landingAdminController } from "../controllers/landing.admin.controller";
import { landingSettingsPatchSchema } from "../dto/landing.dto";

export const adminLandingSettingsRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", requireRoles("admin"))
  .get("/", (c) => landingAdminController.get(c))
  .put("/", zValidator("json", landingSettingsPatchSchema), (c) =>
    landingAdminController.update(c),
  );