import type { Metadata } from "next";
import {
  absoluteSeoUrl,
  defaultSiteOpenGraph,
  getSeoCanonicalOrigin,
  getSeoDefaultOgImageUrl,
  isSeoIndexingEnabled,
  seoCanonicalPath,
} from "@/features/marketing/lib/seo-origin";

export type BuildSeoMetadataInput = {
  title: string;
  description: string;
  /** Đường dẫn tuyệt đối trên domain chính, vd. `/tin-tuc` hoặc `/xe/klara-s` */
  pathname: string;
  ogImage?: string | null;
  ogImageAlt?: string;
  ogImageSize?: { width: number; height: number };
  ogType?: "website" | "article";
};

export function buildSeoMetadata(input: BuildSeoMetadataInput): Metadata {
  const site = defaultSiteOpenGraph();
  const canonical = seoCanonicalPath(input.pathname);
  const ogImage = absoluteSeoUrl(input.ogImage) ?? getSeoDefaultOgImageUrl();
  const indexing = isSeoIndexingEnabled();

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    robots: indexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: input.ogType ?? "website",
      locale: "vi_VN",
      url: canonical,
      siteName: site.siteName,
      title: input.title,
      description: input.description,
      images: [{ url: ogImage, alt: input.ogImageAlt || input.title, ...input.ogImageSize }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: input.ogImageAlt ? [{ url: ogImage, alt: input.ogImageAlt }] : [ogImage],
    },
  };
}

export function rootMetadataBase(): Metadata {
  const site = defaultSiteOpenGraph();
  const indexing = isSeoIndexingEnabled();

  return {
    metadataBase: new URL(getSeoCanonicalOrigin()),
    title: {
      default: site.title,
      template: `%s | ${site.siteName}`,
    },
    description: site.description,
    robots: indexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: site.siteName,
      title: site.title,
      description: site.description,
      images: [{ url: getSeoDefaultOgImageUrl(), alt: site.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
      images: [getSeoDefaultOgImageUrl()],
    },
  };
}