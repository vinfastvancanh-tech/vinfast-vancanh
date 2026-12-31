"use client";

import type { Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TableBubbleMenu({ editor }: { editor: Editor }) {
  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ editor: e }) => e.isActive("table")}
      className="flex items-center gap-0.5 rounded-md border border-[#e8edf3] bg-white p-1 shadow-md"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-xs"
        title="Thêm cột bên phải"
        onClick={() => editor.chain().focus().addColumnAfter().run()}
      >
        <Plus className="size-3.5" />
        Cột
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-xs"
        title="Thêm hàng bên dưới"
        onClick={() => editor.chain().focus().addRowAfter().run()}
      >
        <Plus className="size-3.5" />
        Hàng
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-destructive"
        title="Xóa cả bảng"
        onClick={() => editor.chain().focus().deleteTable().run()}
      >
        <Trash2 className="size-3.5" />
      </Button>
    </BubbleMenu>
  );
}