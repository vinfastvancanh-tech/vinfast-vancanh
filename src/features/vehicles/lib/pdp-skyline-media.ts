/**
 * Skyline hero từng trỏ `/api/media/.../pdp/highlights/...` (CMS cũ).
 * File thật nằm trong `public/assets/e-scooter/`.
 */
const LEGACY_SKYLINE_RE =
  /\/api\/media\/.*hinh-anh-xe-may-dien-hero-(mobile|desktop)\.webp$/i;

export function isLegacyPdpSkylineMediaUrl(url: string): boolean {
  return LEGACY_SKYLINE_RE.test(url.trim());
}

/** Trả `null` nếu URL legacy — caller dùng default `/assets/...`. */
export function normalizePdpSkylineSrc(
  url: string | null | undefined,
): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  if (isLegacyPdpSkylineMediaUrl(trimmed)) return null;
  return trimmed;
}