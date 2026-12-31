import type { Context } from "hono";
import type { z } from "zod";
import { queryParams, routeParam } from "@/server/api/validated-request";
import { blogPublicService } from "../services/blog.public.service";
import { blogPublicListQuerySchema } from "../dto/blog.dto";

export const blogPublicController = {
  async list(c: Context) {
    const query = queryParams<z.infer<typeof blogPublicListQuerySchema>>(c);
    return c.json(await blogPublicService.list(query));
  },

  async getBySlug(c: Context) {
    const row = await blogPublicService.getBySlug(routeParam(c, "slug"));
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  },
};