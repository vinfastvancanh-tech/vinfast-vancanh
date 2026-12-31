"use client";

import { useState } from "react";
import {
  PromoBannerCore,
  type PromoBannerData,
} from "@/features/marketing/components/promo-banner-core";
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

export function PromoPreviewModal({
  open,
  onOpenChange,
  promo,
  isActive,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promo: PromoBannerData;
  isActive: boolean;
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
            <div className="relative shrink-0">
              {!isActive && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 p-4 text-center text-xs font-medium text-muted-foreground sm:text-sm">
                  Banner đang tắt — khách sẽ không thấy trên trang chủ
                </div>
              )}
              <PromoBannerCore
                promo={promo}
                variant="preview"
                previewDevice={device}
                className={cn(
                  "w-full",
                  device === "mobile" && "!gap-4 !py-5",
                  device === "tablet" && "!py-6",
                  !isActive && "opacity-50",
                )}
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