export type PromoThemeId = string;

export type PromoTheme = {
  id: PromoThemeId;
  name: string;
  group: "basic" | "designed";
  swatch: string;
  /** CSS background khi không dùng ảnh */
  background?: string;
  /** Ảnh nền banner (Avada-style designed themes) */
  backgroundImage?: string;
  dateColor: string;
  titleColor: string;
  subtitleColor: string;
  ctaClassName: string;
};

const PROMO_IMG = "/assets/promo";

export const PROMO_BASIC_THEMES: PromoTheme[] = [
  {
    id: "vinfast-sky",
    name: "Xanh nhạt",
    group: "basic",
    swatch: "linear-gradient(135deg, #eaf2fc 0%, #d4e4f8 100%)",
    background: "linear-gradient(90deg, #eaf2fc 0%, #f5f9ff 100%)",
    dateColor: "#1464f4",
    titleColor: "#101e37",
    subtitleColor: "#5c6b7a",
    ctaClassName: "",
  },
  {
    id: "vinfast-navy",
    name: "Xanh đậm",
    group: "basic",
    swatch: "linear-gradient(135deg, #101e37 0%, #244873 100%)",
    background:
      "linear-gradient(105deg, #101e37 0%, #1a3560 55%, #244873 100%)",
    dateColor: "#62a5ff",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.82)",
    ctaClassName:
      "bg-white text-[#101e37] hover:bg-white/90 border-transparent shadow-sm",
  },
  {
    id: "vinfast-ice",
    name: "Trắng bạc",
    group: "basic",
    swatch: "linear-gradient(135deg, #f7f8fa 0%, #e8edf3 100%)",
    background: "linear-gradient(90deg, #f7f8fa 0%, #eef2f7 100%)",
    dateColor: "#426895",
    titleColor: "#101e37",
    subtitleColor: "#6b7c93",
    ctaClassName: "",
  },
  {
    id: "vinfast-wave",
    name: "Gradient xanh",
    group: "basic",
    swatch: "linear-gradient(135deg, #1464f4 0%, #62a5ff 100%)",
    background: "linear-gradient(95deg, #1464f4 0%, #3d8bff 45%, #62a5ff 100%)",
    dateColor: "#ffffff",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.9)",
    ctaClassName:
      "bg-white text-[#1464f4] hover:bg-white/95 border-transparent shadow-md",
  },
];

export const PROMO_DESIGNED_THEMES: PromoTheme[] = [
  {
    id: "design-boutique",
    name: "Boutique",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/boutique.png`,
    dateColor: "#18A5A7",
    titleColor: "#000000",
    subtitleColor: "#C15B08",
    ctaClassName: "shadow-sm",
  },
  {
    id: "design-bazaar",
    name: "Bazaar",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/bazaar.png`,
    dateColor: "#ffffff",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.9)",
    ctaClassName:
      "bg-white/95 text-foreground hover:bg-white border-transparent",
  },
  {
    id: "design-couture",
    name: "Couture",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/couture.png`,
    dateColor: "#A61414",
    titleColor: "#000000",
    subtitleColor: "#A61414",
    ctaClassName: "",
  },
  {
    id: "design-amour",
    name: "Amour",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/amour.png`,
    dateColor: "#F33634",
    titleColor: "#F33634",
    subtitleColor: "#FB2525",
    ctaClassName: "",
  },
  {
    id: "design-vision",
    name: "Vision",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/vision.png`,
    dateColor: "#ffffff",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.88)",
    ctaClassName:
      "bg-white/95 text-foreground hover:bg-white border-transparent",
  },
  {
    id: "design-nova",
    name: "Nova",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/nova.png`,
    dateColor: "#ffffff",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.88)",
    ctaClassName:
      "bg-white/95 text-foreground hover:bg-white border-transparent",
  },
  {
    id: "design-eden",
    name: "Eden",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/eden.png`,
    dateColor: "#000000",
    titleColor: "#000000",
    subtitleColor: "#E07C2A",
    ctaClassName: "",
  },
  {
    id: "design-flora",
    name: "Flora",
    group: "designed",
    swatch: "",
    backgroundImage: `${PROMO_IMG}/flora.png`,
    dateColor: "#ab4f38",
    titleColor: "#000000",
    subtitleColor: "#ab4f38",
    ctaClassName: "",
  },
];

export const PROMO_THEMES: PromoTheme[] = [
  ...PROMO_BASIC_THEMES,
  ...PROMO_DESIGNED_THEMES,
];

export const DEFAULT_PROMO_THEME_ID: PromoThemeId = "vinfast-sky";

export function getPromoTheme(themeId?: string | null): PromoTheme {
  return (
    PROMO_THEMES.find((t) => t.id === themeId) ??
    PROMO_THEMES.find((t) => t.id === DEFAULT_PROMO_THEME_ID)!
  );
}

export function isPromoThemeId(value: string): value is PromoThemeId {
  return PROMO_THEMES.some((t) => t.id === value);
}

type BannerSurfaceStyle = {
  background?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
};

export function getPromoBannerSurfaceStyle(
  theme: PromoTheme,
): BannerSurfaceStyle {
  if (theme.backgroundImage) {
    return {
      backgroundColor: "#f7f7f7",
      backgroundImage: `url(${theme.backgroundImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  }
  return {
    backgroundImage: theme.background,
    backgroundColor: "#f7f8fa",
  };
}