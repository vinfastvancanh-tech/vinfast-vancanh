import { v4 as uuidv4 } from "uuid";

export type TextAlign = "left" | "center" | "right";

export type BlogBlock =
  | {
      id: string;
      type: "heading";
      level: 1 | 2 | 3;
      text: string;
      align: TextAlign;
    }
  | {
      id: string;
      type: "paragraph";
      text: string;
      align: TextAlign;
      size: "normal" | "large";
    }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "list"; ordered: boolean; items: string[] }
  | { id: string; type: "quote"; text: string };

export const BLOG_CATEGORIES = [
  "Sự kiện",
  "Tin VinFast",
  "Cẩm nang xe điện",
  "Ưu đãi",
  "Dịch vụ",
  "So sánh",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export function newBlock(type: BlogBlock["type"]): BlogBlock {
  const id = uuidv4();
  switch (type) {
    case "heading":
      return { id, type, level: 2, text: "", align: "left" };
    case "paragraph":
      return { id, type, text: "", align: "left", size: "normal" };
    case "image":
      return { id, type, src: "", alt: "" };
    case "list":
      return { id, type, ordered: false, items: [""] };
    case "quote":
      return { id, type, text: "" };
    default:
      return { id, type: "paragraph", text: "", align: "left", size: "normal" };
  }
}

function alignClass(align: TextAlign) {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

/** Biên dịch khối → markdown/HTML lưu DB (hiển thị qua MarkdownArticle + rehype-raw). */
export function blocksToMarkdown(blocks: BlogBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading": {
          if (b.align !== "left") {
            return `<h${b.level} class="${alignClass(b.align)}">${escapeHtml(b.text)}</h${b.level}>`;
          }
          return `${"#".repeat(b.level)} ${b.text}`.trim();
        }
        case "paragraph": {
          const classes = [
            alignClass(b.align),
            b.size === "large" ? "text-lg" : "",
          ]
            .filter(Boolean)
            .join(" ");
          if (classes !== "text-left" || b.size === "large") {
            return `<p class="${classes}">${inlineMdToHtml(b.text)}</p>`;
          }
          return b.text;
        }
        case "image":
          if (!b.src.trim()) return "";
          return `![${b.alt}](${b.src.trim()})`;
        case "list": {
          const items = b.items.filter((i) => i.trim());
          if (items.length === 0) return "";
          if (b.ordered) {
            return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
          }
          return items.map((item) => `- ${item}`).join("\n");
        }
        case "quote":
          if (!b.text.trim()) return "";
          return b.text
            .split("\n")
            .map((line) => `> ${line}`)
            .join("\n");
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** **bold** *italic* <u>underline</u> trong đoạn (đơn giản). */
function inlineMdToHtml(text: string) {
  let s = escapeHtml(text);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");
  s = s.replace(/<u>(.+?)<\/u>/g, "<u>$1</u>");
  s = s.replace(/\n/g, "<br />");
  return s;
}

/** Phân tích markdown hiện có → khối (best-effort khi mở bài cũ). */
export function markdownToBlocks(md: string): BlogBlock[] {
  const raw = md.trim();
  if (!raw) return [newBlock("paragraph")];

  const parts = raw.split(/\n\n+/);
  const blocks: BlogBlock[] = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const img = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (img) {
      blocks.push({
        id: uuidv4(),
        type: "image",
        alt: img[1] ?? "",
        src: img[2] ?? "",
      });
      continue;
    }

    const hHtml = trimmed.match(
      /^<h([123])\s+class="([^"]+)">([\s\S]*)<\/h\1>$/i,
    );
    if (hHtml) {
      blocks.push({
        id: uuidv4(),
        type: "heading",
        level: Number(hHtml[1]) as 1 | 2 | 3,
        align: classToAlign(hHtml[2]),
        text: stripTags(hHtml[3]),
      });
      continue;
    }

    const pHtml = trimmed.match(/^<p class="([^"]+)">([\s\S]*)<\/p>$/i);
    if (pHtml) {
      const cls = pHtml[1];
      blocks.push({
        id: uuidv4(),
        type: "paragraph",
        align: classToAlign(cls),
        size: cls.includes("text-lg") ? "large" : "normal",
        text: htmlToInlineMd(pHtml[2]),
      });
      continue;
    }

    if (/^#{1,3}\s/.test(trimmed)) {
      const level = trimmed.match(/^(#+)/)?.[1].length ?? 2;
      const text = trimmed.replace(/^#+\s*/, "");
      blocks.push({
        id: uuidv4(),
        type: "heading",
        level: Math.min(3, level) as 1 | 2 | 3,
        text,
        align: "left",
      });
      continue;
    }

    if (/^>\s/.test(trimmed)) {
      blocks.push({
        id: uuidv4(),
        type: "quote",
        text: trimmed
          .split("\n")
          .map((l) => l.replace(/^>\s?/, ""))
          .join("\n"),
      });
      continue;
    }

    if (/^[-*]\s/m.test(trimmed) && !/^\d+\.\s/m.test(trimmed)) {
      blocks.push({
        id: uuidv4(),
        type: "list",
        ordered: false,
        items: trimmed.split("\n").map((l) => l.replace(/^[-*]\s*/, "")),
      });
      continue;
    }

    if (/^\d+\.\s/m.test(trimmed)) {
      blocks.push({
        id: uuidv4(),
        type: "list",
        ordered: true,
        items: trimmed.split("\n").map((l) => l.replace(/^\d+\.\s*/, "")),
      });
      continue;
    }

    blocks.push({
      id: uuidv4(),
      type: "paragraph",
      text: trimmed,
      align: "left",
      size: "normal",
    });
  }

  return blocks.length > 0 ? blocks : [newBlock("paragraph")];
}

function classToAlign(cls: string): TextAlign {
  if (cls.includes("text-center")) return "center";
  if (cls.includes("text-right")) return "right";
  return "left";
}

function stripTags(s: string) {
  return s.replace(/<[^>]+>/g, "").trim();
}

function htmlToInlineMd(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<strong>(.*?)<\/strong>/gi, "**$1**")
    .replace(/<em>(.*?)<\/em>/gi, "*$1*")
    .replace(/<u>(.*?)<\/u>/gi, "<u>$1</u>")
    .replace(/<[^>]+>/g, "")
    .trim();
}

export const BLOCK_LABELS: Record<BlogBlock["type"], string> = {
  heading: "Tiêu đề",
  paragraph: "Đoạn văn",
  image: "Ảnh minh họa",
  list: "Danh sách",
  quote: "Trích dẫn / ghi chú",
};