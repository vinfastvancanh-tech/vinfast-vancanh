import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import type { PdpFeaturesPreset } from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import type { PdpHighlightsPreset } from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";
import type { PdpSpecsPreset } from "@/features/vehicles/lib/vehicle-pdp-specs-presets";
import type { VehiclePdpSummaryDbSlice } from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";

export type VehiclePublic = {
  id: string;
  slug: string;
  name: string;
  category: string;
  priceWithBattery: number;
  priceRentBattery: number | null;
  heroImage: string | null;
  colorVariants: {
    id: string;
    label: string;
    imageSrc: string;
    sort: number;
    colorCode: string;
    colorKey?: string;
  }[];
  defaultColorId: string | null;
  vinfastSourceUrl: string | null;
  specNote: string | null;
  catalogOnlyPriceLabel: boolean;
  pdpSpecs?: PdpSpecsPreset | null;
  pdpSummary?: VehiclePdpSummaryDbSlice | null;
  pdpFeatures?: PdpFeaturesPreset | null;
  pdpHighlights?: PdpHighlightsPreset | null;
};

export type BlogSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  coverImageAlt?: string;
  publishedAt: string | null;
  tags: string[];
  viewCount: number;
};

export type BlogPostPublic = BlogSummary & {
  bodyMd: string;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export type LandingPromoPublic = {
  dateLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  themeId: string;
} | null;

export type VehiclesListResponse = {
  items: VehiclePublic[];
  total: number;
};

export type BlogListResponse = {
  items: BlogSummary[];
  total: number;
  limit: number;
  offset: number;
};

export type { LandingSiteSettings };

export type VehicleListParams = {
  category?: string;
  search?: string;
  budget?: number;
};