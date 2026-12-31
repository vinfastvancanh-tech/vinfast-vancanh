"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAGE_SIZES = [10, 20, 30, 50] as const;

type Props = {
  /** vd. "bài viết", "xe", "yêu cầu liên hệ" */
  entityLabel: string;
  total: number;
  /** Số thứ tự bản ghi đầu trang (1-based) */
  rangeFrom: number;
  /** Số thứ tự bản ghi cuối trang */
  rangeTo: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  disabled?: boolean;
};

export function CursorPaginationBar({
  entityLabel,
  total,
  rangeFrom,
  rangeTo,
  pageSize,
  onPageSizeChange,
  hasPreviousPage,
  hasNextPage,
  onPrevious,
  onNext,
  disabled,
}: Props) {
  const countOnPage = Math.max(0, rangeTo - rangeFrom + 1);

  return (
    <div className="flex flex-col gap-3 border-t border-[#e8edf3] pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        {total === 0 ? (
          <>Không có {entityLabel}</>
        ) : countOnPage <= 1 ? (
          <>
            <span className="font-medium text-foreground">{rangeFrom}</span> trong{" "}
            <span className="font-medium text-foreground">{total}</span> {entityLabel}
          </>
        ) : (
          <>
            <span className="font-medium text-foreground">
              {rangeFrom}–{rangeTo}
            </span>{" "}
            trong <span className="font-medium text-foreground">{total}</span>{" "}
            {entityLabel}
          </>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={String(pageSize)}
          onValueChange={(v) => onPageSizeChange(Number(v))}
          disabled={disabled}
        >
          <SelectTrigger className="h-9 w-[130px] bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((n) => (
              <SelectItem key={n} value={String(n)}>
                Hiển thị {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9"
          disabled={disabled || !hasPreviousPage}
          onClick={onPrevious}
          aria-label="Trang trước"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9"
          disabled={disabled || !hasNextPage}
          onClick={onNext}
          aria-label="Trang sau"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}