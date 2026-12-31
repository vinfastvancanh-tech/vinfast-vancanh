import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AuthVariables } from "@/server/api/middleware/session";
import { notificationsAdminController } from "../controllers/notifications.admin.controller";

export const adminNotificationsRouter = new Hono<{ Variables: AuthVariables }>()
  .get("/recent", (c) => notificationsAdminController.recent(c))
  .post(
    "/read",
    zValidator(
      "json",
      z.object({
        notificationId: z.string().uuid().optional(),
        all: z.boolean().optional(),
      }),
    ),
    (c) => notificationsAdminController.markRead(c),
  )
  .get("/stream", (c) => notificationsAdminController.stream(c));