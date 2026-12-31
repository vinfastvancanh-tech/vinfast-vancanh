import { queryOptions } from "@tanstack/react-query";
import {
  fetchMarketingBlog,
  fetchMarketingBlogPost,
  fetchMarketingPromo,
  fetchMarketingSiteSettings,
  fetchMarketingVehicleBySlug,
  fetchMarketingVehicles,
} from "@/features/marketing/lib/landing-api-client";
import type { VehicleListParams } from "@/features/marketing/lib/landing-api-types";
import { landingQueryKeys } from "@/features/marketing/lib/landing-query-keys";

export function vehiclesListQueryOptions(params?: VehicleListParams) {
  return queryOptions({
    queryKey: landingQueryKeys.vehicles(params),
    queryFn: () => fetchMarketingVehicles(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function vehicleBySlugQueryOptions(slug: string) {
  return queryOptions({
    queryKey: landingQueryKeys.vehicleBySlug(slug),
    queryFn: () => fetchMarketingVehicleBySlug(slug),
    staleTime: 5 * 60 * 1000,
  });
}

export function blogListQueryOptions(limit: number, offset: number) {
  return queryOptions({
    queryKey: landingQueryKeys.blog(limit, offset),
    queryFn: () => fetchMarketingBlog(limit, offset),
    staleTime: 5 * 60 * 1000,
  });
}

export function blogPostQueryOptions(slug: string) {
  return queryOptions({
    queryKey: landingQueryKeys.blogPost(slug),
    queryFn: () => fetchMarketingBlogPost(slug),
    staleTime: 5 * 60 * 1000,
  });
}

export function promoQueryOptions() {
  return queryOptions({
    queryKey: landingQueryKeys.promo(),
    queryFn: () => fetchMarketingPromo(),
    staleTime: 60 * 1000,
  });
}

export function siteSettingsQueryOptions() {
  return queryOptions({
    queryKey: landingQueryKeys.siteSettings(),
    queryFn: () => fetchMarketingSiteSettings(),
    staleTime: 5 * 60 * 1000,
  });
}