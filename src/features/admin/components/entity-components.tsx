"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type EntityHeaderProps = {
  title: string;
  titleAddon?: ReactNode;
  trailing?: ReactNode;
  newButtonLabel?: string;
} & (
  | { onNew: () => void; newButtonHref?: never }
  | { newButtonHref: string; onNew?: never }
  | { onNew?: never; newButtonHref?: never }
);

export function EntityHeader({
  title,
  titleAddon,
  trailing,
  onNew,
  newButtonHref,
  newButtonLabel = "Thêm mới",
}: EntityHeaderProps) {
  return (
    <div className="flex flex-col gap-3 pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-x-4">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <h1 className="text-lg font-semibold md:text-xl">{title}</h1>
        {titleAddon}
      </div>
      {trailing ? (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0">
          {trailing}
        </div>
      ) : null}
      {onNew && !newButtonHref ? (
        <Button size="sm" onClick={onNew}>
          <PlusIcon className="size-4" />
          {newButtonLabel}
        </Button>
      ) : null}
      {newButtonHref && !onNew ? (
        <Button size="sm" asChild>
          <Link href={newButtonHref}>
            <PlusIcon className="size-4" />
            {newButtonLabel}
          </Link>
        </Button>
      ) : null}
    </div>
  );
}

type EntityContainerProps = {
  header?: ReactNode;
  search?: ReactNode;
  actions?: ReactNode;
  pagination?: ReactNode;
  children: ReactNode;
  /** Bảng có viền nhẹ bên trong panel; form chỉ scroll nội dung */
  variant?: "table" | "plain";
  /** Form sửa xe: panel cao bằng vùng scroll admin — footer đáy, không scroll thừa khi ít nội dung */
  fillViewport?: boolean;
};

/** Panel nội dung đồng bộ giữa mọi trang admin (cùng max-width, nền trắng). */
export function EntityContainer({
  header,
  search,
  actions,
  pagination,
  children,
  variant = "table",
  fillViewport = false,
}: EntityContainerProps) {
  if (variant === "plain") {
    return (
      <div
        className={cn(
          "w-full min-w-0 p-2 sm:p-3",
          fillViewport && "flex min-h-full flex-1 flex-col",
        )}
      >
        <div
          className={cn(
            "w-full overflow-hidden rounded-lg border border-[#e8edf3] bg-white",
            fillViewport && "flex min-h-0 flex-1 flex-col",
          )}
        >
          <div
            className={cn(
              "flex w-full flex-col gap-3 p-3",
              fillViewport && "min-h-0 flex-1 flex-col pb-0",
            )}
          >
            {header ? <div className="shrink-0">{header}</div> : null}
            {search ? <div>{search}</div> : null}
            {actions ? <div>{actions}</div> : null}
            {children}
            {pagination ? <div className="mt-4">{pagination}</div> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden p-2 md:p-3">
      <div className="flex h-full w-full min-h-0 flex-col overflow-hidden rounded-lg border border-[#e8edf3] bg-white">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 md:gap-5 md:p-5">
          {header ? <div className="shrink-0">{header}</div> : null}
          {search ? <div className="shrink-0">{search}</div> : null}
          {actions ? <div className="shrink-0">{actions}</div> : null}
          <div
            className={cn(
              "min-h-0 flex-1 overflow-auto rounded-lg border border-[#e8edf3] bg-[#fcfcfd]",
            )}
          >
            {children}
          </div>
          {pagination ? <div className="shrink-0">{pagination}</div> : null}
        </div>
      </div>
    </div>
  );
}