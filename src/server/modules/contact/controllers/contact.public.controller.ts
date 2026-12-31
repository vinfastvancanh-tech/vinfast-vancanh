import type { Context } from "hono";
import type { z } from "zod";
import { jsonBody } from "@/server/api/validated-request";
import { contactService } from "../services/contact.service";
import { contactPublicBodySchema } from "../dto/contact.dto";

export const contactPublicController = {
  async submit(c: Context) {
    const body = jsonBody<z.infer<typeof contactPublicBodySchema>>(c);
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
      c.req.header("x-real-ip") ??
      "unknown";

    const result = await contactService.submit(body, {
      ip,
      userAgent: c.req.header("user-agent") ?? null,
    });

    if (!result.ok) {
      return c.json({ error: result.error }, result.status);
    }
    return c.json({ ok: true, id: result.id });
  },
};