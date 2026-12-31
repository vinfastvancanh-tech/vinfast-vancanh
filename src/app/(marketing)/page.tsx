import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { ContactSection } from "@/features/marketing/components/contact-section";
import { DealerIntroSection } from "@/features/marketing/components/dealer-intro-section";
import { HeroCarousel } from "@/features/marketing/components/hero-carousel";
import { NewsPreview } from "@/features/marketing/components/news-preview";
import { PromoBanner } from "@/features/marketing/components/promo-banner";
import { ServicesSection } from "@/features/marketing/components/services-section";
import { VehicleCatalog } from "@/features/marketing/components/vehicle-catalog";
import { emptyLanding } from "@/features/marketing/lib/landing-fallback";
import { LANDING_HOME_BLOG_PREVIEW_LIMIT } from "@/features/marketing/lib/landing-home";
import { prefetchLandingHomePage } from "@/features/marketing/lib/landing-prefetch.server";
import type {
  BlogListResponse,
  LandingPromoPublic,
  VehiclesListResponse,
} from "@/features/marketing/lib/landing-api-types";
import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import { DEFAULT_LANDING_SITE_SETTINGS } from "@/features/marketing/lib/landing-site-settings";
import { landingQueryKeys } from "@/features/marketing/lib/landing-query-keys";
import { getServerQueryClient } from "@/features/marketing/lib/query-client";
import { buildSeoMetadata } from "@/features/marketing/lib/seo-metadata";
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_HOME_TITLE,
} from "@/features/marketing/lib/seo-site";

export const revalidate = 60;

export const metadata = {
  ...buildSeoMetadata({
    title: SITE_HOME_TITLE,
    description: SITE_DEFAULT_DESCRIPTION,
    pathname: "/",
  }),
  title: { absolute: SITE_HOME_TITLE },
};

type HomePageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q: initialSearch } = await searchParams;
  const queryClient = getServerQueryClient();
  await prefetchLandingHomePage(queryClient);

  const vehiclesData = queryClient.getQueryData<VehiclesListResponse>(
    landingQueryKeys.vehicles(),
  );
  const blogData = queryClient.getQueryData<BlogListResponse>(
    landingQueryKeys.blog(LANDING_HOME_BLOG_PREVIEW_LIMIT, 0),
  );
  const promo = queryClient.getQueryData<LandingPromoPublic>(
    landingQueryKeys.promo(),
  );
  const site =
    queryClient.getQueryData<LandingSiteSettings>(landingQueryKeys.siteSettings()) ??
    DEFAULT_LANDING_SITE_SETTINGS;

  const vehicles = vehiclesData?.items ?? emptyLanding.vehicles;
  const posts = blogData?.items ?? emptyLanding.posts;
  const promoBanner = promo ?? emptyLanding.promo;

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HeroCarousel slides={site.heroSlides} />
      <DealerIntroSection settings={site} />
      <PromoBanner promo={promoBanner} />
      <VehicleCatalog
        key={initialSearch?.trim() ?? ""}
        initialVehicles={vehicles}
        initialSearch={initialSearch?.trim() ?? ""}
      />
      <ServicesSection />
      <NewsPreview posts={posts} />
      <ContactSection vehicles={vehicles} settings={site} />
    </HydrationBoundary>
  );
}