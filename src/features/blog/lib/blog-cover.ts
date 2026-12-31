// Keep the existing URL column usable by older readers. The versioned
// fragment is never sent to the image server or exposed in public metadata.
const ALT_MARKER = "#vf-alt-v1=";
export const COVER_ALT_LIMIT = 200;
export const ARTICLE_SHARE_FALLBACK = "/assets/article-share.png";

export function readBlogCover(value?: string | null) {
  const raw = value?.trim() ?? "";
  const i = raw.indexOf(ALT_MARKER);
  if (i < 0) return { src: raw || null, alt: "" };
  const src = raw.slice(0, i) || null;
  try {
    return { src, alt: decodeURIComponent(raw.slice(i + ALT_MARKER.length)).trim() };
  } catch {
    return { src, alt: "" };
  }
}

export function writeBlogCover(src: string | null, alt: string) {
  if (!src) return null;
  return alt.trim() ? src + ALT_MARKER + encodeURIComponent(alt.trim()) : src;
}

export function validBlogCover(value: string) {
  const { src, alt } = readBlogCover(value);
  return Boolean(
    src && !src.includes("..") &&
    /^\/api\/media\/(?:_staging\/)?blog\/covers\/[a-zA-Z0-9-]+\/[\w.-]+\.(?:png|jpe?g|webp)$/i.test(src) &&
    alt && alt.length <= COVER_ALT_LIMIT && !/[\r\n]/.test(alt) &&
    writeBlogCover(src, alt) === value
  );
}

export function promotedBlogCover(
  value: string | null,
  replacements: ReadonlyMap<string, string>,
) {
  const { src, alt } = readBlogCover(value);
  const next = src && replacements.get(src);
  return next ? writeBlogCover(next, alt) : value;
}
