/**
 * Bảo hành PDP — cố định mọi trang; sau có thể override trong `pdp_content.warranty`.
 * @see docs/vinfast-ebike-pdp/16-warranty-db-pending.md
 */

import { resolvePdpIconSrc } from "@/features/vehicles/lib/vehicle-pdp-icons";

export const PDP_WARRANTY_ICON_EBIKE_SRC =
  resolvePdpIconSrc("icon-ebike") ?? "/assets/e-scooter/icons/icon-ebike.svg";

export const PDP_WARRANTY_ICON_BATTERY_SRC =
  resolvePdpIconSrc("swap-icon-battery") ??
  "/assets/e-scooter/icons/swap-icon-battery.svg";

export const PDP_WARRANTY_BACKGROUND_SRC =
  "/api/media/vehicles/pdp/features/0d481c3f-2f89-4c71-8cdf-76d5d5f1d734/warranty-background.webp";

export type PdpWarrantyCardContent = {
  label: string;
  value: string;
};

export type PdpWarrantyContent = {
  sectionTitle: string;
  vehicle: PdpWarrantyCardContent;
  battery: PdpWarrantyCardContent;
};

export const PDP_WARRANTY_CONTENT: PdpWarrantyContent = {
  sectionTitle: "Thời hạn bảo hành xe máy điện",
  vehicle: {
    label: "Thời hạn bảo hành xe",
    value: "6 năm/không giới hạn số km",
  },
  battery: {
    label: "Thời hạn bảo hành pin",
    value: "8 năm/không giới hạn số km",
  },
};
// VinFast's model FAQ and current official warranty policy both distinguish
// Evo Lite Neo's 12V lead-acid battery from LFP battery vehicles.
export function warrantyContentForVehicle(slug: string): PdpWarrantyContent {
  if (slug === "evo-lite-neo") {
    return {
      sectionTitle: "Thời hạn bảo hành xe máy điện",
      vehicle: { label: "Thời hạn bảo hành xe", value: "3 năm/không giới hạn số km" },
      battery: { label: "Thời hạn bảo hành ắc quy 12V", value: "1 năm/không giới hạn số km" },
    };
  }
  return PDP_WARRANTY_CONTENT;
}
