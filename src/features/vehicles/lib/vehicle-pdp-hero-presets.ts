/** Tagline / ảnh tuỳ chọn theo slug — PDP public (không còn admin DB). */
export type PdpHeroContent = {
  vehicleImageSrc: string;
  vehicleImageDesktopSrc?: string;
  skylineMobileSrc?: string;
  skylineDesktopSrc?: string;
  tagline?: string;
};

const PRESETS: Record<string, PdpHeroContent> = {
  "amio-s": {
    vehicleImageSrc: "",
    vehicleImageDesktopSrc: "",
    tagline: "Siêu phẩm xe học đường",
  },
};

export function emptyPdpHeroContent(): PdpHeroContent {
  return {
    tagline: "",
    vehicleImageSrc: "",
    vehicleImageDesktopSrc: "",
    skylineMobileSrc: "",
    skylineDesktopSrc: "",
  };
}

export function resolvePdpHeroPreset(slug: string): PdpHeroContent | null {
  return PRESETS[slug] ?? null;
}

/** @deprecated dùng PdpHeroContent */
export type PdpHeroPreset = PdpHeroContent;