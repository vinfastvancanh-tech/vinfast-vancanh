import { AnalyticsConsentControl } from "@/features/marketing/components/analytics-consent";
import { JsonLdOrganization } from "@/features/seo/components/json-ld";
import { MarketingEventListener } from "@/features/marketing/components/marketing-event-listener";
import { SiteFooter } from "@/features/marketing/components/site-footer";
import { SiteHeader } from "@/features/marketing/components/site-header";
import { getPublicPromo, getPublicSiteSettings } from "@/features/marketing/lib/landing-api";
import { DEFAULT_LANDING_SITE_SETTINGS } from "@/features/marketing/lib/landing-site-settings";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, promo] = await Promise.all([
    getPublicSiteSettings().catch(() => DEFAULT_LANDING_SITE_SETTINGS),
    getPublicPromo().catch(() => null),
  ]);
  return (
    <>
      <MarketingEventListener />
      <JsonLdOrganization settings={site} />
      <SiteHeader showPromo={Boolean(promo)} />
      <main className="relative z-0 bg-white">{children}</main>
      <SiteFooter settings={site} />
      <AnalyticsConsentControl />
    </>
  );
}