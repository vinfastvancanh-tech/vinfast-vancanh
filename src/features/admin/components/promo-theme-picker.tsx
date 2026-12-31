"use client";

import { cn } from "cn";
import { getThemeSwatchStyle } from "@/features/marketing/lib/promo-theme-swatch";
import {
  PROMO_BASIC_THEMES,
  PROMO_DESIGNED_THEMES,
  type PromoTheme,
  type PromoThemeId,
} from "@/features/marketing/lib/promo-themes";

function ThemeGrid({
  themes,
  value,
  onChange,
  tall,
}: {
  themes: PromoTheme[];
  value: PromoThemeId;
  onChange: (id: PromoThemeId) => void;
  tall?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {themes.map((theme) => {
        const selected = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            className={cn(
              "group flex flex-col overflow-hidden rounded-lg border bg-white text-left shadow-none transition-colors",
              selected
                ? "border-2 border-primary ring-2 ring-primary/15"
                : "border-[#e8edf3] hover:border-[#c5d4e8]",
            )}
          >
            <div
              className={cn("w-full shrink-0", tall ? "h-[4.5rem]" : "h-14")}
              style={getThemeSwatchStyle(theme)}
              aria-hidden
            />
            <span
              className={cn(
                "border-t border-[#e8edf3] bg-[#fcfcfd] px-2 py-2 text-xs font-medium",
                selected ? "text-primary" : "text-foreground",
              )}
            >
              {theme.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PromoThemePicker({
  value,
  onChange,
}: {
  value: PromoThemeId;
  onChange: (id: PromoThemeId) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Theme cơ bản
        </p>
        <div className="mt-3">
          <ThemeGrid themes={PROMO_BASIC_THEMES} value={value} onChange={onChange} />
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Banner có ảnh
        </p>
        <div className="mt-3">
          <ThemeGrid
            themes={PROMO_DESIGNED_THEMES}
            value={value}
            onChange={onChange}
            tall
          />
        </div>
      </div>
    </div>
  );
}