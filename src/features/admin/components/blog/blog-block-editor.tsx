"use client";

import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo } from "react";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import {
  BLOCK_LABELS,
  type BlogBlock,
  newBlock,
} from "@/features/blog/lib/blog-blocks";
import { RichTextToolbar } from "./rich-text-toolbar";

type Props = {
  blocks: BlogBlock[];
  onChange: (blocks: BlogBlock[]) => void;
  entityId: string;
};

function updateBlock(
  blocks: BlogBlock[],
  id: string,
  patch: Partial<BlogBlock>,
) {
  return blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as BlogBlock) : b));
}

export function BlogBlockEditor({ blocks, onChange, entityId }: Props) {
  const types = useMemo(
    () =>
      [
        "heading",
        "paragraph",
        "image",
        "list",
        "quote",
      ] as const satisfies readonly BlogBlock["type"][],
    [],
  );

  function move(id: string, dir: -1 | 1) {
    const i = blocks.findIndex((b) => b.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    onChange(next);
  }

  function remove(id: string) {
    if (blocks.length <= 1) {
      onChange([newBlock("paragraph")]);
      return;
    }
    onChange(blocks.filter((b) => b.id !== id));
  }

  function add(type: BlogBlock["type"]) {
    onChange([...blocks, newBlock(type)]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Nội dung bài viết</h2>
          <p className="text-xs text-muted-foreground">
            Xếp từng phần: tiêu đề → đoạn văn → ảnh. Thứ tự trên đây là thứ tự
            hiển thị khi đọc bài.
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="outline">
              <Plus className="size-4" />
              Thêm phần
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {types.map((t) => (
              <DropdownMenuItem key={t} onClick={() => add(t)}>
                {BLOCK_LABELS[t]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ol className="space-y-4">
        {blocks.map((block, index) => (
          <li
            key={block.id}
            className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd]"
          >
            <div className="flex items-center gap-2 border-b border-[#e8edf3] px-3 py-2">
              <GripVertical className="size-4 shrink-0 text-muted-foreground" />
              <span className="text-xs font-semibold uppercase tracking-wide text-[#426895]">
                {index + 1}. {BLOCK_LABELS[block.type]}
              </span>
              <div className="ml-auto flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  disabled={index === 0}
                  onClick={() => move(block.id, -1)}
                >
                  <ChevronUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  disabled={index === blocks.length - 1}
                  onClick={() => move(block.id, 1)}
                >
                  <ChevronDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  onClick={() => remove(block.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>

            <BlockEditorRow
              block={block}
              index={index}
              entityId={entityId}
              onChange={onChange}
              blocks={blocks}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function BlockEditorRow({
  block,
  index,
  entityId,
  blocks,
  onChange,
}: {
  block: BlogBlock;
  index: number;
  entityId: string;
  blocks: BlogBlock[];
  onChange: (b: BlogBlock[]) => void;
}) {
  const tid = `block-${block.id}`;

  if (block.type === "heading") {
    return (
      <div className="p-3">
        <RichTextToolbar
          textareaId={tid}
          value={block.text}
          onChange={(text) =>
            onChange(updateBlock(blocks, block.id, { text }))
          }
          showHeadingLevel
          headingLevel={block.level}
          onHeadingLevelChange={(level) =>
            onChange(updateBlock(blocks, block.id, { level }))
          }
          showAlign
          align={block.align}
          onAlignChange={(align) =>
            onChange(updateBlock(blocks, block.id, { align }))
          }
        />
        <Textarea
          id={tid}
          className="min-h-[72px] rounded-t-none border-[#e8edf3] font-semibold"
          placeholder="Nhập tiêu đề phần này..."
          value={block.text}
          onChange={(e) =>
            onChange(updateBlock(blocks, block.id, { text: e.target.value }))
          }
        />
      </div>
    );
  }

  if (block.type === "paragraph") {
    return (
      <div className="p-3">
        <RichTextToolbar
          textareaId={tid}
          value={block.text}
          onChange={(text) =>
            onChange(updateBlock(blocks, block.id, { text }))
          }
          showSize
          size={block.size}
          onSizeChange={(size) =>
            onChange(updateBlock(blocks, block.id, { size }))
          }
          showAlign
          align={block.align}
          onAlignChange={(align) =>
            onChange(updateBlock(blocks, block.id, { align }))
          }
        />
        <Textarea
          id={tid}
          className="min-h-[120px] rounded-t-none border-[#e8edf3]"
          placeholder="Viết nội dung đoạn văn..."
          value={block.text}
          onChange={(e) =>
            onChange(updateBlock(blocks, block.id, { text: e.target.value }))
          }
        />
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ImageIcon className="size-4" />
          Ảnh hiển thị giữa bài (full width)
        </div>
        <ScopeImageUpload
          mediaType="blog_inline"
          label="Tải hoặc dán đường dẫn ảnh"
          value={block.src || null}
          onChange={(src) =>
            onChange(updateBlock(blocks, block.id, { src: src ?? "" }))
          }
        />
        <div>
          <Label className="text-xs">Mô tả ảnh (tùy chọn)</Label>
          <Input
            value={block.alt}
            onChange={(e) =>
              onChange(updateBlock(blocks, block.id, { alt: e.target.value }))
            }
            placeholder="Ví dụ: Showroom VinFast Vân Canh"
          />
        </div>
      </div>
    );
  }

  if (block.type === "list") {
    return (
      <div className="space-y-2 p-4">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={!block.ordered ? "secondary" : "outline"}
            onClick={() =>
              onChange(updateBlock(blocks, block.id, { ordered: false }))
            }
          >
            Danh sách chấm
          </Button>
          <Button
            type="button"
            size="sm"
            variant={block.ordered ? "secondary" : "outline"}
            onClick={() =>
              onChange(updateBlock(blocks, block.id, { ordered: true }))
            }
          >
            Danh sách số
          </Button>
        </div>
        <Textarea
          className="min-h-[100px] border-[#e8edf3]"
          value={block.items.join("\n")}
          onChange={(e) =>
            onChange(
              updateBlock(blocks, block.id, {
                items: e.target.value.split("\n"),
              }),
            )
          }
          placeholder="Mỗi dòng một ý..."
        />
      </div>
    );
  }

  if (block.type === "quote") {
    return (
      <div className="p-4">
        <Label className="text-xs">Trích dẫn / lưu ý (khối xám xanh trên web)</Label>
        <Textarea
          className="mt-2 min-h-[80px] border-[#e8edf3]"
          value={block.text}
          onChange={(e) =>
            onChange(updateBlock(blocks, block.id, { text: e.target.value }))
          }
          placeholder="Ví dụ: Giá tham khảo, vui lòng xác nhận tại showroom..."
        />
      </div>
    );
  }

  return null;
}