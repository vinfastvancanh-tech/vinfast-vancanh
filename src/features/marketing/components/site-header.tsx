"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { VehiclePdpSubnavBar } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-subnav-bar";
import { Button } from "@/components/ui/button";
import {
  isPdpPathname,
  PDP_LEAD_FOOTER_ID,
  scrollToPdpSection,
} from "@/features/vehicles/lib/vehicle-pdp-scroll";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SiteBrand } from "@/features/marketing/components/site-brand";
import { cn } from "cn";

/** Cùng shell nav chính / subnav PDP — tránh nhảy chiều cao header khi đổi. */
const MARKETING_HEADER_NAV_SHELL =
  "mx-auto flex min-h-[4.5rem] max-w-7xl items-center px-4 py-3 sm:px-6 sm:py-4";

const sections = [
  { id: "xe", label: "Xe máy điện" },
  { id: "uudai", label: "Ưu đãi" },
  { id: "dichvu", label: "Dịch vụ" },
  { id: "tintuc", label: "Tin tức" },
  { id: "lienhe", label: "Liên hệ" },
] as const;

function headerOffsetPx() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--site-header-offset",
  );
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 88;
}

/** Cuộn ít hơn vài px để tiêu đề section sát dưới navbar (trừ khoảng trắng thừa). */
const SCROLL_ANCHOR_NUDGE_UP = 14;

/** Khớp `data-[state=closed]:duration-300` của Sheet — cuộn sau khi bỏ scroll-lock. */
const SHEET_CLOSE_MS = 320;

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top =
    el.getBoundingClientRect().top +
    window.scrollY -
    headerOffsetPx() +
    SCROLL_ANCHOR_NUDGE_UP;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  window.history.pushState(null, "", `#${id}`);
}

