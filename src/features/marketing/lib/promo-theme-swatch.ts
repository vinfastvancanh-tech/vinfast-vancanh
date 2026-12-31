import type { PromoTheme } from "@/features/marketing/lib/promo-themes";

type SwatchStyle = {
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundColor?: string;
};

/** Ô chọn theme: gradient dùng backgroundImage, ảnh dùng url(). */
export function getThemeSwatchStyle(theme: PromoTheme): SwatchStyle {
  if (theme.backgroundImage) {
    return {
      backgroundColor: "#f7f8fa",
      backgroundImage: `url(${theme.backgroundImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return {
    backgroundImage: theme.swatch || theme.background,
    backgroundColor: "#f7f8fa",
  };
}