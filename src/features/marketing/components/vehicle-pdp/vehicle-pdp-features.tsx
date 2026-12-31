"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import {
  getPdpFeatureCallouts,
  getPdpFeatureHighlights,
  type PdpFeatureInfoItemMock,
  type PdpFeaturesPreset,
} from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import { VehiclePdpFeatureCallout } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-feature-callout";
import { VehiclePdpFeatureHighlight } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-feature-highlight";
import {
  PDP_SECTION_BODY_MT_CLASS,
  PDP_SECTION_PADDING_CLASS,
  PDP_SECTION_SCROLL_MT_CLASS,
  VehiclePdpSectionTitle,
} from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";
import {
  pdpImageDesktopSrc,
  pdpImageMobileSrc,
} from "@/features/vehicles/lib/pdp-responsive-image";
import {
  pdpFadeInPlaceItem,
  pdpFadeUpItem,
  pdpFeatureBikeReveal,
  pdpFeatureCalloutFromCenter,
  pdpFeatureStageContainer,
  type PdpFeatureCalloutCorner,
  pdpItem,
  pdpReveal,
  pdpStaggerContainer,
} from "@/features/vehicles/lib/vehicle-pdp-motion";

const MOBILE_CALLOUT_CORNERS: PdpFeatureCalloutCorner[] = [
  "leftTop",
  "leftBottom",
  "rightTop",
  "rightBottom",
];

type VehiclePdpFeaturesProps = {
  preset: PdpFeaturesPreset;
};

