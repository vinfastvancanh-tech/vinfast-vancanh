import { isShowroomHotline, verifiedDealerProfiles } from "@/features/marketing/lib/verified-dealer-profiles";
import { DEALER_GUIDES } from "@/features/marketing/lib/dealer-guides";
import { verifiedShowroomMapTargets } from "@/features/marketing/lib/verified-showroom-map";
import { buildDealerPostalAddress } from "@/features/seo/lib/dealer-postal-address";
import type { BlogPostPublic } from "@/features/marketing/lib/landing-api-types";
import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import {
  absoluteSeoUrl,
  getSeoCanonicalOrigin,
  getSeoDefaultOgImageUrl,
  seoCanonicalPath,
} from "@/features/marketing/lib/seo-origin";
import {
  DEFAULT_LANDING_SITE_SETTINGS,
  splitAboutParagraphs,
} from "@/features/marketing/lib/landing-site-settings";
import { SITE_DEALER_NAME } from "@/features/marketing/lib/seo-site";

/** One stable organization identity is shared across dealer, offer and article nodes. */
export function dealerEntityId(): string {
  return seoCanonicalPath("/#dealer");
}

/** Only emit a genuine Google Maps URL taken from the public dealer settings.
 * Avoid the generic fallback search link, unverified redirectors and non-map URLs.
 */
function mapUrlForDealer(value: string | undefined): string | undefined {
  const candidate = value?.trim();
  if (!candidate || candidate === DEFAULT_LANDING_SITE_SETTINGS.mapsUrl) {
    return undefined;
  }

  try {
    const url = new URL(candidate);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !["google.com", "www.google.com", "maps.google.com"].includes(url.hostname)
    ) {
      return undefined;
    }

    const path = url.pathname.replace(/\/$/, "");
    const isMapSearch =
      path === "/maps/search" &&
      url.searchParams.get("api") === "1" &&
      Boolean(url.searchParams.get("query")?.trim());
    const isMapPlace = path.startsWith("/maps/place/") && path.length > "/maps/place/".length;
    return isMapSearch || isMapPlace ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export type DealerJsonLdSettings = Pick<
  LandingSiteSettings,
  | "aboutTitle"
  | "aboutBody"
  | "addressLine"
  | "mapsUrl"
  | "phone"
  | "email"
  | "socialLinks"
>;

export function buildDealerJsonLd(settings: DealerJsonLdSettings): Record<string, unknown> {
  const sameAs = Object.values(verifiedDealerProfiles(settings));
  const dealerName = SITE_DEALER_NAME;
  const aboutLead = splitAboutParagraphs(settings.aboutBody ?? "")[0];

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MotorcycleDealer",
    "@id": dealerEntityId(),
    name: dealerName,
    url: getSeoCanonicalOrigin(),
    image: getSeoDefaultOgImageUrl(),
    description: aboutLead || dealerName,
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "18:00",
    }],
  };

  const postalAddress = buildDealerPostalAddress(settings.addressLine);
  if (postalAddress) data.address = postalAddress;
  const targets = verifiedShowroomMapTargets(settings.addressLine, settings.mapsUrl);
  const mapUrl = mapUrlForDealer(targets?.link ?? settings.mapsUrl);
  if (mapUrl) data.hasMap = mapUrl;
  // Pin coordinates are corroborated by the exact verified place URL and the
  // independent public OSM/Mapcarta listing. Never inherit them for a new CMS
  // address or unverified map URL. These are the !3d/!4d pin, not map viewport.
  if (targets && mapUrl) {
    data.geo = {
      "@type": "GeoCoordinates",
      latitude: 21.0348508,
      longitude: 105.737097,
    };
  }
  const phone = settings.phone?.trim();
  if (phone) {
    // Only normalize the known public showroom hotline; preserve future edits.
    data.telephone = isShowroomHotline(phone) ? "+84926973366" : phone;
  }
  if (settings.email?.trim()) {
    data.email = settings.email.trim();
  }
  if (sameAs.length > 0) {
    data.sameAs = sameAs;
  }

  return data;
}

export type VehicleProductJsonLdInput = {
  slug: string;
  name: string;
  description?: string | null;
  imageSrc?: string | null;
  priceWithBattery?: number | null;
  catalogOnlyPriceLabel?: boolean;
};

export function buildProductJsonLd({
  slug,
  name,
  description,
  imageSrc,
  priceWithBattery,
  catalogOnlyPriceLabel,
}: VehicleProductJsonLdInput): Record<string, unknown> {
  const productName = name.startsWith("VinFast") ? name : `VinFast ${name}`;
  const pageUrl = seoCanonicalPath(`/xe/${slug}`);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${pageUrl}#product`,
    name: productName,
    description: description?.trim() || productName,
    brand: { "@type": "Brand", name: "VinFast" },
    url: pageUrl,
  };

  const image = absoluteSeoUrl(imageSrc);
  if (image) data.image = image;

  if (!catalogOnlyPriceLabel && priceWithBattery != null && Number.isFinite(priceWithBattery) && priceWithBattery > 0) {
    data.offers = {
      "@type": "Offer",
      "@id": `${pageUrl}#offer`,
      priceCurrency: "VND",
      price: Math.round(priceWithBattery * 1_000_000),
      description: "Giá xe theo cấu hình công bố, chưa gồm phí đăng ký.",
      url: pageUrl,
      seller: {
        "@type": "MotorcycleDealer",
        "@id": dealerEntityId(),
        name: SITE_DEALER_NAME,
      },
    };
  }

  return data;
}

export function buildArticleJsonLd(post: BlogPostPublic): Record<string, unknown> {
  const pageUrl = seoCanonicalPath(`/tin-tuc/${post.slug}`);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt ?? undefined,
    mainEntityOfPage: pageUrl,
    author: {
      "@type": "Organization",
      "@id": dealerEntityId(),
      name: SITE_DEALER_NAME,
    },
    publisher: {
      "@type": "Organization",
      "@id": dealerEntityId(),
      name: SITE_DEALER_NAME,
      logo: {
        "@type": "ImageObject",
        url: getSeoDefaultOgImageUrl(),
      },
    },
  };

  // The public article route resolves only published posts. Reference the
  // existing MotorcycleDealer (both Organization and Place) in this document.
  const guide = DEALER_GUIDES.find(({ slug, headline, excerptEvidence }) =>
    post.slug === slug && post.title.trim() === headline && post.excerpt.includes(excerptEvidence),
  );
  if (guide) {
    data.about = {
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      serviceType: guide.serviceType,
      url: pageUrl,
      provider: { "@id": dealerEntityId() },
      availableChannel: {
        "@type": "ServiceChannel",
        serviceLocation: { "@id": dealerEntityId() },
      },
    };
  }

  const cover = absoluteSeoUrl(post.coverImage);
  if (cover) data.image = cover;

  return data;
}
