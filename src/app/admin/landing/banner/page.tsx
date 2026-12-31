import { LandingBannerSettings } from "@/features/admin/components/landing-banner-settings";
import { requireAdmin } from "@/features/admin/lib/session";
import { loadLandingSiteSettings } from "@/server/modules/landing/repositories/landing-settings.repository";

export default async function LandingBannerAdminPage() {
  await requireAdmin();
  const initial = await loadLandingSiteSettings();
  return <LandingBannerSettings initial={initial} />;
}