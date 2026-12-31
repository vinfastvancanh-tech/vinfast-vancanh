"use client";

import { motion, useReducedMotion } from "framer-motion";
import { VehiclePdpSectionTitle } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";
import { PDP_HERO_TAGLINE_DELAY_S } from "@/features/vehicles/lib/vehicle-pdp-hero-motion";

type VehiclePdpHeroTaglineProps = {
  children: string;
};

/** Dòng mô tả ngắn dưới visual hero (ebike-pdp-v2-hero__copy h2). */
export function VehiclePdpHeroTagline({ children }: VehiclePdpHeroTaglineProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="bg-white px-4 pb-10 pt-6 text-center sm:px-8 sm:pb-12 sm:pt-8"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              delay: PDP_HERO_TAGLINE_DELAY_S,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }
      }
    >
      <VehiclePdpSectionTitle>{children}</VehiclePdpSectionTitle>
    </motion.div>
  );
}