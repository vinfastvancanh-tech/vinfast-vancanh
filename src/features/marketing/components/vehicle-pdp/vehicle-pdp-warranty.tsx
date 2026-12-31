"use client";

import { motion, useReducedMotion } from "framer-motion";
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
  pdpScaleFadeItem,
} from "@/features/vehicles/lib/vehicle-pdp-motion";
import {
  PDP_WARRANTY_BACKGROUND_SRC,
  PDP_WARRANTY_CONTENT,
  PDP_WARRANTY_ICON_BATTERY_SRC,
  PDP_WARRANTY_ICON_EBIKE_SRC,
  type PdpWarrantyCardContent,
  type PdpWarrantyContent,
} from "@/features/vehicles/lib/vehicle-pdp-warranty-content";

type VehiclePdpWarrantyProps = {
  content?: PdpWarrantyContent;
};

export function VehiclePdpWarranty({
  content = PDP_WARRANTY_CONTENT,
}: VehiclePdpWarrantyProps) {
  const reduceMotion = useReducedMotion();
  const inView = pdpReveal(reduceMotion);

  return (
    <section
      id="pdp-warranty"
      className={PDP_SECTION_SCROLL_MT_CLASS}
      data-ebike-pdp-section="warranty"
    >
      <div
        className="relative w-full overflow-hidden"
        style={{
          backgroundImage: `url("${PDP_WARRANTY_BACKGROUND_SRC}")`,
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "contain",
        }}
      >
        <div className={`relative w-full ${PDP_SECTION_PADDING_CLASS}`}>
          <div className="mx-auto w-full max-w-7xl">
            <motion.div {...inView} {...pdpItem(pdpFadeUpItem, reduceMotion)}>
              <VehiclePdpSectionTitle>{content.sectionTitle}</VehiclePdpSectionTitle>
            </motion.div>

            <motion.div
              {...inView}
              {...pdpItem(pdpScaleFadeItem, reduceMotion)}
              className={`grid w-full gap-5 md:grid-cols-2 md:gap-6 lg:gap-8 ${PDP_SECTION_BODY_MT_CLASS}`}
            >
              <WarrantyCard
                variant="vehicle"
                card={content.vehicle}
                iconSrc={PDP_WARRANTY_ICON_EBIKE_SRC}
              />
              <WarrantyCard
                variant="battery"
                card={content.battery}
                iconSrc={PDP_WARRANTY_ICON_BATTERY_SRC}
              />
            </motion.div>
            <p className="mt-4 text-sm text-muted-foreground">
              Áp dụng theo điều kiện và thời điểm mua xe trong sổ bảo hành của VinFast.{" "}
              <a href="https://vinfastauto.com/vn_vi/chinh-sach-bao-hanh-xe-may-dien" className="underline" target="_blank" rel="noopener noreferrer">Xem chính sách chính hãng</a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WarrantyCard({
  variant,
  card,
  iconSrc,
}: {
  variant: "vehicle" | "battery";
  card: PdpWarrantyCardContent;
  iconSrc: string;
}) {
  return (
    <article className="flex min-h-[7.5rem] w-full items-center gap-5 rounded-2xl bg-gradient-to-r from-[#cce0ff] to-[#dcecff] px-5 py-6 shadow-sm ring-1 ring-[#b8d4fb] sm:min-h-[8.5rem] sm:gap-6 sm:px-8 sm:py-8 lg:min-h-[9rem] lg:px-10 lg:py-9">
      {variant === "vehicle" ? (
        <img
          src={iconSrc}
          alt=""
          width={96}
          height={96}
          className="size-20 shrink-0 sm:size-24"
          loading="lazy"
          decoding="async"
          aria-hidden
        />
      ) : (
        <div
          className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#1464f4] sm:size-24"
          aria-hidden
        >
          <img
            src={iconSrc}
            alt=""
            width={36}
            height={36}
            className="size-9 brightness-0 invert sm:size-10"
            loading="lazy"
            decoding="async"
          />
        </div>
      )}

      <div className="min-w-0">
        <p className="text-base text-[#666666] sm:text-lg">{card.label}</p>
        <p className="mt-2 text-xl font-medium leading-snug text-[#1464f4] sm:text-2xl lg:text-[1.75rem]">
          {card.value}
        </p>
      </div>
    </article>
  );
}