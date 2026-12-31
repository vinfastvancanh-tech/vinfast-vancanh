import type { BlogSummary, VehiclePublic } from "@/features/marketing/lib/landing-api-types";

export type PromoData = {
  dateLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
};

export const emptyLanding = {
  vehicles: [] as VehiclePublic[],
  posts: [] as BlogSummary[],
  promo: null as PromoData | null,
};