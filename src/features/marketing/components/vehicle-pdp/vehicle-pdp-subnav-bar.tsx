"use client";

import { useCallback, useEffect, useState } from "react";
import { SiteBrand } from "@/features/marketing/components/site-brand";
import { Button } from "@/components/ui/button";
import {
  PDP_LEAD_FOOTER_ID,
  PDP_SUBNAV_LINKS,
  scrollToPdpSection,
} from "@/features/vehicles/lib/vehicle-pdp-scroll";

type VehiclePdpSubnavBarProps = {
  modelName: string;
};

export function VehiclePdpSubnavBar({ modelName }: VehiclePdpSubnavBarProps) {
  const [activeId, setActiveId] = useState<string>(PDP_SUBNAV_LINKS[0].id);

  useEffect(() => {
    const sectionIds = PDP_SUBNAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.5],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onAnchorClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      scrollToPdpSection(id);
    },
    [],
  );

  const onLeadClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      scrollToPdpSection(PDP_LEAD_FOOTER_ID);
    },
    [],
  );

  return (
    <nav
      className="ebike-pdp-v2-subnav mx-auto flex min-h-[4.5rem] max-w-7xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4"
      aria-label="Điều hướng trang sản phẩm"
    >
      <SiteBrand className="shrink-0" />

      <span className="hidden max-w-[6.5rem] shrink-0 truncate text-sm font-semibold text-[#0b0b0b] sm:inline md:max-w-[9rem] lg:max-w-[12rem] lg:text-base">
        {modelName}
      </span>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-4 overflow-x-auto overscroll-x-contain text-sm font-medium [-ms-overflow-style:none] [scrollbar-width:none] md:gap-6 md:text-[15px] [&::-webkit-scrollbar]:hidden">
        {PDP_SUBNAV_LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            onClick={(e) => onAnchorClick(e, link.id)}
            className={`shrink-0 whitespace-nowrap transition-colors ${
              activeId === link.id
                ? "text-[#1464f4]"
                : "text-[#9a9a9a] hover:text-[#0b0b0b]"
            }`}
            aria-current={activeId === link.id ? "true" : undefined}
          >
            {link.label}
          </a>
        ))}
      </div>

      <Button asChild className="hidden shrink-0 sm:inline-flex">
        <a href={`#${PDP_LEAD_FOOTER_ID}`} onClick={onLeadClick}>
          Đăng ký tư vấn
        </a>
      </Button>
      <Button asChild size="sm" className="h-9 shrink-0 px-3 sm:hidden">
        <a href={`#${PDP_LEAD_FOOTER_ID}`} onClick={onLeadClick}>
          Tư vấn
        </a>
      </Button>
    </nav>
  );
}