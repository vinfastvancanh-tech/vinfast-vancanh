import type { MetadataRoute } from "next";
import {
  getSeoCanonicalOrigin,
  isSeoIndexingEnabled,
} from "@/features/marketing/lib/seo-origin";
import { listPublicSitemapUrls } from "@/server/modules/landing/lib/seo-sitemap-urls";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isSeoIndexingEnabled()) {
    return [];
  }

  const origin = getSeoCanonicalOrigin();
  const rows = await listPublicSitemapUrls();

  return rows.map((row) => ({
    url: `${origin}${row.path}`,
    lastModified: row.lastModified,
    changeFrequency: row.path === "/" ? "daily" : "weekly",
    priority: row.path === "/" ? 1 : row.path.startsWith("/xe/") ? 0.9 : 0.7,
  }));
}