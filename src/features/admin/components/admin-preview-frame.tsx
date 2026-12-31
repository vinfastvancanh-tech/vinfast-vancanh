"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "cn";
import type { HeroPreviewWidth } from "@/features/marketing/lib/landing-site-settings";

export type AdminPreviewDevice = "mobile" | "tablet" | "desktop";

export const ADMIN_PREVIEW_DEVICE_CONFIG: Record<
  AdminPreviewDevice,
  {
    label: string;
    maxWidth: string;
    previewWidth: HeroPreviewWidth;
    mockPadding: string;
    icon: typeof Monitor;
  }
> = {
  desktop: {
    label: "Desktop",
    maxWidth: "100%",
    previewWidth: 1280,
    mockPadding: "px-5 py-4 sm:px-[5vw]",
    icon: Monitor,
  },
  tablet: {
    label: "Tablet",
    maxWidth: "768px",
    previewWidth: 768,
    mockPadding: "px-5 py-3 sm:px-8",
    icon: Tablet,
  },
  mobile: {
    label: "Mobile",
    maxWidth: "390px",
    previewWidth: 390,
    mockPadding: "px-4 py-2",
    icon: Smartphone,
  },
};

export function AdminPreviewDeviceSwitcher({
  value,
  onChange,
}: {
  value: AdminPreviewDevice;
  onChange: (d: AdminPreviewDevice) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-[#e8edf3] bg-[#f7f8fa] p-1">
      {(Object.keys(ADMIN_PREVIEW_DEVICE_CONFIG) as AdminPreviewDevice[]).map(
        (key) => {
          const { icon: Icon, label } = ADMIN_PREVIEW_DEVICE_CONFIG[key];
          const active = value === key;
          return (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={active}
              onClick={() => onChange(key)}
              className={cn(
                "flex size-8 items-center justify-center rounded-md border border-transparent transition-colors",
                active
                  ? "border-[#e8edf3] bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" strokeWidth={1.75} />
            </button>
          );
        },
      )}
    </div>
  );
}

export function AdminPreviewPageMock({ device }: { device: AdminPreviewDevice }) {
  const cfg = ADMIN_PREVIEW_DEVICE_CONFIG[device];
  return (
    <div
      className={cn(
        "flex h-[4.75rem] shrink-0 flex-col justify-center border-t border-[#e8edf3] bg-white",
        cfg.mockPadding,
      )}
    >
      <div className="space-y-2">
        <div
          className={cn(
            "rounded bg-[#e8edf3]",
            device === "mobile" ? "h-2 max-w-[70%]" : "h-2.5 max-w-md",
          )}
        />
        {device !== "mobile" && (
          <div className="h-2.5 max-w-sm rounded bg-[#e8edf3]" />
        )}
        <div
          className={cn(
            "grid gap-2 pt-1",
            device === "mobile" && "grid-cols-1",
            device === "tablet" && "grid-cols-3",
            device === "desktop" && "grid-cols-3",
          )}
        >
          <div
            className={cn(
              "rounded-md border border-[#e8edf3] bg-[#f7f8fa]",
              device === "mobile" && "h-10",
              device === "tablet" && "h-12",
              device === "desktop" && "h-14",
            )}
          />
          {device !== "mobile" && (
            <>
              <div
                className={cn(
                  "rounded-md border border-[#e8edf3] bg-[#f7f8fa]",
                  device === "tablet" ? "h-12" : "h-14",
                )}
              />
              <div
                className={cn(
                  "rounded-md border border-[#e8edf3] bg-[#f7f8fa]",
                  device === "tablet" ? "h-12" : "h-14",
                )}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export const adminPreviewDialogContentClass =
  "flex h-[min(88dvh,42rem)] max-h-[min(88dvh,42rem)] min-h-[min(88dvh,42rem)] w-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-xl border border-[#e8edf3] p-0 shadow-lg sm:max-w-6xl";