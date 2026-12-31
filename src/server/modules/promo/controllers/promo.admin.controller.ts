import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody } from "@/server/api/validated-request";
import { promoAdminService } from "../services/promo.admin.service";
import { promoBodySchema } from "../dto/promo.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const promoAdminController = {
  async get(c: AdminCtx) {
    return c.json(await promoAdminService.get());
  },

  async save(c: AdminCtx) {
    const body = jsonBody<z.infer<typeof promoBodySchema>>(c);
    const user = c.get("user");
    return c.json(await promoAdminService.save(body, user.id));
  },
};