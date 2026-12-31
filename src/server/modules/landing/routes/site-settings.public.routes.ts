import { Hono } from "hono";
import { landingPublicController } from "../controllers/landing.public.controller";

export const publicSiteSettingsRouter = new Hono().get("/", (c) =>
  landingPublicController.getSiteSettings(c),
);