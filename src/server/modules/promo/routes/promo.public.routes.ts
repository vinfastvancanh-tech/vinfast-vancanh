import { Hono } from "hono";
import { promoPublicController } from "../controllers/promo.public.controller";

export const publicPromoRouter = new Hono().get("/", (c) =>
  promoPublicController.get(c),
);