"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import { FontFamily } from "@tiptap/extension-font-family";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ImageIcon,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { TableBubbleMenu } from "@/features/admin/components/blog/table-bubble-menu";
import { TableInsertGrid } from "@/features/admin/components/blog/table-insert-grid";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { FontSize } from "@/features/blog/lib/tiptap/extensions";
import { normalizeArticleLinkRel, normalizeDealerLink } from "@/features/blog/lib/article-links";
import { legacyMarkdownToHtml } from "@/features/blog/lib/legacy-md-to-html";
import { adminApi } from "@/features/admin/lib/admin-api";

// Keep the Link extension's existing URI validation and external default rel.
const ArticleLink = Link.extend({
  renderHTML(props) {
    const { HTMLAttributes } = props;
    if (typeof HTMLAttributes.href !== "string") {
      return this.parent!(props);
    }
    const href = normalizeDealerLink(HTMLAttributes.href);
    const rel = typeof HTMLAttributes.rel === "string"
      ? HTMLAttributes.rel
      : this.options.HTMLAttributes.rel;
    const normalizedRel = normalizeArticleLinkRel(HTMLAttributes.href, rel);
    return this.parent!({
      ...props,
      HTMLAttributes: {
        ...HTMLAttributes,
        href,
        ...(normalizedRel === undefined ? {} : { rel: normalizedRel }),
      },
    });
  },
});

const FONTS = [
  { label: "Mặc định", value: "default" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
];

const FONT_SIZES = [
  "12px",
  "14px",
  "16px",
  "18px",
  "20px",
  "24px",
  "28px",
  "32px",
  "36px",
];

type Props = {
  initialHtml: string;
  onChange: (html: string) => void;
  uploadEntityId: string;
};

export function WordBlogEditor({
  initialHtml,
  onChange,
  uploadEntityId,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [bootHtml] = useState(() => legacyMarkdownToHtml(initialHtml));
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false }),
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image.configure({ inline: false, allowBase64: false }),
      ArticleLink.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "font-semibold text-[#075bc7] underline underline-offset-2",
        },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder:
          "Soạn như Word: gõ chữ, bôi đen → B hoặc cỡ chữ lớn cho tiêu đề…",
      }),
    ],
    content: bootHtml,
    editorProps: {
      attributes: {
        class:
          "tiptap-editor min-h-[420px] w-full max-w-none px-4 py-5 focus:outline-none",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  useEffect(() => {
    if (!editor) return;
    const id = requestAnimationFrame(() => onChange(editor.getHTML()));
    return () => cancelAnimationFrame(id);
  }, [editor, onChange]);

  async function uploadImage(file: File) {
    if (!editor) return;
    const form = new FormData();
    form.set("file", file);
    form.set("mediaType", "blog_inline");
    try {
      const res = await adminApi
        .post("uploads/blog", { body: form })
        .json<{ url: string }>();
      editor.chain().focus().setImage({ src: res.url }).run();
      toast.success("Đã chèn ảnh");
    } catch {
      toast.error("Upload ảnh thất bại");
    }
  }

  function insertTable(rows: number, cols: number) {
    editor
      ?.chain()
      .focus()
      .insertTable({ rows, cols, withHeaderRow: rows > 1 })
      .run();
  }

  if (!editor) {
    return (
      <div className="min-h-[480px] w-full animate-pulse rounded-lg border border-[#e8edf3] bg-[#f7f8fa]" />
    );
  }

  return (
    <div className="w-full rounded-lg border border-[#e8edf3] bg-white">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void uploadImage(f);
          e.target.value = "";
        }}
      />

      <div className="sticky top-0 z-30 rounded-t-lg border-b border-[#e8edf3] bg-[#f7f8fa] shadow-sm">
        <EditorToolbar
          editor={editor}
          onPickImage={() => fileRef.current?.click()}
          onInsertTable={insertTable}
        />
      </div>

      <div className="relative rounded-b-lg">
        <TableBubbleMenu editor={editor} />
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function EditorToolbar({
  editor,
  onPickImage,
  onInsertTable,
}: {
  editor: Editor;
  onPickImage: () => void;
  onInsertTable: (rows: number, cols: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 p-2">
      <IconBtn
        disabled={!editor.can().chain().undo().run()}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 className="size-4" />
      </IconBtn>
      <IconBtn
        disabled={!editor.can().chain().redo().run()}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 className="size-4" />
      </IconBtn>
      <Sep />

      <Select
        onValueChange={(v) => {
          if (v === "default") editor.chain().focus().unsetFontFamily().run();
          else editor.chain().focus().setFontFamily(v).run();
        }}
      >
        <SelectTrigger className="h-8 w-[118px] bg-white text-xs">
          <SelectValue placeholder="Font" />
        </SelectTrigger>
        <SelectContent>
          {FONTS.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        onValueChange={(v) => editor.chain().focus().setFontSize(v).run()}
      >
        <SelectTrigger className="h-8 w-[84px] bg-white text-xs">
          <SelectValue placeholder="Cỡ" />
        </SelectTrigger>
        <SelectContent>
          {FONT_SIZES.map((s) => (
            <SelectItem key={s} value={s}>
              {s.replace("px", "")} px
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Sep />

      <Toggle
        pressed={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="In đậm"
      >
        <Bold className="size-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="size-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="size-4" />
      </Toggle>

      <Sep />

      <Toggle
        pressed={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      >
        <AlignLeft className="size-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      >
        <AlignCenter className="size-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      >
        <AlignRight className="size-4" />
      </Toggle>

      <Sep />

      <Toggle
        pressed={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="size-4" />
      </Toggle>
      <Toggle
        pressed={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="size-4" />
      </Toggle>

      <Sep />

      <TableInsertGrid onInsert={onInsertTable} />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        title="Chèn ảnh"
        onClick={onPickImage}
      >
        <ImageIcon className="size-4" />
      </Button>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8"
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function Toggle({
  children,
  pressed,
  onClick,
  title,
}: {
  children: ReactNode;
  pressed: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <Button
      type="button"
      variant={pressed ? "secondary" : "ghost"}
      size="icon"
      className="size-8"
      title={title}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function Sep() {
  return <Separator orientation="vertical" className="mx-1 h-6" />;
}