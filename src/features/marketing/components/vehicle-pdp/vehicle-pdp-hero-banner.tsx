"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  DEFAULT_PDP_SKYLINE_DESKTOP_SRC,
  DEFAULT_PDP_SKYLINE_MOBILE_SRC,
} from "@/features/vehicles/lib/vehicle-pdp-hero-defaults";
import { normalizePdpSkylineSrc } from "@/features/vehicles/lib/pdp-skyline-media";

const HERO_SKYLINE_MOBILE = { width: 1170, height: 1176 } as const;

import {
  PDP_HERO_VEHICLE_DELAY_S,
  PDP_HERO_VEHICLE_DURATION_S,
} from "@/features/vehicles/lib/vehicle-pdp-hero-motion";

export type VehiclePdpHeroBannerProps = {
  productName: string;
  vehicleImageSrc: string;
  vehicleImageAlt: string;
  vehicleImageDesktopSrc?: string | null;
  skylineMobileSrc?: string | null;
  skylineDesktopSrc?: string | null;
};

/**
 * PDP hero — một khối: skyline (nền) → chữ watermark (giữa) → xe (trước, chồng lên nền).
 */
export function VehiclePdpHeroBanner({
  productName,
  vehicleImageSrc,
  vehicleImageAlt,
  vehicleImageDesktopSrc,
  skylineMobileSrc,
  skylineDesktopSrc,
}: VehiclePdpHeroBannerProps) {
  const skylineMobile =
    normalizePdpSkylineSrc(skylineMobileSrc) || DEFAULT_PDP_SKYLINE_MOBILE_SRC;
  const skylineDesktop =
    normalizePdpSkylineSrc(skylineDesktopSrc) ||
    DEFAULT_PDP_SKYLINE_DESKTOP_SRC;
  const displayName = productName.trim().toUpperCase();
  const reduceMotion = useReducedMotion();

  return (
    <section
      className="relative isolate z-0 w-full overflow-hidden bg-white"
      data-ebike-pdp-section="hero"
      aria-labelledby="pdp-hero-title"
    >
      <div className="relative mx-auto min-h-[480px] w-full sm:min-h-[540px] lg:min-h-[620px]">
        {/* Lớp 1 — ảnh nền skyline (band cao ~350–400) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[350px] w-full sm:h-[370px] lg:h-[400px]"
          aria-hidden="true"
        >
          <picture className="block size-full">
            <source media="(min-width: 1024px)" srcSet={skylineDesktop} />
            <img
              src={skylineMobile}
              alt=""
              width={HERO_SKYLINE_MOBILE.width}
              height={HERO_SKYLINE_MOBILE.height}
              className="block size-full object-cover object-bottom"
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div>

        {/* Lớp 2 — chữ trên nền (phía sau xe) */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-[22%] z-[5] flex justify-center px-4 sm:top-[20%] lg:top-[18%]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.5, ease: [0.22, 0.85, 0.25, 1] }
          }
        >
          <div className="w-full max-w-[min(92vw,860px)] px-2 text-center">
            <p
              className="mb-2 text-sm font-medium tracking-[0.35em] text-neutral-400/90 uppercase select-none sm:text-base"
              aria-hidden="true"
            >
              VinFast
            </p>
            <p
              className="font-light italic tracking-tight text-neutral-300/95 uppercase select-none"
              style={{
                fontSize: "clamp(3rem, 12vw, 9rem)",
                lineHeight: 0.95,
              }}
              aria-hidden="true"
            >
              {displayName}
            </p>
          </div>
        </motion.div>

        {/* Lớp 3 — ảnh xe chồng lên skyline + phần trắng phía dưới */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-center px-2 pb-2 sm:px-6 sm:pb-4"
          initial={{ opacity: 1, x: "-50vw" }}
          animate={{ opacity: 1, x: 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  delay: PDP_HERO_VEHICLE_DELAY_S,
                  duration: PDP_HERO_VEHICLE_DURATION_S,
                  ease: [0.22, 0.85, 0.25, 1],
                }
          }
        >
          <VehicleHeroPicture
            alt={vehicleImageAlt}
            mobileSrc={vehicleImageSrc}
            desktopSrc={vehicleImageDesktopSrc}
          />
        </motion.div>
      </div>

      <h1 id="pdp-hero-title" className="sr-only">
        VinFast {productName}
      </h1>
    </section>
  );
}

function VehicleHeroPicture({
  alt,
  mobileSrc,
  desktopSrc,
}: {
  alt: string;
  mobileSrc: string;
  desktopSrc?: string | null;
}) {
  const className =
    "relative z-10 h-auto w-[min(118%,1120px)] max-w-none max-h-[min(58vh,700px)] -translate-y-6 object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.12)] sm:-translate-y-10 lg:max-h-[min(52vh,740px)] lg:-translate-y-12";

  if (desktopSrc) {
    return (
      <picture className="relative z-10 block w-full">
        <source media="(min-width: 1024px)" srcSet={desktopSrc} />
        <img
          src={mobileSrc}
          alt={alt}
          className={className}
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
      </picture>
    );
  }

  return (
    <img
      src={mobileSrc}
      alt={alt}
      width={1200}
      height={800}
      className={className}
      fetchPriority="high"
      loading="eager"
      decoding="async"
    />
  );
}