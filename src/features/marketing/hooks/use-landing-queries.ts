"use client";

import { useQuery } from "@tanstack/react-query";
import type { VehicleListParams } from "@/features/marketing/lib/landing-api-types";
import {
  blogListQueryOptions,
  blogPostQueryOptions,
  promoQueryOptions,
  siteSettingsQueryOptions,
  vehiclesListQueryOptions,
} from "@/features/marketing/lib/landing-queries.client";

export function useLandingVehiclesQuery(params?: VehicleListParams) {
  return useQuery(vehiclesListQueryOptions(params));
}

export function useLandingBlogQuery(limit: number, offset: number) {
  return useQuery(blogListQueryOptions(limit, offset));
}

export function useLandingBlogPostQuery(slug: string, enabled = true) {
  return useQuery({
    ...blogPostQueryOptions(slug),
    enabled: enabled && slug.length > 0,
  });
}

export function useLandingPromoQuery() {
  return useQuery(promoQueryOptions());
}

export function useLandingSiteSettingsQuery() {
  return useQuery(siteSettingsQueryOptions());
}