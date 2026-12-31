import type {
  BlogListResponse,
  BlogPostPublic,
  LandingPromoPublic,
  LandingSiteSettings,
  VehicleListParams,
  VehiclePublic,
  VehiclesListResponse,
} from "@/features/marketing/lib/landing-api-types";

async function fetchMarketing<T>(path: string): Promise<T> {
  const res = await fetch(path, {
    credentials: "same-origin",
  });
  if (!res.ok) {
    throw new Error(`Marketing API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchMarketingVehicles(params?: VehicleListParams) {
  const q = new URLSearchParams();
  if (params?.category) q.set("category", params.category);
  if (params?.search) q.set("search", params.search);
  if (params?.budget != null) q.set("budget", String(params.budget));
  const qs = q.toString();
  return fetchMarketing<VehiclesListResponse>(
    `/api/marketing/vehicles${qs ? `?${qs}` : ""}`,
  );
}

export function fetchMarketingBlog(limit = 12, offset = 0) {
  return fetchMarketing<BlogListResponse>(
    `/api/marketing/blog?limit=${limit}&offset=${offset}`,
  );
}

export function fetchMarketingBlogPost(slug: string) {
  return fetchMarketing<BlogPostPublic>(
    `/api/marketing/blog/${encodeURIComponent(slug)}`,
  );
}

export function fetchMarketingPromo() {
  return fetchMarketing<LandingPromoPublic>("/api/marketing/promo");
}

export function fetchMarketingSiteSettings() {
  return fetchMarketing<LandingSiteSettings>("/api/marketing/site-settings");
}

export function fetchMarketingVehicleBySlug(slug: string) {
  return fetchMarketing<VehiclePublic>(
    `/api/marketing/vehicles/${encodeURIComponent(slug)}`,
  );
}