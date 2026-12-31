import { PromoForm } from "@/features/admin/components/promo-form";
import { requireAdmin } from "@/features/admin/lib/session";

export default async function LandingPromoAdminPage() {
  await requireAdmin();
  return <PromoForm />;
}