/**
 * Kiểu dữ liệu + mẫu admin (prefill). PDP public chỉ dùng `vehicle.pdpSummary` từ API.
 */

import {
  DEFAULT_PDP_SUMMARY_IMAGE_FRAME,
  type PdpProductSummaryImages,
} from "@/features/vehicles/lib/vehicle-pdp-summary-images";

export type PdpBatteryBadgeKind = "swap" | "dual";

export const PDP_BATTERY_BADGE_LABEL: Record<PdpBatteryBadgeKind, string> = {
  swap: "Xe đổi pin",
  dual: "Xe máy điện 02 pin",
};

/** Gợi ý enum admin (5–6 mẫu); mỗi xe chọn 3, điền value/unit. */
export type PdpKeyFeatureTemplateId =
  | "max_speed_sport"
  | "range_per_charge"
  | "max_power"
  | "range_dual_battery"
  | "charge_time"
  | "battery_warranty";

export type PdpKeyFeatureMock = {
  templateId?: PdpKeyFeatureTemplateId;
  value: string;
  unit: string;
  title: string;
};

export type PdpColorSwatchMock = {
  /** Mã màu (hex) — bắt buộc khi chốt DB */
  colorCode: string;
  /** Ảnh chấm màu — optional, thay cho hex */
  swatchImageSrc?: string;
};

/** Phần summary lưu DB (tiêu đề section + chỉ số + huy hiệu pin). */
export type VehiclePdpSummaryDbSlice = {
  sectionTitle: string;
  batteryBadge: PdpBatteryBadgeKind;
  keyFeatures: PdpKeyFeatureMock[];
};

export type PdpProductSummaryPreset = {
  sectionTitle?: string;
  batteryBadge: PdpBatteryBadgeKind;
  keyFeatures: PdpKeyFeatureMock[];
  /**
   * Khớp `colorVariants[].id` từ API; thiếu id → chỉ hiện label, swatch xám.
   */
  colorSwatchesByVariantId: Record<string, PdpColorSwatchMock>;
  images: PdpProductSummaryImages;
};

const AMIO_S_IMAGES: PdpProductSummaryImages = {
  themeImageSrc: "/api/media/vehicles/colors/025dd3b1-15cd-40ca-97fa-0c7915fc4d63/model-15-0.webp",
  frame: DEFAULT_PDP_SUMMARY_IMAGE_FRAME,
  colorImagesByVariantId: {
    "vinfast-amio-s-mau-do-tuoi": { imageSrc: "/api/media/vehicles/colors/025dd3b1-15cd-40ca-97fa-0c7915fc4d63/model-15-0.webp" },
    "vinfast-amio-s-mau-trang-ngoc-trai": {
      imageSrc: "/api/media/vehicles/colors/01f909da-cba4-4d07-9b31-01c0646e3337/model-15-1.webp",
    },
    "vinfast-amio-s-mau-xanh-ngoc": { imageSrc: "/api/media/vehicles/colors/72d9cd36-af15-4314-ad24-37a2d1489a9e/model-15-2.webp" },
    "vinfast-amio-s-mau-den-bong": { imageSrc: "/api/media/vehicles/colors/65d77b2e-0588-4eee-8b3a-9a584f9fb685/model-15-3.webp" },
    "vinfast-amio-s-mau-xam-xi-mang": { imageSrc: "/api/media/vehicles/colors/6a08e2be-7fd4-4359-9eb8-126f00f57820/model-15-4.webp" },
  },
};

const AMIO_S_SUMMARY: PdpProductSummaryPreset = {
  batteryBadge: "swap",
  keyFeatures: [
    {
      templateId: "max_speed_sport",
      value: "~25",
      unit: "km/h",
      title: "Tốc độ tối đa (1 người 65 kg/Chế độ Sport)",
    },
    {
      templateId: "range_per_charge",
      value: "~65",
      unit: "km/1 lần sạc",
      title: "Quãng đường di chuyển",
    },
    {
      templateId: "max_power",
      value: "~800",
      unit: "W",
      title: "Công suất tối đa",
    },
  ],
  colorSwatchesByVariantId: {
    "vinfast-amio-s-mau-do-tuoi": { colorCode: "#E4002B" },
    "vinfast-amio-s-mau-trang-ngoc-trai": { colorCode: "#E8E8E8" },
    "vinfast-amio-s-mau-xanh-ngoc": { colorCode: "#8FBCBB" },
    "vinfast-amio-s-mau-den-bong": { colorCode: "#1A1A1A" },
    "vinfast-amio-s-mau-xam-xi-mang": { colorCode: "#9AA0A6" },
  },
  images: AMIO_S_IMAGES,
};

const PRESETS: Record<string, PdpProductSummaryPreset> = {
  "amio-s": AMIO_S_SUMMARY,
};

export function resolvePdpProductSummaryPreset(
  slug: string,
): PdpProductSummaryPreset | null {
  return PRESETS[slug] ?? null;
}