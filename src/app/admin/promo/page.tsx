import { redirect } from "next/navigation";

export default function LegacyPromoRedirect() {
  redirect("/admin/landing/promo");
}