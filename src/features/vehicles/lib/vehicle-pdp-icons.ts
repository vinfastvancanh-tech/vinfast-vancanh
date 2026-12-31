/**
 * Icon PDP xe máy điện — key DB → file trong `public/assets/e-scooter/icons/`.
 */

const ICON_BASE = "/assets/e-scooter/icons";

export const PDP_ICON_SRC_BY_KEY: Record<string, string> = {
  "icon-lightning": `${ICON_BASE}/icon-lightning.svg`,
  "icon-pen-outlined": `${ICON_BASE}/icon-pen-outlined.svg`,
  "icon-chip-outlined": `${ICON_BASE}/icon-chip-outlined.svg`,
  "icon-shield-outlined": `${ICON_BASE}/icon-shield-outlined.svg`,
  "icon-ebike": `${ICON_BASE}/icon-ebike.svg`,
  "swap-icon-battery": `${ICON_BASE}/swap-icon-battery.svg`,
};

/** SVG đã có vòng tròn xanh sẵn (80×80). */
export const PDP_ICON_HAS_CIRCLE_BADGE = new Set<string>([
  "icon-lightning",
  "icon-ebike",
]);

export function resolvePdpIconSrc(iconKey: string): string | null {
  return PDP_ICON_SRC_BY_KEY[iconKey] ?? null;
}