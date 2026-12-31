import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { contactAdminController } from "../controllers/contact.admin.controller";
import {
  contactAdminListQuerySchema,
  contactStatusPatchSchema,
} from "../dto/contact.dto";

export const adminContactsRouter = new Hono<{ Variables: AuthVariables }>()
  .get(
    "/",
    zValidator("query", contactAdminListQuerySchema),
    (c) => contactAdminController.list(c),
  )
  .get("/:id", (c) => contactAdminController.get(c))
  .patch(
    "/:id",
    zValidator("json", contactStatusPatchSchema),
    (c) => contactAdminController.patchStatus(c),
  )
  .delete("/:id", (c) => contactAdminController.remove(c));