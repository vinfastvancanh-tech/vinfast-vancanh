import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEALER_NAME,
  SITE_HOME_TITLE,
} from "@/features/marketing/lib/seo-site";

/** Gốc URL SEO (domain chính — khách / Google). Không dùng subdomain staging. */
export function getSeoCanonicalOrigin(): string {
  // The internal app URL can be localhost in Docker. Never publish it as the
  // dealer's canonical origin. Staging keeps SEO_INDEXING_ENABLED=false.
  const configured = process.env.SEO_CANONICAL_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) {
        return url.origin;
      }
    } catch {
      // Fall back to the verified public dealer domain.
    }
  }
  return "https://vinfastvancanh.vn";
}

/**
 * Chỉ bật index/sitemap/JSON-LD trên domain chính.
 * Subdomain / staging: đặt `SEO_INDEXING_ENABLED=false` trong `.env`.
 */
export function isSeoIndexingEnabled(): boolean {
  const flag = process.env.SEO_INDEXING_ENABLED?.trim().toLowerCase();
  if (flag === "false" || flag === "0" || flag === "no") return false;
  if (flag === "true" || flag === "1" || flag === "yes") return true;
  return process.env.NODE_ENV === "production";
}

export function seoCanonicalPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getSeoCanonicalOrigin()}${normalized}`;
}

export function getSeoDefaultOgImagePath(): string {
  return (
    process.env.SEO_DEFAULT_OG_IMAGE?.trim() || "/assets/logo-vinvc.png"
  );
}

export function getSeoDefaultOgImageUrl(): string {
  const p = getSeoDefaultOgImagePath();
  if (p.startsWith("http")) return p;
  return seoCanonicalPath(p);
}

export function absoluteSeoUrl(pathOrUrl: string | null | undefined): string | undefined {
  if (!pathOrUrl?.trim()) return undefined;
  const t = pathOrUrl.trim();
  if (t.startsWith("http://") || t.startsWith("https://")) return t;
  return seoCanonicalPath(t.startsWith("/") ? t : `/${t}`);
}

export function defaultSiteOpenGraph(): {
  siteName: string;
  title: string;
  description: string;
} {
  return {
    siteName: SITE_DEALER_NAME,
    title: SITE_HOME_TITLE,
    description: SITE_DEFAULT_DESCRIPTION,
  };
}