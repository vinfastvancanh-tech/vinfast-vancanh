import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import {
  getPromoBannerSurfaceStyle,
  getPromoTheme,
  type PromoThemeId,
} from "@/features/marketing/lib/promo-themes";

export type PromoBannerData = {
  dateLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  themeId?: PromoThemeId | string | null;
};

export type PromoPreviewDevice = "mobile" | "tablet" | "desktop";

type Props = {
  promo: PromoBannerData;
  /** Admin preview — không bọc FadeIn, CTA không điều hướng */
  variant?: "landing" | "preview";
  /** Trong popup admin — bố cục giống landing tại breakpoint tương ứng */
  previewDevice?: PromoPreviewDevice;
  className?: string;
};

export function PromoBannerCore({
  promo,
  variant = "landing",
  previewDevice,
  className,
}: Props) {
  const theme = getPromoTheme(promo.themeId);

  const layoutClass =
    previewDevice === "mobile"
      ? "flex flex-col items-start justify-between gap-5 px-5 py-7"
      : previewDevice === "tablet"
        ? "flex flex-row flex-wrap items-center justify-between gap-5 px-6 py-7 sm:px-8"
        : previewDevice === "desktop"
          ? "flex flex-row flex-wrap items-center justify-between gap-5 px-[5vw] py-7"
          : "flex flex-col items-start justify-between gap-5 px-5 py-7 sm:flex-row sm:items-center sm:px-[5vw]";

  return (
    <div
      className={cn(layoutClass, className)}
      style={getPromoBannerSurfaceStyle(theme)}
    >
      <div className="min-w-0 flex-1">
        <p
          className="text-xs font-extrabold tracking-[0.2em] uppercase"
          style={{ color: theme.dateColor }}
        >
          {promo.dateLabel}
        </p>
        <h2
          id="promo-banner-title"
          className="mt-2 text-xl font-bold sm:text-2xl"
          style={{ color: theme.titleColor }}
        >
          {promo.title}
        </h2>
        <p className="mt-1" style={{ color: theme.subtitleColor }}>
          {promo.subtitle}
        </p>
      </div>
      {variant === "preview" ? (
        <Button type="button" className={cn("shrink-0", theme.ctaClassName)}>
          {promo.ctaLabel}
        </Button>
      ) : (
        <Button asChild className={cn("shrink-0", theme.ctaClassName)}>
          <Link href={promo.ctaHref}>{promo.ctaLabel}</Link>
        </Button>
      )}
    </div>
  );
}