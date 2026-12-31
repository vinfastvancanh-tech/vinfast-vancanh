/** Banner full màn: bắt buộc đúng tỉ lệ này khi thiết kế / xuất ảnh */
export const FULL_HERO_BANNER_SPEC = {
  width: 1920,
  height: 1080,
  aspectRatio: 16 / 9,
  ratioLabel: "16:9",
  sizeLabel: "1920×1080 px",
} as const;

export type HeroSlideLayout = "split" | "full";

export const HERO_IMAGE_ALT_MAX_LENGTH = 200;

export type HeroSlide = {
  imageSrc: string;
  /** Mô tả nội dung ảnh; để trống nếu ảnh chỉ để trang trí. */
  imageAlt: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  layout: HeroSlideLayout;
  showText: boolean;
};

/** Legacy API clients may omit the new field on a slide update. */
export type HeroSlideWrite = Omit<HeroSlide, "imageAlt"> & {
  imageAlt?: string;
};

export function normalizeHeroImageAlt(value: unknown): string {
  return typeof value === "string"
    ? value.trim().slice(0, HERO_IMAGE_ALT_MAX_LENGTH).trimEnd()
    : "";
}

/** Retain a legacy client's omitted description only for the same image.
 *  An explicitly empty description clears it; never copy a description onto
 *  a different image. Reordered images are matched by unique URL if possible.
 */
export function normalizeHeroSlidesForWrite(
  slides: readonly HeroSlideWrite[],
  previous: readonly Partial<HeroSlide>[] = [],
): HeroSlide[] {
  return slides.map((slide, index) => {
    if (slide.imageAlt !== undefined) return normalizeHeroSlide(slide);
    const imageSrc = slide.imageSrc.trim();
    let previousAlt: string | undefined;
    if (imageSrc && previous[index]?.imageSrc?.trim() === imageSrc) {
      previousAlt = previous[index].imageAlt;
    } else if (imageSrc) {
      const matches = previous.filter((candidate) => candidate.imageSrc?.trim() === imageSrc);
      if (matches.length === 1) previousAlt = matches[0].imageAlt;
    }
    return normalizeHeroSlide({ ...slide, imageAlt: previousAlt });
  });
}

export function heroSlideShowsCopy(slide: HeroSlide): boolean {
  if (!slide.showText) return false;
  return Boolean(
    slide.eyebrow.trim() ||
      slide.title.trim() ||
      slide.ctaLabel.trim(),
  );
}

export function normalizeHeroSlide(slide: Partial<HeroSlide>): HeroSlide {
  const hasLegacyText =
    Boolean(slide.eyebrow?.trim()) ||
    Boolean(slide.title?.trim()) ||
    Boolean(slide.ctaLabel?.trim());
  const showText =
    slide.showText !== undefined ? slide.showText : hasLegacyText;
  return {
    imageSrc: slide.imageSrc ?? "",
    imageAlt: normalizeHeroImageAlt(slide.imageAlt),
    eyebrow: slide.eyebrow ?? "",
    title: slide.title ?? "",
    ctaLabel: slide.ctaLabel ?? "",
    ctaHref: slide.ctaHref ?? "",
    layout: slide.layout === "full" ? "full" : "split",
    showText,
  };
}

export function emptyHeroSlide(): HeroSlide {
  return {
    imageSrc: "",
    imageAlt: "",
    eyebrow: "",
    title: "",
    ctaLabel: "",
    ctaHref: "",
    layout: "split",
    showText: false,
  };
}

export type SocialLinks = {
  facebook?: string;
  youtube?: string;
  tiktok?: string;
  discord?: string;
  instagram?: string;
  zalo?: string;
};

export type LandingSiteSettings = {
  heroSlides: HeroSlide[];
  aboutEyebrow: string;
  aboutTitle: string;
  aboutBody: string;
  aboutImageSrc: string | null;
  addressLine: string;
  mapsUrl: string;
  mapsCtaLabel: string;
  phone: string | null;
  email: string | null;
  socialLinks: SocialLinks;
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    imageSrc: "/api/media/landing/hero/361a6dab-25e2-4171-a0b5-83925e6bb71a/vinfast-1-5m-trieu-xe.jpg",
    imageAlt: "",
    eyebrow: "",
    title: "",
    ctaLabel: "",
    ctaHref: "",
    layout: "full",
    showText: false,
  },
  {
    imageSrc: "/api/media/landing/hero/e5a72885-593d-4c78-a051-3ff1aa798c7e/khai-truong-van-canh.jpg",
    imageAlt: "",
    eyebrow: "",
    title: "",
    ctaLabel: "",
    ctaHref: "",
    layout: "full",
    showText: false,
  },
];

export const DEFAULT_LANDING_SITE_SETTINGS: LandingSiteSettings = {
  heroSlides: DEFAULT_HERO_SLIDES,
  aboutEyebrow: "GIỚI THIỆU ĐẠI LÝ",
  aboutTitle: "Về VinFast Vân Canh",
  aboutBody:
    "Đại lý VinFast Vân Canh chuyên phân phối xe máy điện VinFast tại khu vực Sơn Đồng, Hoài Đức.",
  aboutImageSrc: null,
  addressLine: "58–60 đường 422B, xã Sơn Đồng, Hà Nội",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=58-60+duong+422B+Son+Dong+Ha+Noi",
  mapsCtaLabel: "Xem đường đến showroom",
  phone: null,
  email: null,
  socialLinks: {},
};

export function splitAboutParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export type HeroPreviewWidth = 390 | 768 | 1280;

export function heroPreviewTier(
  width: HeroPreviewWidth,
): "narrow" | "medium" | "wide" {
  if (width <= 390) return "narrow";
  if (width <= 768) return "medium";
  return "wide";
}