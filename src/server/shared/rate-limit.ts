import { and, eq, gt } from "drizzle-orm";
import { db } from "@/server/db/client";
import { rateLimits } from "@/server/db/schema";
import { env } from "@/server/config/env";

export async function checkRateLimit(params: {
  scope: "ip" | "device" | "phone";
  key: string;
  action: string;
}): Promise<{ allowed: boolean; remaining: number }> {
  try {
    return await checkRateLimitDb(params);
  } catch (err) {
    console.warn("[rate-limit] DB unavailable, allowing request", err);
    return { allowed: true, remaining: env.contactRateLimit };
  }
}

async function checkRateLimitDb(params: {
  scope: "ip" | "device" | "phone";
  key: string;
  action: string;
}): Promise<{ allowed: boolean; remaining: number }> {
  const windowMs = env.contactRateWindowMinutes * 60 * 1000;
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);

  const existing = await db.query.rateLimits.findFirst({
    where: and(
      eq(rateLimits.scope, params.scope),
      eq(rateLimits.key, params.key),
      eq(rateLimits.action, params.action),
      gt(rateLimits.windowStart, windowStart),
    ),
  });

  if (!existing) {
    await db.insert(rateLimits).values({
      scope: params.scope,
      key: params.key,
      action: params.action,
      windowStart: now,
      count: 1,
    });
    return { allowed: true, remaining: env.contactRateLimit - 1 };
  }

  if (existing.count >= env.contactRateLimit) {
    return { allowed: false, remaining: 0 };
  }

  await db
    .update(rateLimits)
    .set({ count: existing.count + 1 })
    .where(eq(rateLimits.id, existing.id));

  return {
    allowed: true,
    remaining: env.contactRateLimit - existing.count - 1,
  };
}