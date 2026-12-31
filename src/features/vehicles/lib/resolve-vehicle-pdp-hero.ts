import {
  DEFAULT_PDP_SKYLINE_DESKTOP_SRC,
  DEFAULT_PDP_SKYLINE_MOBILE_SRC,
} from "@/features/vehicles/lib/vehicle-pdp-hero-defaults";
import { normalizePdpSkylineSrc } from "@/features/vehicles/lib/pdp-skyline-media";
import { resolvePdpHeroPreset } from "@/features/vehicles/lib/vehicle-pdp-hero-presets";

type VehicleHeroSource = {
  slug: string;
  heroImage: string | null;
  colorVariants: { imageSrc: string }[];
};

export type ResolvedPdpHero = {
  vehicleImageSrc: string;
  vehicleImageDesktopSrc?: string | null;
  tagline?: string | null;
  skylineMobileSrc: string;
  skylineDesktopSrc: string;
};

/** Banner PDP: ảnh từ danh mục xe; tagline/skyline từ preset theo slug (không còn bảng DB). */
export function resolveVehiclePdpHero(
  vehicle: VehicleHeroSource,
): ResolvedPdpHero | null {
  const preset = resolvePdpHeroPreset(vehicle.slug);

  const vehicleImageSrc =
    preset?.vehicleImageSrc?.trim() ||
    vehicle.heroImage ||
    vehicle.colorVariants[0]?.imageSrc ||
    null;

  if (!vehicleImageSrc) {
    return null;
  }

  return {
    vehicleImageSrc,
    vehicleImageDesktopSrc: preset?.vehicleImageDesktopSrc?.trim() || null,
    tagline: preset?.tagline?.trim() || null,
    skylineMobileSrc:
      normalizePdpSkylineSrc(preset?.skylineMobileSrc) ||
      DEFAULT_PDP_SKYLINE_MOBILE_SRC,
    skylineDesktopSrc:
      normalizePdpSkylineSrc(preset?.skylineDesktopSrc) ||
      DEFAULT_PDP_SKYLINE_DESKTOP_SRC,
  };
}