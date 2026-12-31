import sanitizeHtml from "sanitize-html";
import { sanitizeArticleHtml } from "@/features/blog/lib/article-content";
import { stripEmbeddedBlogCta } from "@/features/blog/lib/blog-cta";
import { legacyMarkdownToHtml } from "@/features/blog/lib/legacy-md-to-html";

/**
 * Preview only: permit the dealer's own image assets, including staged media.
 * Never fetch a user-supplied external image or a non-image URL while previewing.
 */
export function blogPreviewImageSrc(raw?: string | null): string | null {
  if (!raw || raw !== raw.trim() || /[\\\u0000-\u001f\u007f%?#]/.test(raw) ||
      raw.includes("..") || raw.startsWith("//")) return null;
  let path = raw;
  if (raw.startsWith("https://")) {
    try {
      const url = new URL(raw);
      if (url.username || url.password || url.port ||
          !["vinfastvancanh.vn", "admin.vinfastvancanh.vn"].includes(url.hostname)) {
        return null;
      }
      path = url.pathname;
    } catch {
      return null;
    }
  }
  return /^\/(?:api\/media|assets)\/[a-z0-9/_\-.]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(path)
    ? path : null;
}

/** Model the same body cleanup as Save without calling the mutation endpoint.
 * A second, preview-only pass disables links and blocks remote images.
 * Neither this HTML nor the preview date/status is persisted.
 */
export function blogPreviewBody(htmlOrMarkdown: string): string {
  const cleaned = stripEmbeddedBlogCta(sanitizeArticleHtml(legacyMarkdownToHtml(htmlOrMarkdown)));
  return sanitizeHtml(cleaned, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "u", "span"],
    allowedAttributes: {
      "*": ["style", "class"],
      a: ["title"],
      img: ["src", "alt", "title", "width", "height"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedClasses: {
      "*": ["text-left", "text-right", "text-center", "text-lg",
        "font-semibold", "text-[#075bc7]", "underline", "underline-offset-2"],
    },
    allowedStyles: {
      "*": {
        "font-size": [/^\d+(px|em|rem|%)$/],
        "line-height": [/^\d+(\.\d+)?(px|em|rem|%)?$/],
        "text-align": [/^(left|right|center|justify)$/],
        "font-family": [/^[a-zA-Z0-9'"\s,-]+$/],
      },
    },
    transformTags: {
      a: (tagName, attrs) => {
        const attribs: Record<string, string> = {};
        if (attrs.href) attribs.title = attrs.href;
        return { tagName, attribs };
      },
      img: (tagName, attrs) => {
        const src = blogPreviewImageSrc(attrs.src);
        return { tagName, attribs: src ? { ...attrs, src } : {} };
      },
    },
    exclusiveFilter: frame => frame.tag === "img" && !frame.attribs.src,
  });
}
