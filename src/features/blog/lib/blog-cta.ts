import { DEFAULT_BLOG_LINK_HREF } from "@/features/contact/lib/contact-link";

const TRAILING_MD_LINK =
  /(?:\r?\n)+(\[([^\]]+)\]\(([^)]+)\))\s*$/;

const TRAILING_HTML_LINK =
  /<p>\s*<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/p>\s*$/i;

/** Đường dẫn nội bộ hoặc URL https ngoài (trang VinFast, v.v.). */
export function normalizeBlogCtaHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      if (u.protocol === "http:" || u.protocol === "https:") return u.href;
    } catch {
      return null;
    }
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    const lower = trimmed.toLowerCase();
    if (lower === "/lienhe" || lower === "#lienhe" || lower === "/#lienhe") {
      return "/#lienhe";
    }
    if (lower === "/xe" || lower === "#xe" || lower === "/#xe") return "/#xe";
    if (lower === "/uudai" || lower === "#uudai" || lower === "/#uudai") {
      return "/#uudai";
    }
    if (lower === "/dichvu" || lower === "#dichvu" || lower === "/#dichvu") {
      return "/#dichvu";
    }
    if (lower === "/tintuc" || lower === "#tintuc" || lower === "/#tintuc") {
      return "/#tintuc";
    }
    return trimmed;
  }

  return null;
}

export function splitBlogBodyCta(raw: string): {
  body: string;
  ctaLabel: string;
  ctaHref: string;
} {
  let body = raw;
  let ctaLabel = "";
  let ctaHref: string = DEFAULT_BLOG_LINK_HREF;

  const htmlMatch = body.match(TRAILING_HTML_LINK);
  if (htmlMatch) {
    const href = normalizeBlogCtaHref(htmlMatch[1] ?? "");
    if (href) {
      ctaLabel = stripHtml(htmlMatch[2] ?? "").trim();
      ctaHref = href;
      body = body.slice(0, htmlMatch.index).trimEnd();
    }
  }

  if (!ctaLabel) {
    const mdMatch = body.match(TRAILING_MD_LINK);
    if (mdMatch) {
      const href = normalizeBlogCtaHref(mdMatch[3] ?? "");
      if (href) {
        ctaLabel = mdMatch[2]?.trim() ?? "";
        ctaHref = href;
        body = body.slice(0, mdMatch.index).trimEnd();
      }
    }
  }

  return { body, ctaLabel, ctaHref };
}

export function stripEmbeddedBlogCta(htmlOrMd: string): string {
  return splitBlogBodyCta(htmlOrMd).body;
}

export function resolveBlogPostCta(
  bodyMd: string,
  ctaLabel: string | null | undefined,
  ctaHref: string | null | undefined,
): { bodyMd: string; ctaLabel: string | null; ctaHref: string | null } {
  if (ctaLabel?.trim() && ctaHref?.trim()) {
    const normalized = normalizeBlogCtaHref(ctaHref);
    return {
      bodyMd: stripEmbeddedBlogCta(bodyMd),
      ctaLabel: ctaLabel.trim(),
      ctaHref: normalized ?? ctaHref.trim(),
    };
  }
  const split = splitBlogBodyCta(bodyMd);
  if (split.ctaLabel && split.body !== bodyMd) {
    return {
      bodyMd: split.body,
      ctaLabel: split.ctaLabel,
      ctaHref: split.ctaHref,
    };
  }
  return { bodyMd, ctaLabel: null, ctaHref: null };
}

function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, "");
}