import sanitizeHtml from "sanitize-html";
import { normalizeArticleLinkRel, normalizeDealerLink } from "./article-links";

export function isArticleHtml(content: string) {
  const t = content.trim();
  return t.startsWith("<") && /<\/[a-z][\s\S]*>/i.test(t);
}

export function bodyForEditor(content: string) {
  const t = content.trim();
  if (!t) return "";
  return t;
}

const allowedTags = sanitizeHtml.defaults.allowedTags.concat([
  "img",
  "h1",
  "h2",
  "h3",
  "u",
  "span",
]);

export function sanitizeArticleHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags,
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => {
        if (!attribs.href) return { tagName, attribs };
        const href = normalizeDealerLink(attribs.href);
        const rel = normalizeArticleLinkRel(attribs.href, attribs.rel);
        return {
          tagName,
          attribs: { ...attribs, href, ...(rel === undefined ? {} : { rel }) },
        };
      },
    },
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["style", "class"],
      a: ["href", "title", "class", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedStyles: {
      "*": {
        "font-size": [/^\d+(px|em|rem|%)$/],
        "line-height": [/^\d+(\.\d+)?(px|em|rem|%)?$/],
        "text-align": [/^(left|right|center|justify)$/],
        "font-family": [/.*/],
      },
    },
  });
}