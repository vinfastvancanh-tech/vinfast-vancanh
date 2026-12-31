/** Tiêu đề section PDP — đồng bộ typography tagline hero (VinFast ebike-pdp-v2). */
export const PDP_SECTION_TITLE_CLASS =
  "text-center text-[48px] leading-[57.6px] font-light tracking-[-0.96px] text-[#0b0b0b]";

/** Subtitle dưới tiêu đề section (specs, lead footer, …). */
export const PDP_SECTION_SUBTITLE_CLASS =
  "mt-3 text-center text-[20px] font-normal leading-snug text-[#9a9a9a]";

export const PDP_SECTION_SCROLL_MT_CLASS =
  "scroll-mt-[calc(var(--site-header-offset,5.5rem)+2rem)]";

/** Padding dọc đồng bộ giữa các section PDP. */
export const PDP_SECTION_PADDING_CLASS = "px-4 py-16 sm:px-6 sm:py-20 lg:py-24";

/** Khoảng cách từ title/subtitle tới nội dung chính. */
export const PDP_SECTION_BODY_MT_CLASS = "mt-10 sm:mt-12";

export function VehiclePdpSectionTitle({ children }: { children: string }) {
  return <h2 className={PDP_SECTION_TITLE_CLASS}>{children}</h2>;
}

export function VehiclePdpSectionSubtitle({ children }: { children: string }) {
  return <p className={PDP_SECTION_SUBTITLE_CLASS}>{children}</p>;
}