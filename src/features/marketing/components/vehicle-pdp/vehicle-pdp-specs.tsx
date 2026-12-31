"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import {
  PDP_SECTION_BODY_MT_CLASS,
  PDP_SECTION_PADDING_CLASS,
  PDP_SECTION_SCROLL_MT_CLASS,
  PDP_SECTION_SUBTITLE_CLASS,
  PDP_SECTION_TITLE_CLASS,
} from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";
import {
  sortPdpSpecGroups,
  type PdpSpecGroupMock,
  type PdpSpecsPreset,
} from "@/features/vehicles/lib/vehicle-pdp-specs-presets";
import {
  pdpFadeUpItem,
  pdpItem,
  pdpReveal,
  pdpStaggerContainer,
} from "@/features/vehicles/lib/vehicle-pdp-motion";

type VehiclePdpSpecsProps = {
  preset: PdpSpecsPreset;
};

export function VehiclePdpSpecs({ preset }: VehiclePdpSpecsProps) {
  const groups = useMemo(() => sortPdpSpecGroups(preset), [preset]);
  const [activeGroupId, setActiveGroupId] = useState(
    () => groups[0]?.id ?? "",
  );
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(
    () => groups[0]?.id ?? null,
  );

  const activeGroup =
    groups.find((g) => g.id === activeGroupId) ?? groups[0] ?? null;

  if (groups.length === 0) return null;

  const reduceMotion = useReducedMotion();
  const reveal = pdpReveal(reduceMotion, pdpStaggerContainer);
  const fadeItem = pdpItem(pdpFadeUpItem, reduceMotion);

  return (
    <section
      id="pdp-specs"
      className={`bg-black text-white ${PDP_SECTION_SCROLL_MT_CLASS} ${PDP_SECTION_PADDING_CLASS}`}
      data-ebike-pdp-section="specs"
    >
      <motion.div className="mx-auto max-w-7xl" {...reveal}>
        <motion.h2
          {...fadeItem}
          className={`text-center ${PDP_SECTION_TITLE_CLASS.replace(
            "text-[#0b0b0b]",
            "text-white",
          )}`}
        >
          {preset.sectionTitle}
        </motion.h2>
        <motion.p
          {...fadeItem}
          className={`text-center ${PDP_SECTION_SUBTITLE_CLASS}`}
        >
          {preset.subtitle}
        </motion.p>

        <motion.div
          {...fadeItem}
          className={`grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 xl:gap-14 ${PDP_SECTION_BODY_MT_CLASS}`}
        >
          <nav
            className="flex flex-col lg:block"
            aria-label="Nhóm thông số kỹ thuật"
          >
            {groups.map((group) => (
              <SpecGroupNavItem
                key={group.id}
                group={group}
                isActive={group.id === activeGroupId}
                isMobileOpen={mobileOpenId === group.id}
                onSelectDesktop={() => setActiveGroupId(group.id)}
                onToggleMobile={() =>
                  setMobileOpenId((id) => (id === group.id ? null : group.id))
                }
              />
            ))}
          </nav>

          <div
            className="hidden min-h-[280px] rounded-2xl bg-[#141414] px-6 py-8 lg:block lg:px-8 lg:py-10"
            data-ebike-pdp-spec-detail
            aria-live="polite"
          >
            {activeGroup ? <SpecRowsList rows={activeGroup.rows} /> : null}
          </div>
        </motion.div>

        {preset.notes.length > 0 ? (
          <motion.div
            {...fadeItem}
            className="mt-10 border-t border-white/10 pt-8 lg:mt-12"
          >
            <p className="text-[14px] font-medium text-[#9a9a9a]">Lưu ý:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[12px] leading-relaxed text-[#6f6f6f] sm:text-[13px]">
              {preset.notes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}

function SpecGroupNavItem({
  group,
  isActive,
  isMobileOpen,
  onSelectDesktop,
  onToggleMobile,
}: {
  group: PdpSpecGroupMock;
  isActive: boolean;
  isMobileOpen: boolean;
  onSelectDesktop: () => void;
  onToggleMobile: () => void;
}) {
  return (
    <section
      className="border-b border-white/10 last:border-b-0"
      data-ebike-pdp-spec-group={group.id}
    >
      <button
        type="button"
        className={`flex w-full items-center justify-between gap-3 py-5 text-left transition-colors lg:py-6 ${
          isActive
            ? "text-white"
            : "text-[#5a5a5a] hover:text-[#9a9a9a] lg:hover:text-white/80"
        }`}
        aria-expanded={isMobileOpen}
        onClick={() => {
          onSelectDesktop();
          if (window.matchMedia("(max-width: 1023px)").matches) {
            onToggleMobile();
          }
        }}
      >
        <span className="text-lg font-normal sm:text-xl">{group.title}</span>
        <ChevronRight
          className={`size-5 shrink-0 transition-transform lg:size-4 ${
            isMobileOpen ? "rotate-90 lg:rotate-0" : ""
          } ${isActive ? "text-white" : "text-[#5a5a5a]"}`}
          aria-hidden
        />
      </button>

      <div
        className={`overflow-hidden lg:hidden ${
          isMobileOpen ? "max-h-[4000px] pb-6" : "max-h-0"
        }`}
      >
        <div className="rounded-2xl bg-[#141414] px-5 py-6">
          <SpecRowsList rows={group.rows} />
        </div>
      </div>
    </section>
  );
}

function SpecRowsList({
  rows,
}: {
  rows: PdpSpecGroupMock["rows"];
}) {
  return (
    <dl className="space-y-6 sm:space-y-7">
      {rows.map((row) => {
        const label = row.label.trim();
        const value = row.value.trim();
        if (label && value) {
          return (
            <div key={row.id} className="space-y-1.5">
              <dt className="text-[14px] text-[#9a9a9a] sm:text-[15px]">
                {label}
              </dt>
              <dd className="text-[16px] font-normal leading-snug text-white sm:text-[17px]">
                {value}
              </dd>
            </div>
          );
        }
        const singleLine = value || label;
        return (
          <div key={row.id}>
            <dd className="text-[16px] font-normal leading-snug text-white sm:text-[17px]">
              {singleLine}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}