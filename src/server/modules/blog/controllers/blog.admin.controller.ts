import type { Context } from "hono";
import type { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { jsonBody, queryParams, routeParam } from "@/server/api/validated-request";
import { blogAdminService } from "../services/blog.admin.service";
import { blogAdminListQuerySchema, blogPostBodySchema } from "../dto/blog.dto";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const blogAdminController = {
  async list(c: AdminCtx) {
    const query = queryParams<z.infer<typeof blogAdminListQuerySchema>>(c);
    try {
      return c.json(await blogAdminService.list(query));
    } catch (e) {
      if (e instanceof Error && e.message === "INVALID_CURSOR") {
        return c.json({ error: "Invalid cursor" }, 400);
      }
      throw e;
    }
  },

  async get(c: AdminCtx) {
    const row = await blogAdminService.getById(routeParam(c, "id"));
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },

  async create(c: AdminCtx) {
    const body = jsonBody<z.infer<typeof blogPostBodySchema>>(c);
    const user = c.get("user");
    const row = await blogAdminService.create(body, user.id);
    return c.json(row, 201);
  },

  async update(c: AdminCtx) {
    const id = routeParam(c, "id");
    const body = jsonBody<Partial<z.infer<typeof blogPostBodySchema>>>(c);
    const user = c.get("user");
    const row = await blogAdminService.update(id, body, user.id);
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },

  async remove(c: AdminCtx) {
    const id = routeParam(c, "id");
    const user = c.get("user");
    await blogAdminService.remove(id, user.id);
    return c.json({ ok: true });
  },
};