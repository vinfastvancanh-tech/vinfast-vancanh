import { Hono } from "hono";
import { landingKeyMiddleware } from "@/server/api/middleware/landing-key";
import { publicBlogRouter } from "@/server/modules/blog/routes/blog.public.routes";
import { publicContactRouter } from "@/server/modules/contact/routes/contact.public.routes";
import { publicPromoRouter } from "@/server/modules/promo/routes/promo.public.routes";
import { publicSiteSettingsRouter } from "@/server/modules/landing/routes/site-settings.public.routes";
import { publicVehiclesRouter } from "@/server/modules/vehicle/routes/vehicle.public.routes";

export const publicRouter = new Hono()
  .use("/vehicles/*", landingKeyMiddleware)
  .use("/blog/*", landingKeyMiddleware)
  .use("/promo/*", landingKeyMiddleware)
  .use("/contact/*", landingKeyMiddleware)
  .use("/vehicles", landingKeyMiddleware)
  .use("/blog", landingKeyMiddleware)
  .use("/promo", landingKeyMiddleware)
  .use("/contact", landingKeyMiddleware)
  .use("/site-settings/*", landingKeyMiddleware)
  .use("/site-settings", landingKeyMiddleware)
  .route("/vehicles", publicVehiclesRouter)
  .route("/blog", publicBlogRouter)
  .route("/promo", publicPromoRouter)
  .route("/contact", publicContactRouter)
  .route("/site-settings", publicSiteSettingsRouter);