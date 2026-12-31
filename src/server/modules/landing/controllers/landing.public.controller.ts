import type { Context } from "hono";
import { landingPublicService } from "../services/landing.public.service";

export const landingPublicController = {
  async getSiteSettings(c: Context) {
    return c.json(await landingPublicService.getSiteSettings());
  },
};