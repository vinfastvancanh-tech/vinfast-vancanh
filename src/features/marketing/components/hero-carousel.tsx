"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  heroSlideShowsCopy,
  normalizeHeroImageAlt,
  type HeroPreviewWidth,
  heroPreviewTier,
  type HeroSlide,
} from "@/features/marketing/lib/landing-site-settings";
import { SITE_HOME_H1_FALLBACK } from "@/features/marketing/lib/seo-site";

/** 16:9 — cùng FULL_HERO_BANNER_SPEC (class tĩnh cho Tailwind) */
const FULL_HERO_FRAME_CLASS = "relative w-full aspect-video";

const AUTO_MS = 10_000;
const SWIPE_MIN_PX = 40;
const FADE_MS = 800;

const HERO_IMAGE_LAYER_CLASS =
  "absolute inset-0 transition-opacity ease-in-out motion-reduce:transition-none";

function useHeroSwipe(
  enabled: boolean,
  onSwipeLeft: () => void,
  onSwipeRight: () => void,
) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let active = false;
    let pointerId: number | null = null;

    function finish(dx: number, dy: number) {
      active = false;
      pointerId = null;
      if (Math.abs(dx) < SWIPE_MIN_PX) return;
      if (Math.abs(dx) <= Math.abs(dy)) return;
      if (dx < 0) onSwipeLeft();
      else onSwipeRight();
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      active = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!active) return;
      const dx = e.changedTouches[0]?.clientX ?? startX;
      const dy = e.changedTouches[0]?.clientY ?? startY;
      finish(dx - startX, dy - startY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if ((e.target as HTMLElement).closest("a, button")) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      active = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !active || pointerId !== e.pointerId) {
        return;
      }
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      finish(e.clientX - startX, e.clientY - startY);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
    };
  }, [enabled, onSwipeLeft, onSwipeRight]);

  return ref;
}

type HeroCarouselProps = {
  slides: HeroSlide[];
  /** Admin preview: bố cục theo khung rộng, không theo viewport */
  previewWidth?: HeroPreviewWidth;
};

function HeroSlideCopy({
  slide,
  tier,
}: {
  slide: HeroSlide;
  tier: "narrow" | "medium" | "wide" | "live";
}) {
  if (!heroSlideShowsCopy(slide)) return null;
  const titleLines = slide.title.split("\n").filter((l, i, arr) => {
    if (l.trim()) return true;
    return i < arr.length - 1;
  });
  const titleClass =
    tier === "narrow"
      ? "mt-3 text-3xl"
      : tier === "medium"
        ? "mt-4 text-4xl"
        : "mt-4 text-4xl sm:text-5xl lg:text-6xl";

  return (
    <div className="pointer-events-none [&_a]:pointer-events-auto">
      {slide.eyebrow.trim() ? (
        <p className="text-xs font-extrabold tracking-[0.2em] text-[#62a5ff] uppercase">
          {slide.eyebrow}
        </p>
      ) : null}
      {slide.title.trim() ? (
        <h1 className={cn("leading-tight font-bold text-white", titleClass)}>
          {titleLines.map((line, i) => (
            <span key={i}>
              {line}
              {i < titleLines.length - 1 ? <br /> : null}
            </span>
          ))}
        </h1>
      ) : null}
      {slide.ctaLabel.trim() ? (
        <Button asChild size="lg" className="pointer-events-auto mt-6 w-fit sm:mt-8">
          <Link href={slide.ctaHref.trim() || "#xe"}>{slide.ctaLabel}</Link>
        </Button>
      ) : null}
    </div>
  );
}

