import type { BlogPostPublic } from "@/features/marketing/lib/landing-api-types";
import {
  buildArticleJsonLd,
  buildDealerJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
  type DealerJsonLdSettings,
  type VehicleProductJsonLdInput,
} from "@/features/seo/lib/json-ld-data";

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

export function JsonLdOrganization({ settings }: { settings: DealerJsonLdSettings }) {
  return <JsonLdScript data={buildDealerJsonLd(settings)} />;
}

export function JsonLdVehicleProduct(props: VehicleProductJsonLdInput) {
  return <JsonLdScript data={buildProductJsonLd(props)} />;
}

export function JsonLdArticle({ post }: { post: BlogPostPublic }) {
  return <JsonLdScript data={buildArticleJsonLd(post)} />;
}
