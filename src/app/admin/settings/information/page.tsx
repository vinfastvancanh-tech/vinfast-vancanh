import { LandingInformationSettings } from "@/features/admin/components/landing-information-settings";
import { requireAdmin } from "@/features/admin/lib/session";
import { loadLandingSiteSettings } from "@/server/modules/landing/repositories/landing-settings.repository";

export default async function SettingsInformationPage() {
  await requireAdmin();
  const initial = await loadLandingSiteSettings();
  return <LandingInformationSettings initial={initial} />;
}