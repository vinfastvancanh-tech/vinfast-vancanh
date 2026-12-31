import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody } from "@/server/api/validated-request";
import { landingAdminService } from "../services/landing.admin.service";
import { landingSettingsPatchSchema } from "../dto/landing.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const landingAdminController = {
  async get(c: AdminCtx) {
    return c.json(await landingAdminService.get());
  },

  async update(c: AdminCtx) {
    const body = jsonBody<z.infer<typeof landingSettingsPatchSchema>>(c);
    return c.json(await landingAdminService.update(body));
  },
};