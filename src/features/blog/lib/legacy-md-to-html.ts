import { marked } from "marked";

/** Mở bài markdown cũ trong editor WYSIWYG. */
export function legacyMarkdownToHtml(md: string) {
  const t = md.trim();
  if (!t) return "<p></p>";
  if (t.startsWith("<") && t.includes("</")) return t;
  return marked.parse(t, { async: false }) as string;
}