/**
 * Kiểu dữ liệu + mẫu admin (prefill). PDP public chỉ dùng `vehicle.pdpFeatures` từ API.
 */

export type PdpFeatureInfoItemMock = {
  id: string;
  iconKey: string;
  title: string;
  description: string;
  sortOrder: number;
  /** Ảnh riêng từng mục — optional */
  imageSrc?: string | null;
  /** Tối đa 2 — hiển thị khối nổi bật phía dưới */
  isHighlighted: boolean;
};

export type PdpFeaturesPreset = {
  /** Khác `hero.tagline` — cùng copy được nhưng field riêng */
  sectionLabel: string;
  headline: string;
  stageImageDesktopSrc: string;
  stageImageMobileSrc: string;
  infoItems: PdpFeatureInfoItemMock[];
};

const AMIO_S_FEATURES: PdpFeaturesPreset = {
  sectionLabel: "Siêu phẩm xe học đường",
  headline: "Không bằng lái - Đậm cá tính - Bật chất riêng",
  stageImageDesktopSrc:
    "/api/media/vehicles/pdp/features/65c24448-4394-4ce9-93e3-5db9c75892e1/hinh-anh-vinfast-amio-s-information-banner-desktop.webp",
  stageImageMobileSrc:
    "/api/media/vehicles/pdp/features/09cc5eae-ee81-4383-a7d9-01d4494031e8/hinh-anh-vinfast-amio-s-information-banner-mobile.webp",
  infoItems: [
    {
      id: "cong-nang",
      iconKey: "icon-lightning",
      title: "CÔNG NĂNG",
      description:
        "Tích hợp bàn đạp linh hoạt, dễ sử dụng. Không yêu cầu bằng lái, phù hợp với học sinh.",
      sortOrder: 0,
      isHighlighted: false,
    },
    {
      id: "kieu-dang",
      iconKey: "icon-pen-outlined",
      title: "KIỂU DÁNG",
      description:
        "Diện mạo cá tính, chất riêng; bảng màu trendy thời thượng, chuẩn vibe học đường.",
      sortOrder: 1,
      isHighlighted: false,
    },
    {
      id: "an-toan",
      iconKey: "icon-shield-outlined",
      title: "AN TOÀN",
      description:
        "Trang bị hệ thống phanh cơ, giảm xóc hiện đại, đảm bảo an toàn trên mọi hành trình.",
      sortOrder: 2,
      isHighlighted: false,
    },
    {
      id: "chong-nuoc",
      iconKey: "icon-chip-outlined",
      title: "CHỐNG NƯỚC",
      description:
        "Tiêu chuẩn chống nước IP67. Động cơ có khả năng chống nước vượt trội ở mức nước ngập sâu 0,5m trong thời gian 30 phút.",
      sortOrder: 3,
      isHighlighted: false,
    },
    {
      id: "pin-lfp",
      iconKey: "icon-lightning",
      title: "Công nghệ pin LFP",
      description:
        "Tăng công suất động cơ. Giảm thiểu tiêu hao không cần thiết. Ổn định & an toàn hơn.",
      sortOrder: 4,
      isHighlighted: true,
    },
    {
      id: "bao-quan-pin",
      iconKey: "swap-icon-battery",
      title: "Cách bảo quản thông minh",
      description:
        "Duy trì dung lượng trên 20% trong quá trình sử dụng. Cắm sạc khi dung lượng pin thấp hơn 20%. Không nên sạc khi nhiệt độ pin cao hơn 45°C, hệ thống sẽ không nhận sạc khi pin nóng ở nhiệt độ trên 50°C.",
      sortOrder: 5,
      isHighlighted: true,
    },
  ],
};

const PRESETS: Record<string, PdpFeaturesPreset> = {
  "amio-s": AMIO_S_FEATURES,
};

export function resolvePdpFeaturesPreset(slug: string): PdpFeaturesPreset | null {
  return PRESETS[slug] ?? null;
}

export function emptyPdpFeaturesPreset(): PdpFeaturesPreset {
  return {
    sectionLabel: "",
    headline: "",
    stageImageDesktopSrc: "",
    stageImageMobileSrc: "",
    infoItems: [],
  };
}

export function getPdpFeatureCallouts(preset: PdpFeaturesPreset) {
  return preset.infoItems
    .filter((item) => !item.isHighlighted)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getPdpFeatureHighlights(preset: PdpFeaturesPreset) {
  return preset.infoItems
    .filter((item) => item.isHighlighted)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 2);
}