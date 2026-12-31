"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Underline,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { TextAlign } from "@/features/blog/lib/blog-blocks";

type Props = {
  textareaId: string;
  value: string;
  onChange: (next: string) => void;
  align?: TextAlign;
  onAlignChange?: (a: TextAlign) => void;
  showAlign?: boolean;
  size?: "normal" | "large";
  onSizeChange?: (s: "normal" | "large") => void;
  showSize?: boolean;
  headingLevel?: 1 | 2 | 3;
  onHeadingLevelChange?: (l: 1 | 2 | 3) => void;
  showHeadingLevel?: boolean;
};

export function RichTextToolbar({
  textareaId,
  value,
  onChange,
  align,
  onAlignChange,
  showAlign,
  size,
  onSizeChange,
  showSize,
  headingLevel,
  onHeadingLevelChange,
  showHeadingLevel,
}: Props) {
  function applyWrap(before: string, after: string) {
    const el = document.getElementById(textareaId) as HTMLTextAreaElement | null;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    const newStart = start + before.length;
    const newEnd = newStart + selected.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(newStart, newEnd);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-t-md border border-b-0 border-[#e8edf3] bg-[#f7f8fa] p-1.5">
      {showHeadingLevel && headingLevel && onHeadingLevelChange ? (
        <>
          <Select
            value={String(headingLevel)}
            onValueChange={(v) => onHeadingLevelChange(Number(v) as 1 | 2 | 3)}
          >
            <SelectTrigger className="h-8 w-[130px] bg-white text-xs">
              <SelectValue placeholder="Cỡ tiêu đề" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Tiêu đề lớn (H1)</SelectItem>
              <SelectItem value="2">Tiêu đề vừa (H2)</SelectItem>
              <SelectItem value="3">Tiêu đề nhỏ (H3)</SelectItem>
            </SelectContent>
          </Select>
          <Separator orientation="vertical" className="mx-1 h-6" />
        </>
      ) : null}
      {showSize && size && onSizeChange ? (
        <>
          <Select
            value={size}
            onValueChange={(v) => onSizeChange(v as "normal" | "large")}
          >
            <SelectTrigger className="h-8 w-[120px] bg-white text-xs">
              <SelectValue placeholder="Cỡ chữ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Chữ thường</SelectItem>
              <SelectItem value="large">Chữ lớn hơn</SelectItem>
            </SelectContent>
          </Select>
          <Separator orientation="vertical" className="mx-1 h-6" />
        </>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        title="In đậm"
        onClick={() => applyWrap("**", "**")}
      >
        <Bold className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        title="In nghiêng"
        onClick={() => applyWrap("*", "*")}
      >
        <Italic className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        title="Gạch chân"
        onClick={() => applyWrap("<u>", "</u>")}
      >
        <Underline className="size-4" />
      </Button>
      {showAlign && onAlignChange ? (
        <>
          <Separator orientation="vertical" className="mx-1 h-6" />
          <Button
            type="button"
            variant={align === "left" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            title="Căn trái"
            onClick={() => onAlignChange("left")}
          >
            <AlignLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant={align === "center" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            title="Căn giữa"
            onClick={() => onAlignChange("center")}
          >
            <AlignCenter className="size-4" />
          </Button>
          <Button
            type="button"
            variant={align === "right" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            title="Căn phải"
            onClick={() => onAlignChange("right")}
          >
            <AlignRight className="size-4" />
          </Button>
        </>
      ) : null}
      <div className="ml-auto hidden text-[11px] text-muted-foreground sm:block">
        Bôi đen đoạn chữ rồi bấm B / I / U
      </div>
    </div>
  );
}

export function ListHint() {
  return (
    <p className="text-xs text-muted-foreground">
      Mỗi dòng là một mục trong danh sách. Chọn{" "}
      <List className="inline size-3" /> hoặc <ListOrdered className="inline size-3" />{" "}
      khi thêm khối.
    </p>
  );
}