function HeroHomeH1Fallback({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <h1 className="sr-only">{SITE_HOME_H1_FALLBACK}</h1>;
}

function HeroSlideImages({
  items,
  safeIndex,
  sizes,
  fit,
}: {
  items: HeroSlide[];
  safeIndex: number;
  sizes: string;
  fit: "cover" | "contain";
}) {
  const objectClass =
    fit === "contain"
      ? "object-contain object-center"
      : "object-cover object-center";
  return (
    <>
      {items.map((s, i) => {
        const active = i === safeIndex;
        return (
          <div
            key={`${s.imageSrc}-${i}`}
            className={cn(
              HERO_IMAGE_LAYER_CLASS,
              active ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            style={{ transitionDuration: `${FADE_MS}ms` }}
            aria-hidden={!active}
          >
            <Image
              src={s.imageSrc}
              alt={normalizeHeroImageAlt(s.imageAlt)}
              fill
              className={objectClass}
              priority={i === 0}
              fetchPriority={i === 0 ? "high" : undefined}
              sizes={sizes}
              draggable={false}
            />
          </div>
        );
      })}
    </>
  );
}

function HeroDots({
  count,
  safeIndex,
  go,
  className,
}: {
  count: number;
  safeIndex: number;
  go: (next: number) => void;
  className?: string;
}) {
  if (count <= 1) return null;
  return (
    <div
      className={cn(
        "absolute bottom-0 left-1/2 z-20 flex max-w-full -translate-x-1/2 overflow-x-auto",
        className,
      )}
      role="tablist"
      aria-label="Chọn ảnh banner"
    >
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === safeIndex}
          aria-label={`Ảnh ${i + 1}`}
          className="group grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          onClick={() => go(i)}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2.5 rounded-full border border-white/50 transition",
              i === safeIndex
                ? "scale-110 bg-white"
                : "bg-white/25 group-hover:bg-white/50",
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function HeroCarousel({ slides, previewWidth }: HeroCarouselProps) {
  const items = slides.filter((s) => s.imageSrc?.trim());
  const [index, setIndex] = useState(0);
  const autoTimerRef = useRef<number | null>(null);

  const count = items.length;
  const safeIndex = count > 0 ? index % count : 0;
  const slide = items[safeIndex];
  const showsCopy = slide ? heroSlideShowsCopy(slide) : false;

  const tier = previewWidth
    ? heroPreviewTier(previewWidth)
    : ("live" as const);
  const imageSizes = previewWidth ? `${previewWidth}px` : "100vw";

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const scheduleAuto = useCallback(() => {
    clearAutoTimer();
    if (count <= 1) return;
    const tick = () => {
      setIndex((i) => (i + 1) % count);
      autoTimerRef.current = window.setTimeout(tick, AUTO_MS);
    };
    autoTimerRef.current = window.setTimeout(tick, AUTO_MS);
  }, [clearAutoTimer, count]);

  const go = useCallback(
    (next: number) => {
      if (count <= 0) return;
      setIndex(((next % count) + count) % count);
      scheduleAuto();
    },
    [count, scheduleAuto],
  );

  const swipeNext = useCallback(() => {
    setIndex((i) => (i + 1) % count);
    scheduleAuto();
  }, [count, scheduleAuto]);

  const swipePrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count);
    scheduleAuto();
  }, [count, scheduleAuto]);

  const swipeRef = useHeroSwipe(count > 1, swipeNext, swipePrev);

  useEffect(() => {
    scheduleAuto();
    return clearAutoTimer;
  }, [scheduleAuto, clearAutoTimer]);

  const swipeClass =
    count > 1 ? "[touch-action:pan-y_pinch-zoom] cursor-grab active:cursor-grabbing" : "";

  if (!slide) return null;

  const useFallbackH1 = !(showsCopy && slide.title.trim());
  const copyOverlayClass =
    slide.layout === "split"
      ? cn(
          "flex h-full max-w-full flex-col justify-center px-5 py-8 sm:px-8",
          tier === "wide" && "lg:max-w-[46%] lg:px-[7vw]",
          tier === "live" && "lg:max-w-[46%] lg:px-[7vw]",
          "bg-gradient-to-t from-[#101e37]/85 via-[#101e37]/35 to-transparent sm:bg-gradient-to-r sm:from-[#101e37]/88 sm:via-[#101e37]/45 sm:to-transparent",
        )
      : cn(
          "flex h-full w-full flex-col justify-center px-5 py-8 sm:px-8",
          tier === "wide" && "px-[7vw]",
        );

  return (
    <section
      ref={swipeRef}
      aria-label="Banner trang chủ"
      className={cn(
        FULL_HERO_FRAME_CLASS,
        "overflow-hidden bg-[#101e37] text-white select-none",
        swipeClass,
      )}
    >
      <HeroHomeH1Fallback visible={useFallbackH1} />
      <HeroSlideImages
        items={items}
        safeIndex={safeIndex}
        sizes={imageSizes}
        fit="cover"
      />
      {showsCopy ? (
        <div className="absolute inset-0 z-10 flex items-stretch">
          <div
            key={safeIndex}
            className={cn(
              copyOverlayClass,
              "animate-in fade-in duration-500 ease-out motion-reduce:animate-none",
            )}
          >
            <HeroSlideCopy slide={slide} tier={tier} />
          </div>
        </div>
      ) : null}
      <HeroDots count={count} safeIndex={safeIndex} go={go} />
    </section>
  );
}