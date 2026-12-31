"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, Info, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { adminApi } from "@/features/admin/lib/admin-api";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import { UnsavedChangesGuard } from "@/features/admin/components/unsaved-changes-guard";
import { EntityContainer } from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const adminSectionClass =
  "rounded-xl border border-[#e8edf3] bg-[#fcfcfd] p-3";

export const adminDividerClass = "border-[#e8edf3]";

export const adminFieldInputClass = "h-10 bg-white";

/** Viền đỏ khi có `FieldGroup.error`. */
export function adminInputClass(hasError?: boolean) {
  return cn(
    adminFieldInputClass,
    hasError &&
      "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/25",
  );
}

export const adminListCardClass =
  "relative rounded-lg border border-[#e8edf3] bg-white p-3 pr-10 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

function FormSectionTitleHint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-[#075bc7] hover:bg-[#eef5fd]"
            aria-label="Gợi ý nhập liệu"
            onClick={() => setOpen((value) => !value)}
          >
            <Info className="size-4" strokeWidth={2.25} aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={6}
          className="max-w-[min(100vw-2rem,20rem)] text-left text-[13px] leading-relaxed"
        >
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function FormSection({
  title,
  titleHint,
  description,
  action,
  error,
  children,
  className,
}: {
  title?: string;
  titleHint?: string;
  description?: string;
  action?: ReactNode;
  /** Lỗi cấp section (danh sách, nhóm trường). */
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const showHeader = Boolean(title || titleHint || description || action);
  return (
    <section
      className={cn(adminSectionClass, className)}
      data-field-error={error ? "true" : undefined}
    >
      {showHeader ? (
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1">
            {title || titleHint ? (
              <div className="flex items-center gap-1">
                {title ? (
                  <h2 className="text-base font-semibold tracking-tight text-[#1a2332]">
                    {title}
                  </h2>
                ) : null}
                {titleHint ? <FormSectionTitleHint text={titleHint} /> : null}
              </div>
            ) : null}
            {description ? (
              <p className="text-sm leading-relaxed text-[#536278]">
                {description}
              </p>
            ) : null}
            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function FieldGroup({
  label,
  hint,
  error,
  required,
  children,
  className,
  labelClassName,
  controlId,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
  /** Gắn htmlFor với id của input/select bên trong */
  controlId?: string;
}) {
  return (
    <div
      className={cn("space-y-2", className)}
      data-field-error={error ? "true" : undefined}
    >
      <Label
        htmlFor={controlId}
        className={cn("text-base font-medium text-[#1a2332]", labelClassName)}
      >
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </Label>
      {children}
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-[#6b7a90]">{hint}</p>
      ) : null}
    </div>
  );
}

export function AdminFormCallout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-lg border border-[#d4e8fc] bg-[#eef5fd] px-3.5 py-3 text-sm leading-relaxed text-[#0b3d6e]",
        className,
      )}
      role="note"
    >
      {children}
    </div>
  );
}

export function AdminDbNotReadyBanner() {
  return (
    <p className="rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
      Chưa có bảng DB. Chạy{" "}
      <code className="font-mono text-[13px]">pnpm db:migrate</code> rồi tải lại
      trang.
    </p>
  );
}

export function VehiclePublishSwitch({
  isPublished,
  onToggle,
  disabled,
}: {
  isPublished: boolean;
  onToggle: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <span className="text-muted-foreground">Hiển thị</span>
      <button
        type="button"
        role="switch"
        disabled={disabled}
        aria-checked={isPublished}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${
          isPublished
            ? "border-[#075bc7] bg-[#075bc7]"
            : "border-[#cfd8e6] bg-[#e8edf3]"
        }`}
        onClick={() => onToggle(!isPublished)}
      >
        <span
          className={`pointer-events-none absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${
            isPublished ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </label>
  );
}

export function VehiclePublishToggleRemote({
  vehicleId,
  isPublished,
  onPublishedChange,
}: {
  vehicleId: string;
  isPublished: boolean;
  onPublishedChange: (next: boolean) => void;
}) {
  const [pending, setPending] = useState(false);
  const [publishHint, setPublishHint] = useState<string | null>(null);
  const syncAdmin = useAdminMutationSync();

  async function persist(next: boolean) {
    setPending(true);
    try {
      await adminApi.patch(`vehicles/${vehicleId}`, {
        json: { isPublished: next },
      });
      onPublishedChange(next);
      setPublishHint(null);
      await syncAdmin("vehicles");
    } catch {
      toast.error("Không cập nhật được trạng thái hiển thị.");
    } finally {
      setPending(false);
    }
  }

  async function onToggle(next: boolean) {
    if (!next) {
      await persist(false);
      return;
    }
    try {
      const row = await adminApi.get(`vehicles/${vehicleId}`).json<{
        name: string;
        colorVariants?: { imageSrc?: string }[];
      }>();
      if (!row.name?.trim()) {
        setPublishHint(
          "Nhập tên xe và bấm Lưu trước khi bật hiển thị trên web.",
        );
        return;
      }
      const variants = row.colorVariants ?? [];
      if (
        variants.length === 0 ||
        variants.some((c) => !c.imageSrc?.trim())
      ) {
        setPublishHint(
          "Thêm ít nhất một màu kèm ảnh và Lưu catalog trước khi bật hiển thị.",
        );
        return;
      }
      await persist(true);
    } catch {
      toast.error("Không đọc được dữ liệu xe.");
    }
  }

  return (
    <div className="flex max-w-xs flex-col items-end gap-1">
      <VehiclePublishSwitch
        isPublished={isPublished}
        disabled={pending}
        onToggle={(next) => void onToggle(next)}
      />
      {publishHint ? (
        <p
          className="text-right text-xs text-destructive"
          data-field-error="true"
        >
          {publishHint}
        </p>
      ) : null}
    </div>
  );
}

export function VehiclePublishStatusBadge({
  isPublished,
}: {
  isPublished: boolean;
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isPublished
          ? "bg-emerald-100 text-emerald-800"
          : "bg-neutral-200 text-neutral-700"
      }`}
    >
      {isPublished ? "Hiển thị" : "Không hiển thị"}
    </span>
  );
}

export function AdminFormBackLink() {
  return (
    <Link
      href="/admin/vehicles"
      aria-label="Quay lại danh sách xe"
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-[#536278] transition-colors hover:bg-[#f2f5fa] hover:text-[#1a2332]"
    >
      <ArrowLeft className="size-5" strokeWidth={2.5} aria-hidden />
    </Link>
  );
}

export function VehicleEditPageHeader({
  title,
  titleAddon,
  publishControl,
  previewHref,
}: {
  title: string;
  titleAddon?: ReactNode;
  publishControl?: ReactNode;
  previewHref?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <AdminFormBackLink />
        <h1 className="text-lg font-semibold tracking-tight text-[#1a2332] md:text-xl">
          {title}
        </h1>
        {titleAddon}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {publishControl}
        {previewHref ? (
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            asChild
          >
            <Link href={previewHref} target="_blank" rel="noopener noreferrer">
              Xem trên web
              <ExternalLink className="size-3.5 opacity-70" />
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** Phần dưới header — chiếm phần còn lại của panel (cùng fillViewport). */
export const vehicleEditMainColumnClass =
  "flex min-h-0 flex-1 flex-col";

export const vehicleEditFooterButtonClass = "h-8 min-w-[4.25rem] px-3";

export const vehicleEditCancelButtonClass = cn(
  vehicleEditFooterButtonClass,
  "border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive",
);

export const adminItemDeleteButtonClass =
  "size-8 text-destructive hover:bg-destructive/10 hover:text-destructive";

/** Thùng rác — `corner` (góc card) hoặc `inline` (căn giữa theo hàng). */
export function AdminItemDeleteButton({
  label,
  onClick,
  disabled,
  className,
  placement = "corner",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  placement?: "corner" | "inline";
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      disabled={disabled}
      className={cn(
        adminItemDeleteButtonClass,
        placement === "corner"
          ? "absolute top-2 right-2 z-10 shrink-0"
          : "shrink-0",
        className,
      )}
      onClick={onClick}
      aria-label={label}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

/** Footer của card nội dung (Huỷ/Lưu) — dính đáy panel, bo góc theo card cha. */
export function VehicleEditFormFooter({
  statusText,
  onCancel,
  cancelLabel = "Huỷ",
  children,
}: {
  statusText?: string;
  onCancel?: () => void;
  cancelLabel?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "-mx-3 mt-3 flex shrink-0 flex-col gap-2 border-t bg-white px-3 py-2.5 sm:flex-row sm:items-center",
        statusText ? "sm:justify-between" : "sm:justify-end",
        adminDividerClass,
      )}
    >
      {statusText ? (
        <p className="min-w-0 truncate text-xs text-[#6b7a90]">{statusText}</p>
      ) : null}
      <div className="flex shrink-0 items-center gap-2">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={vehicleEditCancelButtonClass}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
        ) : null}
        {children}
      </div>
    </div>
  );
}

/** @deprecated dùng VehicleEditFormFooter */
export function AdminFormStickyFooter({
  statusText,
  children,
}: {
  statusText?: string;
  children: ReactNode;
}) {
  return (
    <VehicleEditFormFooter statusText={statusText}>{children}</VehicleEditFormFooter>
  );
}

export function AdminListItemHeader({
  label,
  actions,
}: {
  label: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-[#6b7a90]">
        {label}
      </span>
      {actions ? <div className="flex gap-1">{actions}</div> : null}
    </div>
  );
}

export function AdminFormEmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[#cfd8e6] bg-white/80 px-4 py-10 text-center text-sm text-[#536278]">
      {children}
    </div>
  );
}

export function VehicleEditTabShell({
  vehicleId,
  vehicleName,
  isPublished,
  previewHref,
  dbReady = true,
  footerStatus,
  footer,
  children,
  isDirty = false,
}: {
  vehicleId: string;
  vehicleName: string;
  isPublished: boolean;
  previewHref?: string;
  dbReady?: boolean;
  footerStatus?: string;
  footer: ReactNode;
  children: ReactNode;
  isDirty?: boolean;
}) {
  const [published, setPublished] = useState(isPublished);
  useEffect(() => {
    setPublished(isPublished);
  }, [isPublished]);

  const title = `Sửa thông tin xe — ${vehicleName.trim() || "Xe"}`;
  return (
    <UnsavedChangesGuard
      isDirty={isDirty}
      exitHref="/admin/vehicles"
      allowedPathPrefix={`/admin/vehicles/${vehicleId}`}
    >
      {(requestLeave) => (
        <EntityContainer
          variant="plain"
          fillViewport
          header={
            <VehicleEditPageHeader
              title={title}
              titleAddon={<VehiclePublishStatusBadge isPublished={published} />}
              publishControl={
                <VehiclePublishToggleRemote
                  vehicleId={vehicleId}
                  isPublished={published}
                  onPublishedChange={setPublished}
                />
              }
              previewHref={previewHref}
            />
          }
        >
          <div className={vehicleEditMainColumnClass}>
            <VehiclePdpAdminNav vehicleId={vehicleId} vehicleName={vehicleName} />
            {!dbReady ? (
              <div className="mb-3 shrink-0">
                <AdminDbNotReadyBanner />
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-3">{children}</div>
            </div>
            <VehicleEditFormFooter
              statusText={
                footerStatus ??
                (isDirty ? "Có thay đổi chưa lưu" : undefined)
              }
              onCancel={() => requestLeave()}
            >
              {footer}
            </VehicleEditFormFooter>
          </div>
        </EntityContainer>
      )}
    </UnsavedChangesGuard>
  );
}

/** @deprecated alias — dùng VehicleEditTabShell */
export const VehiclePdpTabShell = VehicleEditTabShell;