import type { Context } from "hono";
import { promoPublicService } from "../services/promo.public.service";

export const promoPublicController = {
  async get(c: Context) {
    const row = await promoPublicService.getActivePublic();
    return c.json(row);
  },
};