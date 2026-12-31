import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody, queryParams, routeParam } from "@/server/api/validated-request";
import { contactService } from "../services/contact.service";
import {
  contactAdminListQuerySchema,
  contactStatusPatchSchema,
} from "../dto/contact.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const contactAdminController = {
  async list(c: AdminCtx) {
    try {
      return c.json(
        await contactService.listAdmin(
          queryParams<z.infer<typeof contactAdminListQuerySchema>>(c),
        ),
      );
    } catch (e) {
      if (e instanceof Error && e.message === "INVALID_CURSOR") {
        return c.json({ error: "Invalid cursor" }, 400);
      }
      throw e;
    }
  },

  async get(c: AdminCtx) {
    const row = await contactService.getById(routeParam(c, "id"));
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },

  async patchStatus(c: AdminCtx) {
    const id = routeParam(c, "id");
    const body = jsonBody<z.infer<typeof contactStatusPatchSchema>>(c);
    const user = c.get("user");
    const row = await contactService.updateStatus(id, body, user.id);
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },

  async remove(c: AdminCtx) {
    const id = routeParam(c, "id");
    const user = c.get("user");
    const row = await contactService.remove(id, user.id);
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json({ ok: true });
  },
};