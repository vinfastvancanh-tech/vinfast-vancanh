import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import {
  getPublicBlog,
  getPublicPromo,
  getPublicSiteSettings,
  getPublicVehicles,
} from "@/features/marketing/lib/landing-api";
import { LANDING_HOME_BLOG_PREVIEW_LIMIT } from "@/features/marketing/lib/landing-home";
import { landingQueryKeys } from "@/features/marketing/lib/landing-query-keys";

export async function prefetchLandingHomePage(queryClient: QueryClient) {
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: landingQueryKeys.vehicles(),
      queryFn: () => getPublicVehicles(),
    }),
    queryClient.prefetchQuery({
      queryKey: landingQueryKeys.blog(LANDING_HOME_BLOG_PREVIEW_LIMIT, 0),
      queryFn: () => getPublicBlog(LANDING_HOME_BLOG_PREVIEW_LIMIT, 0),
    }),
    queryClient.prefetchQuery({
      queryKey: landingQueryKeys.promo(),
      queryFn: () => getPublicPromo(),
    }),
    queryClient.prefetchQuery({
      queryKey: landingQueryKeys.siteSettings(),
      queryFn: () => getPublicSiteSettings(),
    }),
  ]);
}

export async function prefetchLandingBlogIndex(
  queryClient: QueryClient,
  limit = 24,
  offset = 0,
) {
  await queryClient.prefetchQuery({
    queryKey: landingQueryKeys.blog(limit, offset),
    queryFn: () => getPublicBlog(limit, offset),
  });
}