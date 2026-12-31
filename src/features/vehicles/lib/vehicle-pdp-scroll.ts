export const PDP_SUBNAV_LINKS = [
  { id: "pdp-product-summary", label: "Giá & màu" },
  { id: "pdp-features", label: "Tính năng" },
  { id: "pdp-specs", label: "Thông số" },
] as const;

export const PDP_LEAD_FOOTER_ID = "lead-pdp-footer-wrapper";

const SCROLL_ANCHOR_NUDGE_UP = 14;

export function getSiteHeaderOffsetPx(): number {
  if (typeof document === "undefined") return 88;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--site-header-offset",
  );
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 88;
}

export function scrollToPdpSection(sectionId: string) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const top =
    el.getBoundingClientRect().top +
    window.scrollY -
    getSiteHeaderOffsetPx() +
    SCROLL_ANCHOR_NUDGE_UP;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  window.history.pushState(null, "", `#${sectionId}`);
}

export function isPdpPathname(pathname: string | null): boolean {
  return Boolean(pathname?.startsWith("/xe/"));
}