import "server-only";
import {
  getAppBaseUrl,
  internalFetchHeaders,
} from "@/server/shared/app-url";
import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import type { BlogSummary, VehiclePublic } from "@/features/marketing/lib/landing-api-types";

export type {
  BlogPostPublic,
  BlogSummary,
  LandingPromoPublic,
  VehiclePublic,
} from "@/features/marketing/lib/landing-api-types";
import {
  LANDING_PROMO_TAG,
  LANDING_SITE_SETTINGS_TAG,
  LANDING_VEHICLES_TAG,
} from "@/server/modules/landing/lib/revalidate-landing";
import { LandingApiError } from "@/features/marketing/lib/landing-api-error";

function getBaseUrl() {
  if (process.env.APP_URL) {
    return getAppBaseUrl();
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function landingHeaders(): HeadersInit {
  const key = process.env.LANDING_API_KEY;
  if (!key) throw new Error("LANDING_API_KEY is not set");
  return internalFetchHeaders({ "X-Landing-Key": key });
}

async function fetchLanding<T>(
  path: string,
  init?: RequestInit & { cacheTags?: string[]; noStore?: boolean },
): Promise<T> {
  const { cacheTags, noStore, ...rest } = init ?? {};
  const res = await fetch(`${getBaseUrl()}/api/public${path}`, {
    ...rest,
    headers: {
      ...landingHeaders(),
      ...(rest.headers ?? {}),
    },
    ...(noStore
      ? { cache: "no-store" as const }
      : {
          next: {
            revalidate: 60,
            ...(cacheTags?.length ? { tags: cacheTags } : {}),
          },
        }),
  });
  if (!res.ok) {
    throw new LandingApiError(res.status, path);
  }
  return res.json() as Promise<T>;
}

export async function getPublicVehicleBySlug(slug: string) {
  return fetchLanding<VehiclePublic>(`/vehicles/${encodeURIComponent(slug)}`, {
    cacheTags: [LANDING_VEHICLES_TAG],
    noStore: true,
  });
}

export async function getPublicVehicles(params?: {
  category?: string;
  search?: string;
  budget?: number;
}) {
  const q = new URLSearchParams();
  if (params?.category) q.set("category", params.category);
  if (params?.search) q.set("search", params.search);
  if (params?.budget != null) q.set("budget", String(params.budget));
  const qs = q.toString();
  return fetchLanding<{ items: VehiclePublic[]; total: number }>(
    `/vehicles${qs ? `?${qs}` : ""}`,
    { cacheTags: [LANDING_VEHICLES_TAG] },
  );
}

export async function getPublicBlog(limit = 12, offset = 0) {
  return fetchLanding<{
    items: BlogSummary[];
    total: number;
    limit: number;
    offset: number;
  }>(`/blog?limit=${limit}&offset=${offset}`);
}

export async function getPublicBlogPost(slug: string) {
  return fetchLanding<
    BlogSummary & {
      bodyMd: string;
      ctaLabel: string | null;
      ctaHref: string | null;
      viewCount: number;
    }
  >(`/blog/${slug}`, { noStore: true });
}

export async function getPublicPromo() {
  return fetchLanding<{
    dateLabel: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
    themeId: string;
  } | null>("/promo", { cacheTags: [LANDING_PROMO_TAG] });
}

export async function getPublicSiteSettings() {
  return fetchLanding<LandingSiteSettings>("/site-settings", {
    cacheTags: [LANDING_SITE_SETTINGS_TAG],
  });
}