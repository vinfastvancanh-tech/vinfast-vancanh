import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { requireRoles, sessionMiddleware } from "@/server/api/middleware/session";
import { adminBlogPostsRouter } from "@/server/modules/blog/routes/blog.admin.routes";
import { adminContactsRouter } from "@/server/modules/contact/routes/contact.admin.routes";
import { adminNotificationsRouter } from "@/server/modules/notifications/routes/notifications.admin.routes";
import { adminLandingSettingsRouter } from "@/server/modules/landing/routes/landing.admin.routes";
import { adminPromoRouter } from "@/server/modules/promo/routes/promo.admin.routes";
import { adminUploadsRouter } from "@/server/modules/media/routes/uploads.admin.routes";
import { adminVehiclesRouter } from "@/server/modules/vehicle/routes/vehicle.admin.routes";
import { adminVehicleColorPaletteRouter } from "@/server/modules/vehicle/routes/vehicle-color-palette.admin.routes";

export const adminRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware)
  .route("/vehicles", adminVehiclesRouter)
  .route("/vehicle-color-palette", adminVehicleColorPaletteRouter)
  .route("/blog-posts", adminBlogPostsRouter)
  .route("/contacts", adminContactsRouter)
  .route("/notifications", adminNotificationsRouter)
  .route("/promo", adminPromoRouter)
  .route("/landing-settings", adminLandingSettingsRouter)
  .route(
    "/uploads",
    new Hono<{ Variables: AuthVariables }>()
      .use("*", requireRoles("admin", "editor"))
      .route("/", adminUploadsRouter),
  );