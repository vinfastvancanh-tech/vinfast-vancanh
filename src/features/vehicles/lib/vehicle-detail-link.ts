/** Đường dẫn trang chi tiết xe trên site đại lý. */
export function vehiclePdpPath(slug: string): string {
  const s = slug.trim().replace(/^\/+|\/+$/g, "");
  return s ? `/xe/${s}` : "/xe";
}

/** Để trống → trang chi tiết theo slug; có URL → giữ nguyên (trim). */
export function resolveVinfastSourceUrl(
  raw: string | null | undefined,
  slug: string,
): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return vehiclePdpPath(slug);
  return trimmed;
}

export function isExternalHttpUrl(href: string): boolean {
  return /^https?:\/\//i.test(href.trim());
}