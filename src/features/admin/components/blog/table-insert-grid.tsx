"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table as TableIcon } from "lucide-react";

const MAX_ROWS = 8;
const MAX_COLS = 10;

export function TableInsertGrid({
  onInsert,
}: {
  onInsert: (rows: number, cols: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState({ rows: 0, cols: 0 });
  const [customRows, setCustomRows] = useState(4);
  const [customCols, setCustomCols] = useState(5);
  const [showCustom, setShowCustom] = useState(false);

  function pick(rows: number, cols: number) {
    onInsert(rows, cols);
    setOpen(false);
    setHover({ rows: 0, cols: 0 });
    setShowCustom(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          title="Chèn bảng"
        >
          <TableIcon className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto p-3">
        <p className="mb-2 text-xs font-semibold text-foreground">
          Chèn bảng
        </p>
        {!showCustom ? (
          <>
            <div
              className="inline-grid gap-0.5 p-1"
              style={{
                gridTemplateColumns: `repeat(${MAX_COLS}, 1rem)`,
              }}
              onMouseLeave={() => setHover({ rows: 0, cols: 0 })}
            >
              {Array.from({ length: MAX_ROWS * MAX_COLS }, (_, i) => {
                const r = Math.floor(i / MAX_COLS) + 1;
                const c = (i % MAX_COLS) + 1;
                const on =
                  hover.rows > 0 && r <= hover.rows && c <= hover.cols;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`size-4 border border-[#cbd5e1] ${on ? "bg-[#075bc7]/80" : "bg-white hover:bg-[#eaf2fc]"}`}
                    onMouseEnter={() => setHover({ rows: r, cols: c })}
                    onClick={() => pick(r, c)}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {hover.rows > 0
                ? `${hover.rows} × ${hover.cols} bảng`
                : "Rê chuột chọn kích thước"}
            </p>
            <button
              type="button"
              className="mt-2 w-full text-left text-xs text-primary hover:underline"
              onClick={() => setShowCustom(true)}
            >
              Thêm hàng/cột tùy chỉnh…
            </button>
          </>
        ) : (
          <div className="flex w-48 flex-col gap-2">
            <label className="text-xs text-muted-foreground">
              Hàng × Cột (tối đa 12 × 8)
            </label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                max={12}
                className="h-8"
                value={customRows}
                onChange={(e) =>
                  setCustomRows(Math.min(12, Number(e.target.value) || 1))
                }
              />
              <Input
                type="number"
                min={1}
                max={8}
                className="h-8"
                value={customCols}
                onChange={(e) =>
                  setCustomCols(Math.min(8, Number(e.target.value) || 1))
                }
              />
            </div>
            <Button
              type="button"
              size="sm"
              className="h-8"
              onClick={() => pick(customRows, customCols)}
            >
              Chèn
            </Button>
            <button
              type="button"
              className="text-xs text-muted-foreground hover:underline"
              onClick={() => setShowCustom(false)}
            >
              ← Lưới chọn nhanh
            </button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}