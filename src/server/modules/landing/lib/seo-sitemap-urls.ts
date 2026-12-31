import "server-only";

import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { blogPosts, vehicles } from "@/server/db/schema";

export type SitemapUrlRow = { path: string; lastModified?: Date };

export async function listPublicSitemapUrls(): Promise<SitemapUrlRow[]> {
  // Fetch at request time. A DB error must not silently publish a truncated
  // sitemap that could replace valid URLs in search engine indexes.
  const [publishedVehicles, publishedPosts] = await Promise.all([
    db.select({ slug: vehicles.slug, updatedAt: vehicles.updatedAt })
      .from(vehicles).where(eq(vehicles.isPublished, true)),
    db.select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt })
      .from(blogPosts).where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.updatedAt)),
  ]);
  return [
    { path: "/" },
    { path: "/tin-tuc" },
    ...publishedVehicles.map((v) => ({
      path: `/xe/${encodeURIComponent(v.slug)}`, lastModified: v.updatedAt,
    })),
    ...publishedPosts.map((p) => ({
      path: `/tin-tuc/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt,
    })),
  ];
}
