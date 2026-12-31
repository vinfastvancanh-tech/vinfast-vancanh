/**
 * Kiểu dữ liệu + mẫu admin (prefill). PDP public chỉ dùng `vehicle.pdpHighlights` từ API.
 */

export type PdpHighlightSlideMock = {
  id: string;
  description: string;
  imageDesktopSrc: string;
  imageMobileSrc: string;
  sortOrder: number;
};

export type PdpHighlightsPreset = {
  sectionTitle: string;
  slides: PdpHighlightSlideMock[];
};

const AMIO_SLIDER_SRC: Record<string, string> = {
  "1-desktop": "/api/media/vehicles/pdp/highlights/b5c0cdb7-ac0d-4664-ba84-205c7c42e18e/hinh-anh-vinfast-amio-s-slider-content-1-desktop.webp",
  "1-mobile": "/api/media/vehicles/pdp/highlights/9251ab58-facf-4421-a0b8-a0deac98f6f9/hinh-anh-vinfast-amio-s-slider-content-1-mobile.webp",
  "2-desktop": "/api/media/vehicles/pdp/highlights/09d154c6-c15e-4d66-acac-5892048c9732/hinh-anh-vinfast-amio-s-slider-content-2-desktop.webp",
  "2-mobile": "/api/media/vehicles/pdp/highlights/cfc98910-f1de-4a94-b01a-2f3b8efcfcf6/hinh-anh-vinfast-amio-s-slider-content-2-mobile.webp",
  "3-desktop": "/api/media/vehicles/pdp/highlights/5a393a39-eb53-405f-999b-1ee947ec3e4c/hinh-anh-vinfast-amio-s-slider-content-3-desktop.webp",
  "3-mobile": "/api/media/vehicles/pdp/highlights/d13041e5-0de4-49db-add6-c5e94bc88454/hinh-anh-vinfast-amio-s-slider-content-3-mobile.webp",
  "4-desktop": "/api/media/vehicles/pdp/highlights/0f2538bb-67a3-406c-bd84-60353ee14924/hinh-anh-vinfast-amio-s-slider-content-4-desktop.webp",
  "4-mobile": "/api/media/vehicles/pdp/highlights/45d9abe2-854c-4187-b5a3-934e9378b527/hinh-anh-vinfast-amio-s-slider-content-4-mobile.webp",
  "5-desktop": "/api/media/vehicles/pdp/highlights/94804c61-2580-4e7d-b291-90bfa530ad72/hinh-anh-vinfast-amio-s-slider-content-5-desktop.webp",
  "5-mobile": "/api/media/vehicles/pdp/highlights/d7694951-11ca-44f9-b5ad-5e01c4b63d82/hinh-anh-vinfast-amio-s-slider-content-5-mobile.webp",
};

function amioSliderSrc(index: number, variant: "desktop" | "mobile") {
  return AMIO_SLIDER_SRC[`${index}-${variant}`] ?? "";
}

const AMIO_S_HIGHLIGHTS: PdpHighlightsPreset = {
  sectionTitle: "Công nghệ Pin tiên tiến",
  slides: [
    {
      id: "slider-1",
      sortOrder: 1,
      description:
        "Màn hình LED color hiện đại, đem tới độ phân giải và tương phản cao, giúp hiển thị thông số rõ ràng, sống động.",
      imageDesktopSrc: amioSliderSrc(1, "desktop"),
      imageMobileSrc: amioSliderSrc(1, "mobile"),
    },
    {
      id: "slider-2",
      sortOrder: 2,
      description:
        "Cốp xe rộng rãi 12L phù hợp với nhu cầu sử dụng hàng ngày của học sinh.",
      imageDesktopSrc: amioSliderSrc(2, "desktop"),
      imageMobileSrc: amioSliderSrc(2, "mobile"),
    },
    {
      id: "slider-3",
      sortOrder: 3,
      description:
        "Pin đặt dưới sàn để chân, vị trí để chân sau tách rời giúp tư thế ngồi thư thái và thoải mái.",
      imageDesktopSrc: amioSliderSrc(3, "desktop"),
      imageMobileSrc: amioSliderSrc(3, "mobile"),
    },
    {
      id: "slider-4",
      sortOrder: 4,
      description:
        "Hệ thống giảm xóc với giảm chấn thủy lực, hỗ trợ xe di chuyển êm ái trên nhiều địa hình.",
      imageDesktopSrc: amioSliderSrc(4, "desktop"),
      imageMobileSrc: amioSliderSrc(4, "mobile"),
    },
    {
      id: "slider-5",
      sortOrder: 5,
      description:
        "Trang bị phanh cơ đảm bảo an toàn trên mọi hành trình.",
      imageDesktopSrc: amioSliderSrc(5, "desktop"),
      imageMobileSrc: amioSliderSrc(5, "mobile"),
    },
  ],
};

const BY_SLUG: Record<string, PdpHighlightsPreset> = {
  "amio-s": AMIO_S_HIGHLIGHTS,
};

export function resolvePdpHighlightsPreset(
  slug: string,
): PdpHighlightsPreset | null {
  return BY_SLUG[slug] ?? null;
}

export function emptyPdpHighlightsPreset(): PdpHighlightsPreset {
  return { sectionTitle: "", slides: [] };
}

export function sortPdpHighlightSlides(
  preset: PdpHighlightsPreset,
): PdpHighlightSlideMock[] {
  return [...preset.slides].sort((a, b) => a.sortOrder - b.sortOrder);
}