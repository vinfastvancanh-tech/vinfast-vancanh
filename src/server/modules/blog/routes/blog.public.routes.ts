import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { blogPublicController } from "../controllers/blog.public.controller";
import { blogPublicListQuerySchema } from "../dto/blog.dto";

export const publicBlogRouter = new Hono()
  .get(
    "/",
    zValidator("query", blogPublicListQuerySchema),
    (c) => blogPublicController.list(c),
  )
  .get("/:slug", (c) => blogPublicController.getBySlug(c));