export function VehiclePdpFeatures({ preset }: VehiclePdpFeaturesProps) {
  const callouts = getPdpFeatureCallouts(preset);
  const highlights = getPdpFeatureHighlights(preset);
  const [leftTop, leftBottom, rightTop, rightBottom] = callouts;
  const reduceMotion = useReducedMotion();
  const reveal = pdpReveal(reduceMotion, pdpStaggerContainer);
  const item = pdpItem(pdpFadeUpItem, reduceMotion);
  const stageReveal = pdpReveal(reduceMotion, pdpFeatureStageContainer);
  const bikeReveal = pdpItem(pdpFeatureBikeReveal, reduceMotion);
  const highlightsReveal = pdpReveal(reduceMotion, pdpStaggerContainer);
  const highlightItem = pdpItem(pdpFadeInPlaceItem, reduceMotion);

  return (
    <section
      id="pdp-features"
      className={`overflow-x-hidden bg-white ${PDP_SECTION_SCROLL_MT_CLASS} ${PDP_SECTION_PADDING_CLASS}`}
      data-ebike-pdp-section="features"
    >
      <motion.div className="mx-auto max-w-7xl" {...reveal}>
        <motion.p
          {...item}
          className="text-center text-[20px] font-normal leading-snug tracking-[0.16em] text-[#9a9a9a] uppercase"
        >
          {preset.sectionLabel}
        </motion.p>
        <motion.div {...item} className="mt-3 sm:mt-4">
          <VehiclePdpSectionTitle>{preset.headline}</VehiclePdpSectionTitle>
        </motion.div>

        <div
          className={`relative ${PDP_SECTION_BODY_MT_CLASS}`}
          data-ebike-pdp-features-stack
        >
          <div className="relative z-[1]">
            <FeaturesStage
              preset={preset}
              leftTop={leftTop}
              leftBottom={leftBottom}
              rightTop={rightTop}
              rightBottom={rightBottom}
              stageReveal={stageReveal}
              bikeReveal={bikeReveal}
              reduceMotion={!!reduceMotion}
            />
          </div>

          {highlights.length > 0 ? (
            <FeatureHighlightsPanel>
              <motion.div
                className="grid gap-8 md:grid-cols-2 lg:gap-12"
                {...highlightsReveal}
              >
                {highlights.map((highlight) => (
                  <motion.div key={highlight.id} {...highlightItem}>
                    <VehiclePdpFeatureHighlight
                      iconKey={highlight.iconKey}
                      title={highlight.title}
                      description={highlight.description}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </FeatureHighlightsPanel>
          ) : null}
        </div>
      </motion.div>
    </section>
  );
}

function FeaturesStage({
  preset,
  leftTop,
  leftBottom,
  rightTop,
  rightBottom,
  stageReveal,
  bikeReveal,
  reduceMotion,
}: {
  preset: PdpFeaturesPreset;
  leftTop?: PdpFeatureInfoItemMock;
  leftBottom?: PdpFeatureInfoItemMock;
  rightTop?: PdpFeatureInfoItemMock;
  rightBottom?: PdpFeatureInfoItemMock;
  stageReveal: Record<string, unknown>;
  bikeReveal: Record<string, unknown>;
  reduceMotion: boolean;
}) {
  const mobileCallouts = [leftTop, leftBottom, rightTop, rightBottom].filter(
    Boolean,
  ) as PdpFeatureInfoItemMock[];

  const calloutMotion = (corner: PdpFeatureCalloutCorner) =>
    pdpItem(pdpFeatureCalloutFromCenter(corner), reduceMotion);

  return (
    <article>
      <motion.div {...stageReveal} className="relative w-full">
        <motion.div
          {...bikeReveal}
          className="relative z-[1] block w-full origin-[50%_68%] will-change-transform"
        >
          <FeatureStagePicture preset={preset} className="block w-full" />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 z-[2] box-border hidden lg:grid lg:grid-cols-[1fr_minmax(260px,46%)_1fr] lg:items-start lg:gap-2 lg:p-[7.45%_0_0] xl:gap-4">
          <div className="flex flex-col gap-5 pr-2 xl:gap-6 xl:pr-4">
            <FeatureCalloutSlot
              item={leftTop}
              className="ml-auto"
              motionProps={calloutMotion("leftTop")}
            />
            <FeatureCalloutSlot
              item={leftBottom}
              className="ml-auto"
              motionProps={calloutMotion("leftBottom")}
            />
          </div>
          <div aria-hidden />
          <div className="flex flex-col gap-5 pl-2 xl:gap-6 xl:pl-4">
            <FeatureCalloutSlot
              item={rightTop}
              motionProps={calloutMotion("rightTop")}
            />
            <FeatureCalloutSlot
              item={rightBottom}
              motionProps={calloutMotion("rightBottom")}
            />
          </div>
        </div>
      </motion.div>

      <div className="mt-8 grid gap-8 lg:hidden">
        {mobileCallouts.map((callout, index) => {
          const corner =
            MOBILE_CALLOUT_CORNERS[index] ?? MOBILE_CALLOUT_CORNERS[0];
          return (
            <motion.div
              key={callout.id}
              {...calloutMotion(corner)}
              {...pdpReveal(reduceMotion)}
            >
              <VehiclePdpFeatureCallout
                iconKey={callout.iconKey}
                title={callout.title}
                description={callout.description}
              />
            </motion.div>
          );
        })}
      </div>
    </article>
  );
}

function FeatureHighlightsPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-0 mt-6 lg:-mt-[min(11rem,22vw)]">
      <span
        className="ebike-pdp-v2-features__background feature-background pointer-events-none absolute top-0 right-0 bottom-0 left-1/2 z-0 w-screen max-w-[100vw] -translate-x-1/2 bg-[#F9F9F9]"
        aria-hidden
      />
      <div className="relative z-[1] pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-16">
        {children}
      </div>
    </div>
  );
}

function FeatureCalloutSlot({
  item,
  className,
  motionProps,
}: {
  item?: PdpFeatureInfoItemMock;
  className?: string;
  motionProps: Record<string, unknown>;
}) {
  if (!item) return null;

  return (
    <motion.div
      {...motionProps}
      className={`pointer-events-auto max-w-[min(100%,17rem)] xl:max-w-[19rem] ${className ?? ""}`}
      data-ebike-pdp-callout={item.id}
    >
      <VehiclePdpFeatureCallout
        iconKey={item.iconKey}
        title={item.title}
        description={item.description}
      />
    </motion.div>
  );
}

function FeatureStagePicture({
  preset,
  className,
}: {
  preset: PdpFeaturesPreset;
  className?: string;
}) {
  const mobileSrc = pdpImageMobileSrc(
    preset.stageImageMobileSrc,
    preset.stageImageDesktopSrc,
  );
  const desktopSrc = pdpImageDesktopSrc(
    preset.stageImageDesktopSrc,
    preset.stageImageMobileSrc,
  );
  return (
    <picture className={`${className ?? ""} pointer-events-none`}>
      <source media="(min-width: 1024px)" srcSet={desktopSrc} />
      <Image
        src={mobileSrc}
        alt={preset.sectionLabel}
        width={1920}
        height={1080}
        className="relative z-[1] h-auto w-full object-contain"
        sizes="(max-width: 1024px) 100vw, min(1280px, 100vw)"
        priority={false}
      />
    </picture>
  );
}