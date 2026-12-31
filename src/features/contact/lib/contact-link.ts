export const BLOG_LINK_TARGETS = [
  { label: "Liên hệ / Đăng ký tư vấn", href: "/#lienhe" },
  { label: "Danh mục xe máy điện", href: "/#xe" },
  { label: "Ưu đãi", href: "/#uudai" },
  { label: "Dịch vụ 3S", href: "/#dichvu" },
  { label: "Tin tức (trang chủ)", href: "/#tintuc" },
  { label: "Trang tất cả tin", href: "/tin-tuc" },
  { label: "Trang chủ", href: "/" },
] as const;

export type BlogLinkHref = (typeof BLOG_LINK_TARGETS)[number]["href"];

export const DEFAULT_BLOG_LINK_HREF: BlogLinkHref = "/#lienhe";

/** Link cuối bài tin — cố định, không chỉnh trên admin. */
export const DEFAULT_BLOG_CTA_LABEL = "Tư vấn Feliz hoặc Evo";

export function blogLinkHtml(label: string, href: string) {
  const text = label.trim() || "Xem thêm";
  return `<a href="${href}">${escapeText(text)}</a>`;
}

function escapeText(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

/** @deprecated use blogLinkHtml */
export const BLOG_CONTACT_HREF = DEFAULT_BLOG_LINK_HREF;
export function contactLinkHtml(label: string) {
  return blogLinkHtml(label, DEFAULT_BLOG_LINK_HREF);
}