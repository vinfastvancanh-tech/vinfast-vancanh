"use client";

import { useState } from "react";
import { HeroCarousel } from "@/features/marketing/components/hero-carousel";
import {
  ADMIN_PREVIEW_DEVICE_CONFIG,
  AdminPreviewDeviceSwitcher,
  AdminPreviewPageMock,
  adminPreviewDialogContentClass,
  type AdminPreviewDevice,
} from "@/features/admin/components/admin-preview-frame";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";
import type { HeroSlide } from "@/features/marketing/lib/landing-site-settings";

export function HeroPreviewModal({
  open,
  onOpenChange,
  slides,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slides: HeroSlide[];
}) {
  const [device, setDevice] = useState<AdminPreviewDevice>("desktop");
  const cfg = ADMIN_PREVIEW_DEVICE_CONFIG[device];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(adminPreviewDialogContentClass)}
      >
        <DialogHeader className="flex shrink-0 flex-row flex-nowrap items-center justify-between gap-2 border-b border-[#e8edf3] py-3 pl-5 pr-[3.25rem] text-left">
          <DialogTitle className="min-w-0 shrink truncate text-base">
            Xem trước banner
          </DialogTitle>
          <div className="shrink-0">
            <AdminPreviewDeviceSwitcher value={device} onChange={setDevice} />
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden bg-[#eef2f7] p-6 sm:p-8">
          <div
            className="flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-[#e8edf3] bg-white shadow-sm"
            style={{ maxWidth: cfg.maxWidth }}
          >
            <div className="relative shrink-0 overflow-hidden">
              <HeroCarousel
                slides={slides}
                previewWidth={cfg.previewWidth}
              />
            </div>
            <AdminPreviewPageMock device={device} />
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-[#e8edf3] bg-[#fcfcfd] px-5 py-2.5 sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-[#e8edf3]"
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}