"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  PDP_BATTERY_BADGE_LABEL,
  type PdpProductSummaryPreset,
} from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";
import { formatPdpListPriceMillions } from "@/features/vehicles/lib/vehicle-pdp-price";
import {
  resolveDefaultColorId,
  shortColorLabel,
  type VehicleColorVariant,
} from "@/features/vehicles/lib/vehicle-colors";
import { resolvePdpSummaryColorImage } from "@/features/vehicles/lib/vehicle-pdp-summary-images";

import {
  PDP_SECTION_BODY_MT_CLASS,
  PDP_SECTION_PADDING_CLASS,
  PDP_SECTION_SCROLL_MT_CLASS,
  VehiclePdpSectionTitle,
} from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";
import {
  pdpFadeUpItem,
  pdpItem,
  pdpReveal,
  pdpStaggerContainer,
} from "@/features/vehicles/lib/vehicle-pdp-motion";
import { PDP_LEAD_FOOTER_ID, scrollToPdpSection } from "@/features/vehicles/lib/vehicle-pdp-scroll";
import { resolvePdpIconSrc } from "@/features/vehicles/lib/vehicle-pdp-icons";

const PDP_BATTERY_BADGE_ICON_SRC =
  resolvePdpIconSrc("swap-icon-battery") ??
  "/assets/e-scooter/icons/swap-icon-battery.svg";

export type VehiclePdpProductSummaryProps = {
  productTitle: string;
  batteryLabel?: string;
  includedEnergyLabel?: string;
  priceMillions: number;
  priceRentBattery?: number | null;
  catalogOnlyPriceLabel?: boolean;
  colorVariants: VehicleColorVariant[];
  defaultColorId: string | null;
  summary: PdpProductSummaryPreset;
};