export function SiteHeader({ showPromo = false }: { showPromo?: boolean }) {
  const visibleSections = showPromo ? sections : sections.filter((item) => item.id !== "uudai");
  const [open, setOpen] = useState(false);
  const [pdpModelName, setPdpModelName] = useState<string | null>(null);
  const [pdpSubnavActive, setPdpSubnavActive] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isPdp = isPdpPathname(pathname);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;

    const sync = () => {
      document.documentElement.style.setProperty(
        "--site-header-offset",
        `${header.getBoundingClientRect().height}px`,
      );
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(header);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    if (!isPdp) return;
    const readModel = () => {
      setPdpModelName(
        document.documentElement.dataset.pdpModel?.trim() || null,
      );
    };
    readModel();
    const observer = new MutationObserver(readModel);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-pdp-model"],
    });
    return () => observer.disconnect();
  }, [isPdp]);

  useEffect(() => {
    if (!isPdp || !pdpModelName) return;

    const sync = () => {
      const hero = document.querySelector<HTMLElement>(
        '[data-ebike-pdp-section="hero"]',
      );
      if (!hero) {
        setPdpSubnavActive(window.scrollY > 200);
        return;
      }
      /** Hiện subnav ~150px sau khi qua giữa hero (trong khoảng 100–200px user yêu cầu). */
      const pastMidPx = 150;
      const heroMidY = hero.offsetTop + hero.offsetHeight / 2;
      const triggerScrollY = heroMidY + pastMidPx - headerOffsetPx();
      const y = window.scrollY;
      const on = Math.max(0, triggerScrollY);
      /** Trễ nhỏ để không bật/tắt subnav giật ở ngưỡng cuộn. */
      const hysteresis = 32;
      setPdpSubnavActive((prev) => {
        if (prev) return y >= on - hysteresis;
        return y >= on;
      });
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [isPdp, pdpModelName]);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    if (pathname === "/") {
      const id = window.setTimeout(() => scrollToSection(hash), 50);
      return () => window.clearTimeout(id);
    }
    if (isPdp) {
      const id = window.setTimeout(() => scrollToPdpSection(hash), 100);
      return () => window.clearTimeout(id);
    }
  }, [pathname, isPdp]);

  const runHomeSectionScroll = useCallback((id: string, afterSheetClose: boolean) => {
    const run = () => scrollToSection(id);
    if (afterSheetClose) {
      window.setTimeout(run, SHEET_CLOSE_MS);
    } else {
      run();
    }
  }, []);

  const goToHomeSection = useCallback(
    (id: string, fromSheet: boolean) => {
      setOpen(false);
      if (pathname === "/") {
        runHomeSectionScroll(id, fromSheet);
        return;
      }
      // Trang khác: client nav + hash — Link trong Sheet thường không điều hướng được.
      router.push(`/#${id}`);
    },
    [pathname, router, runHomeSectionScroll, setOpen],
  );

  const onSectionClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      goToHomeSection(id, open);
    },
    [goToHomeSection, open],
  );

  const showPdpSubnav = isPdp && pdpModelName && pdpSubnavActive;
  const pdpHeaderSwap = isPdp && Boolean(pdpModelName);

  const onPdpLeadClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.preventDefault();
      const sheetWasOpen = open;
      setOpen(false);
      const run = () => scrollToPdpSection(PDP_LEAD_FOOTER_ID);
      if (sheetWasOpen) {
        window.setTimeout(run, SHEET_CLOSE_MS);
      } else {
        run();
      }
    },
    [open, setOpen],
  );

  const mainNav = (
    <nav
      className={cn(
        MARKETING_HEADER_NAV_SHELL,
        "justify-between gap-5",
      )}
      aria-hidden={pdpHeaderSwap && showPdpSubnav ? true : undefined}
    >
      <SiteBrand priority />

      <div className="hidden items-center gap-6 text-sm font-semibold md:flex">
        {visibleSections.map((l) => (
          <Link
            key={l.id}
            href={`/#${l.id}`}
            onClick={(e) => onSectionClick(e, l.id)}
            className="text-foreground/90 hover:text-primary"
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button asChild className="hidden sm:inline-flex">
          {isPdp ? (
            <a href={`#${PDP_LEAD_FOOTER_ID}`} onClick={onPdpLeadClick}>
              Đăng ký tư vấn
            </a>
          ) : (
            <Link href="/#tuvan" onClick={(e) => onSectionClick(e, "tuvan")}>
              Đăng ký lái thử
            </Link>
          )}
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="size-5" />
              <span className="sr-only">Mở menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[min(100%,20rem)] gap-0 border-0 border-l-0 p-0 shadow-xl sm:max-w-xs"
          >
            <SheetHeader className="space-y-0 border-b border-[#e8edf3] p-0">
              <div className="flex items-center px-5 py-4 pr-12">
                <SiteBrand
                  className="origin-left scale-90"
                  onNavigate={() => setOpen(false)}
                />
                <SheetTitle className="sr-only">Menu điều hướng</SheetTitle>
              </div>
            </SheetHeader>
            <nav className="flex flex-col px-4 py-3 text-base font-semibold">
              {visibleSections.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  data-consultation={l.id === "lienhe" || undefined}
                  onClick={() => goToHomeSection(l.id, true)}
                  className="rounded-md px-3 py-3.5 text-left text-foreground/90 transition-colors hover:bg-[#f0f4f9] hover:text-primary"
                >
                  {l.label}
                </button>
              ))}
              {isPdp ? (
                <Button
                  type="button"
                  className="mx-1 mt-4 mb-2 w-[calc(100%-0.5rem)]"
                  data-consultation
                  onClick={onPdpLeadClick}
                >
                  Đăng ký tư vấn
                </Button>
              ) : (
                <Button
                  type="button"
                  className="mx-1 mt-4 mb-2 w-[calc(100%-0.5rem)]"
                  data-consultation
                  onClick={() => goToHomeSection("tuvan", true)}
                >
                  Đăng ký lái thử
                </Button>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );

  return (
    <header
      data-site-header
      data-pdp-page={pdpHeaderSwap ? "true" : undefined}
      data-pdp-subnav={showPdpSubnav ? "true" : undefined}
      className="sticky top-0 z-[100] border-b border-[#e8edf3] bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)]"
    >
      {pdpHeaderSwap ? (
        <div className="grid grid-cols-1 grid-rows-1 [&>*]:col-start-1 [&>*]:row-start-1">
          <div
            className={cn(
              "transition-opacity duration-200",
              showPdpSubnav &&
                "pointer-events-none opacity-0",
            )}
          >
            {mainNav}
          </div>
          <div
            className={cn(
              "transition-opacity duration-200",
              !showPdpSubnav &&
                "pointer-events-none opacity-0",
            )}
            aria-hidden={!showPdpSubnav ? true : undefined}
          >
            <VehiclePdpSubnavBar modelName={pdpModelName!} />
          </div>
        </div>
      ) : (
        mainNav
      )}
    </header>
  );
}