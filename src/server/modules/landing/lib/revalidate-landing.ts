import { revalidatePath, revalidateTag } from "next/cache";
import { bumpVehiclePublicCacheVersion } from "@/server/modules/vehicle/lib/public-vehicle-cache";

export const LANDING_VEHICLES_TAG = "landing-vehicles";
export const LANDING_PROMO_TAG = "landing-promo";
export const LANDING_SITE_SETTINGS_TAG = "landing-site-settings";

/** Gọi sau khi admin sửa danh mục xe để trang chủ không giữ bản cache cũ. */
export function revalidateLandingVehicles() {
  void bumpVehiclePublicCacheVersion();
  revalidateTag(LANDING_VEHICLES_TAG, { expire: 0 });
  revalidatePath("/");
}

export function revalidateLandingPromo() {
  revalidateTag(LANDING_PROMO_TAG, { expire: 0 });
  revalidatePath("/");
}

export function revalidateLandingSiteSettings() {
  revalidateTag(LANDING_SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/");
}