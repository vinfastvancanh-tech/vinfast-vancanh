import type { MetadataRoute } from "next";
import {
  getSeoCanonicalOrigin,
  isSeoIndexingEnabled,
} from "@/features/marketing/lib/seo-origin";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (!isSeoIndexingEnabled()) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  const origin = getSeoCanonicalOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/media/"],
      disallow: ["/admin", "/login", "/api/"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}