export function VehiclePdpProductSummary({
  productTitle,
  batteryLabel,
  includedEnergyLabel = "Kèm pin",
  priceMillions,
  priceRentBattery,
  catalogOnlyPriceLabel,
  colorVariants,
  defaultColorId,
  summary,
}: VehiclePdpProductSummaryProps) {
  const initialColorId = resolveDefaultColorId(colorVariants, defaultColorId);
  const [activeColorId, setActiveColorId] = useState(
    () => initialColorId ?? colorVariants[0]?.id ?? "",
  );

  const sortedVariants = useMemo(
    () => [...colorVariants].sort((a, b) => a.sort - b.sort),
    [colorVariants],
  );

  const activeVariant =
    sortedVariants.find((v) => v.id === activeColorId) ?? sortedVariants[0];

  const activeColorLabel = activeVariant?.label ?? "";
  const reduceMotion = useReducedMotion();
  const motionProps = pdpReveal(reduceMotion, pdpStaggerContainer);
  const itemProps = pdpItem(pdpFadeUpItem, reduceMotion);

  const showSectionHeader = Boolean(summary.sectionTitle?.trim());

  return (
    <section
      id="pdp-product-summary"
      className={`bg-white ${PDP_SECTION_SCROLL_MT_CLASS} ${PDP_SECTION_PADDING_CLASS}`}
      data-ebike-pdp-section="product-summary"
    >
      {showSectionHeader ? (
        <motion.div className="mx-auto max-w-7xl" {...motionProps}>
          {summary.sectionTitle?.trim() ? (
            <motion.div {...itemProps}>
              <VehiclePdpSectionTitle>
                {summary.sectionTitle.trim()}
              </VehiclePdpSectionTitle>
            </motion.div>
          ) : null}
        </motion.div>
      ) : null}
      <motion.div
        className={`mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-14 ${
          showSectionHeader ? PDP_SECTION_BODY_MT_CLASS : ""
        }`}
        {...motionProps}
      >
        <motion.div {...itemProps}>
          <ProductSummaryVisual
            productTitle={productTitle}
            activeColorLabel={activeColorLabel}
            activeVariant={activeVariant}
            sortedVariants={sortedVariants}
            activeColorId={activeColorId}
            images={summary.images}
            onSelectColor={setActiveColorId}
          />
        </motion.div>

        <div className="flex h-full flex-col lg:justify-center lg:py-2">
          <motion.h2
            {...itemProps}
            className="text-[2rem] font-normal leading-[1.15] tracking-[-0.02em] text-[#0b0b0b]"
          >
            VinFast {productTitle}
          </motion.h2>

          <motion.div {...itemProps}>
            <BatteryBadge kind={summary.batteryBadge} label={batteryLabel} />
          </motion.div>

          <motion.div {...itemProps} className="mt-6">
            <p className="text-base text-[#666666]">{catalogOnlyPriceLabel ? "Giá tham khảo" : `Giá ${includedEnergyLabel.toLowerCase()}`}</p>
            <p className="mt-1 text-[2.5rem] font-normal leading-tight tracking-[-0.02em] text-[#0b0b0b]">
              {formatPdpListPriceMillions(priceMillions)}
            </p>
            {priceRentBattery != null && (
              <p className="mt-2 text-base text-[#666666]">
                Phương án thuê pin: {formatPdpListPriceMillions(priceRentBattery)} (chưa gồm phí thuê pin định kỳ).
              </p>
            )}
            <p className="mt-2 text-sm text-[#666666]">Giá xe chưa gồm phí đăng ký; liên hệ đại lý để xác nhận phiên bản, màu xe và tồn kho.</p>
          </motion.div>

          <motion.dl
            {...itemProps}
            className="mt-6 divide-y divide-[#eeeeee] border-y border-[#eeeeee]"
          >
            {summary.keyFeatures.map((row, index) => (
              <div
                key={`${index}-${row.title}`}
                className="flex items-start justify-between gap-4 py-[18px]"
              >
                <dt className="min-w-0 max-w-[58%] text-base leading-snug text-[#666666]">
                  {row.title}
                </dt>
                <dd className="shrink-0 pt-0.5 text-right leading-snug text-[#0b0b0b]">
                  <span className="text-xl font-light">{row.value}</span>
                  <span className="text-lg font-light"> {row.unit}</span>
                </dd>
              </div>
            ))}
          </motion.dl>

          <motion.div {...itemProps}>
            <Button
              asChild
              className="mt-8 h-12 w-full max-w-sm rounded-md text-base font-semibold"
            >
              <a
                href={`#${PDP_LEAD_FOOTER_ID}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToPdpSection(PDP_LEAD_FOOTER_ID);
                }}
              >
                Liên hệ tư vấn
              </a>
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function BatteryBadge({
  kind, label,
}: {
  kind: keyof typeof PDP_BATTERY_BADGE_LABEL;
  label?: string;
}) {
  return (
    <div
      className="mt-3 inline-flex w-fit items-center gap-2 rounded border border-[#e0e0e0] bg-[#f5f5f5] px-3 py-1.5"
      data-ebike-pdp-badge="product-type"
    >
      <img
        src={PDP_BATTERY_BADGE_ICON_SRC}
        alt=""
        width={20}
        height={20}
        className="size-5 shrink-0"
        loading="lazy"
        decoding="async"
        aria-hidden
      />
      <p className="text-sm leading-none text-[#0b0b0b]">
        {label ?? PDP_BATTERY_BADGE_LABEL[kind]}
      </p>
    </div>
  );
}

function ProductSummaryVisual({
  productTitle,
  activeColorLabel,
  activeVariant,
  sortedVariants,
  activeColorId,
  images,
  onSelectColor,
}: {
  productTitle: string;
  activeColorLabel: string;
  activeVariant?: VehicleColorVariant;
  sortedVariants: VehicleColorVariant[];
  activeColorId: string;
  images: PdpProductSummaryPreset["images"];
  onSelectColor: (id: string) => void;
}) {
  const imageSrc = activeVariant
    ? resolvePdpSummaryColorImage(
        images,
        activeVariant.id,
        activeVariant.imageSrc,
      )
    : null;
  const { width: frameW, height: frameH } = images.frame;

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 items-center justify-center bg-white px-2 py-6 sm:px-4 lg:py-4">
        <div
          className="relative w-full max-w-[min(100%,36rem)] shrink-0"
          style={{ aspectRatio: `${frameW} / ${frameH}` }}
        >
          {imageSrc ? (
            <Image
              key={imageSrc}
              src={imageSrc}
              alt={`VinFast ${productTitle}${activeColorLabel ? ` — ${shortColorLabel(activeColorLabel)}` : ""}`}
              fill
              className="object-contain object-center"
              sizes="(max-width: 1024px) 100vw, 36rem"
              priority
            />
          ) : null}
        </div>
      </div>

      {sortedVariants.length > 0 ? (
        <ColorPicker
          variants={sortedVariants}
          activeColorId={activeColorId}
          onSelect={onSelectColor}
        />
      ) : null}
    </div>
  );
}

function ColorPicker({
  variants,
  activeColorId,
  onSelect,
}: {
  variants: VehicleColorVariant[];
  activeColorId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="mt-4 flex flex-wrap items-center justify-center gap-2.5 pb-1 sm:gap-3"
      role="listbox"
      aria-label="Chọn màu xe"
    >
      {variants.map((variant) => {
        const isActive = variant.id === activeColorId;
        const displayLabel = shortColorLabel(variant.label);
        return (
          <button
            key={variant.id}
            type="button"
            role="option"
            aria-selected={isActive}
            aria-label={displayLabel}
            onClick={() => onSelect(variant.id)}
            className={`inline-flex max-w-full items-center rounded-full border-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              isActive
                ? "gap-2 bg-[#ececec] px-2 py-1.5"
                : "p-1 hover:opacity-85"
            }`}
          >
            <span
              className="block size-8 shrink-0 rounded-full border border-black/10 shadow-inner sm:size-9"
              style={{ backgroundColor: variant.colorCode ?? "#ccc" }}
            />
            {isActive ? (
              <span className="pr-1 text-sm whitespace-nowrap text-[#0b0b0b]">
                {displayLabel}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}