import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { env } from "@/server/config/env";

export const landingKeyMiddleware = createMiddleware(async (c, next) => {
  const key =
    c.req.header("x-landing-key") ??
    c.req.header("authorization")?.replace(/^Bearer\s+/i, "");

  if (!env.landingApiKey || key !== env.landingApiKey) {
    throw new HTTPException(401, { message: "Invalid or missing landing API key." });
  }
  await next();
});