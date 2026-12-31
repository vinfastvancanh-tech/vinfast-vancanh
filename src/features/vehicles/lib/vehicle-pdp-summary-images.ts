/**
 * Ảnh khối product summary (theme + theo màu) — mock trong preset, sau trong `pdp_content`.
 * @see docs/vinfast-ebike-pdp/13-product-summary-db-pending.md
 */

export type PdpSummaryImageFrame = {
  width: number;
  height: number;
};

export type PdpSummaryColorImage = {
  imageSrc: string;
};

export type PdpProductSummaryImages = {
  /** Ảnh theme / fallback khi thiếu ảnh màu */
  themeImageSrc: string;
  /** Khung cố định — mọi ảnh màu fit trong frame để đổi màu không nhảy layout */
  frame: PdpSummaryImageFrame;
  colorImagesByVariantId: Record<string, PdpSummaryColorImage>;
};

export const DEFAULT_PDP_SUMMARY_IMAGE_FRAME: PdpSummaryImageFrame = {
  width: 900,
  height: 600,
};

export function resolvePdpSummaryColorImage(
  images: PdpProductSummaryImages,
  variantId: string,
  apiGallerySrc?: string | null,
): string | null {
  return (
    images.colorImagesByVariantId[variantId]?.imageSrc ??
    apiGallerySrc ??
    images.themeImageSrc ??
    null
  );
}