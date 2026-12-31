import { SiteFooter } from "@/features/marketing/components/site-footer";
import { SiteHeader } from "@/features/marketing/components/site-header";
import { MarketingNotFoundView } from "@/features/marketing/components/marketing-not-found-view";
import { getPublicSiteSettings } from "@/features/marketing/lib/landing-api";
import { DEFAULT_LANDING_SITE_SETTINGS } from "@/features/marketing/lib/landing-site-settings";

export default async function RootNotFound() {
  let site = DEFAULT_LANDING_SITE_SETTINGS;
  try {
    site = await getPublicSiteSettings();
  } catch {
    /* fallback */
  }

  return (
    <>
      <SiteHeader />
      <main>
        <MarketingNotFoundView />
      </main>
      <SiteFooter settings={site} />
    </>
  );
}