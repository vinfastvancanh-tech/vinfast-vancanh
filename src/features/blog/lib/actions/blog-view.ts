"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { createHash } from "crypto";
import { db } from "@/server/db/client";
import { blogPosts, rateLimits } from "@/server/db/schema";
import { BLOG_VIEW_COOLDOWN_MS } from "@/features/blog/lib/blog-view-policy";

function hashViewer(viewerId: string) {
  return createHash("sha256").update(viewerId).digest("hex").slice(0, 32);
}

export async function recordBlogView(
  slug: string,
  viewerId: string,
): Promise<{ ok: true; counted: boolean } | { ok: false }> {
  const trimmedSlug = slug.trim().slice(0, 200);
  const trimmedViewer = viewerId.trim().slice(0, 64);
  if (!trimmedSlug || trimmedViewer.length < 8) {
    return { ok: false };
  }

  const post = await db.query.blogPosts.findFirst({
    where: and(eq(blogPosts.slug, trimmedSlug), eq(blogPosts.status, "published")),
    columns: { id: true },
  });
  if (!post) return { ok: false };

  const key = `${trimmedSlug}:${hashViewer(trimmedViewer)}`;
  const action = "blog_view";
  const windowMs = BLOG_VIEW_COOLDOWN_MS;
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);

  const existing = await db.query.rateLimits.findFirst({
    where: and(
      eq(rateLimits.scope, "blog_view"),
      eq(rateLimits.key, key),
      eq(rateLimits.action, action),
      gt(rateLimits.windowStart, windowStart),
    ),
  });

  if (existing) {
    return { ok: true, counted: false };
  }

  await db.insert(rateLimits).values({
    scope: "blog_view",
    key,
    action,
    windowStart: now,
    count: 1,
  });

  await db
    .update(blogPosts)
    .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
    .where(eq(blogPosts.id, post.id));

  return { ok: true, counted: true };
}