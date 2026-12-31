import { DEFAULT_LANDING_SITE_SETTINGS } from "@/features/marketing/lib/landing-site-settings";
import { getPublicSiteSettings } from "@/features/marketing/lib/landing-api";
import { marketingJsonResponse } from "@/server/modules/landing/lib/marketing-route-cache";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getPublicSiteSettings();
    return marketingJsonResponse(data);
  } catch {
    return marketingJsonResponse(DEFAULT_LANDING_SITE_SETTINGS, { status: 502 });
  }
}