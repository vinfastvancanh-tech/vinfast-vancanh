import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { blogAdminController } from "../controllers/blog.admin.controller";
import { blogAdminListQuerySchema, blogPostBodySchema } from "../dto/blog.dto";

export const adminBlogPostsRouter = new Hono<{ Variables: AuthVariables }>()
  .get(
    "/",
    zValidator("query", blogAdminListQuerySchema),
    (c) => blogAdminController.list(c),
  )
  .get("/:id", (c) => blogAdminController.get(c))
  .post(
    "/",
    zValidator("json", blogPostBodySchema),
    (c) => blogAdminController.create(c),
  )
  .patch(
    "/:id",
    zValidator("json", blogPostBodySchema.partial()),
    (c) => blogAdminController.update(c),
  )
  .delete("/:id", (c) => blogAdminController.remove(c));