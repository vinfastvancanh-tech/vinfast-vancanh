import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { contactPublicController } from "../controllers/contact.public.controller";
import { contactPublicBodySchema } from "../dto/contact.dto";

export const publicContactRouter = new Hono().post(
  "/",
  zValidator("json", contactPublicBodySchema),
  (c) => contactPublicController.submit(c),
);