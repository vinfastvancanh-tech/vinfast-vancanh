import type { LandingSiteSettings, SocialLinks } from "./landing-site-settings";
import { isVerifiedShowroomAddress } from "@/features/seo/lib/dealer-postal-address";

// Reviewed public identities of the Vân Canh showroom. CMS links alone do
// not establish identity. Review new accounts before adding them to sameAs.
// The configured Zalo phone link is a contact method, not a verified profile.
const profiles = {
  facebook: "https://www.facebook.com/profile.php?id=61595330301534",
  youtube: "https://www.youtube.com/channel/UCVMWX-K_b34SHSZ0NFnoZ4g",
  tiktok: "https://www.tiktok.com/@vinfastvancanh",
} as const;

export function isShowroomHotline(phone: string | null | undefined): boolean {
  const number = phone?.replace(/[\s.-]/g, "");
  return number === "0926973366" || number === "+84926973366";
}

export function verifiedDealerProfiles(
  settings: Pick<LandingSiteSettings, "addressLine" | "phone" | "socialLinks">,
): SocialLinks {
  if (!isVerifiedShowroomAddress(settings.addressLine) || !isShowroomHotline(settings.phone)) {
    return {};
  }

  const links: SocialLinks = {};
  for (const key of ["facebook", "youtube", "tiktok"] as const) {
    const configured = settings.socialLinks?.[key]?.trim();
    if (!configured || configured === profiles[key] ||
        (key === "facebook" && configured === profiles.facebook + "&locale=vi_VN")) {
      links[key] = profiles[key];
    }
  }
  return links;
}
