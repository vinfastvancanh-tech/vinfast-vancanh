"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { VehiclePdpHighlightCard } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-highlight-card";
import {
  PDP_SECTION_BODY_MT_CLASS,
  PDP_SECTION_PADDING_CLASS,
  PDP_SECTION_SCROLL_MT_CLASS,
  VehiclePdpSectionTitle,
} from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";
import {
  sortPdpHighlightSlides,
  type PdpHighlightSlideMock,
  type PdpHighlightsPreset,
} from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";
import {
  pdpFadeUpItem,
  pdpItem,
  pdpReveal,
  pdpSlideFromRightItem,
  pdpStaggerContainer,
} from "@/features/vehicles/lib/vehicle-pdp-motion";

const GAP_PX = 20;
const DRAG_SNAP_RATIO = 0.18;

type VehiclePdpHighlightsProps = {
  preset: PdpHighlightsPreset;
};

export function VehiclePdpHighlights({ preset }: VehiclePdpHighlightsProps) {
  const slides = useMemo(() => sortPdpHighlightSlides(preset), [preset]);
  const slideCount = slides.length;
  const loopSlides = useMemo(() => {
    if (slideCount === 0) return [];
    return [...slides, ...slides, ...slides];
  }, [slideCount, slides]);

  const [perView, setPerView] = useState(1);
  const [trackIndex, setTrackIndex] = useState(slideCount);
  const [stridePx, setStridePx] = useState(0);
  const [noTransition, setNoTransition] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const dragActiveRef = useRef(false);

  const canDrag = slideCount > 1;
  const reduceMotion = useReducedMotion();
  const reveal = pdpReveal(reduceMotion, pdpStaggerContainer);
  const fadeItem = pdpItem(pdpFadeUpItem, reduceMotion);
  const slideItem = pdpItem(pdpSlideFromRightItem, reduceMotion);

  useEffect(() => {
    setTrackIndex(slideCount);
  }, [slideCount]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setPerView(mq.matches ? 4 : 1);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const measureStride = useCallback(() => {
    const track = trackRef.current;
    const slide = track?.querySelector<HTMLElement>(
      "[data-ebike-pdp-highlight-slide]",
    );
    if (!slide) return;
    setStridePx(slide.offsetWidth + GAP_PX);
  }, []);

  useEffect(() => {
    measureStride();
    const clip = clipRef.current;
    if (!clip) return;
    const ro = new ResizeObserver(() => measureStride());
    ro.observe(clip);
    return () => ro.disconnect();
  }, [measureStride, perView, slideCount]);

  const logicalIndex =
    slideCount > 0 ? ((trackIndex % slideCount) + slideCount) % slideCount : 0;

  const announce = useCallback(
    (index: number) => {
      const text = slides[index]?.description ?? "";
      setLiveMessage(`Slide ${index + 1} / ${slideCount}. ${text.slice(0, 120)}`);
    },
    [slideCount, slides],
  );

  const jumpWithoutAnimation = useCallback((index: number) => {
    setNoTransition(true);
    setTrackIndex(index);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setNoTransition(false));
    });
  }, []);

  const handleTransitionEnd = useCallback(() => {
    if (slideCount === 0 || dragActiveRef.current) return;
    if (trackIndex >= slideCount * 2) {
      jumpWithoutAnimation(trackIndex - slideCount);
    } else if (trackIndex < slideCount) {
      jumpWithoutAnimation(trackIndex + slideCount);
    }
  }, [jumpWithoutAnimation, slideCount, trackIndex]);

  const goNext = useCallback(() => {
    setTrackIndex((i) => i + 1);
    const nextLogical = (logicalIndex + 1) % slideCount;
    announce(nextLogical);
  }, [announce, logicalIndex, slideCount]);

  const goPrev = useCallback(() => {
    setTrackIndex((i) => i - 1);
    const nextLogical = (logicalIndex - 1 + slideCount) % slideCount;
    announce(nextLogical);
  }, [announce, logicalIndex, slideCount]);

  const finishDrag = useCallback(
    (deltaX: number) => {
      dragActiveRef.current = false;
      setIsDragging(false);
      setDragOffsetPx(0);
      setNoTransition(false);

      if (!stridePx) return;

      const threshold = stridePx * DRAG_SNAP_RATIO;
      if (deltaX < -threshold) {
        goNext();
      } else if (deltaX > threshold) {
        goPrev();
      }
    },
    [goNext, goPrev, stridePx],
  );

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!canDrag || stridePx <= 0) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      dragActiveRef.current = true;
      dragStartXRef.current = event.clientX;
      setIsDragging(true);
      setDragOffsetPx(0);
      setNoTransition(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [canDrag, stridePx],
  );

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    setDragOffsetPx(event.clientX - dragStartXRef.current);
  }, []);

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragActiveRef.current) return;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      finishDrag(event.clientX - dragStartXRef.current);
    },
    [finishDrag],
  );

  const onPointerCancel = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragActiveRef.current) return;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      finishDrag(0);
    },
    [finishDrag],
  );

  if (slideCount === 0) return null;

  const translatePx = trackIndex * stridePx - dragOffsetPx;

  return (
    <section
      id="pdp-highlights"
      className={`bg-white ${PDP_SECTION_SCROLL_MT_CLASS} ${PDP_SECTION_PADDING_CLASS}`}
      data-ebike-pdp-section="highlights"
    >
      <motion.div className="mx-auto max-w-7xl" {...reveal}>
        <motion.div {...fadeItem}>
          <VehiclePdpSectionTitle>{preset.sectionTitle}</VehiclePdpSectionTitle>
        </motion.div>

        <motion.div {...slideItem} className={`relative ${PDP_SECTION_BODY_MT_CLASS}`}>
          <div
            ref={clipRef}
            className={`overflow-hidden touch-pan-y select-none ${
              canDrag ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""
            }`}
            data-ebike-pdp-highlights-clip
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            style={{ touchAction: canDrag ? "pan-y" : undefined }}
          >
            <div
              ref={trackRef}
              role="region"
              aria-roledescription="carousel"
              aria-label={preset.sectionTitle}
              onTransitionEnd={handleTransitionEnd}
              className={`flex ${noTransition || isDragging ? "" : "transition-transform duration-300 ease-out"}`}
              style={{
                gap: GAP_PX,
                transform:
                  stridePx > 0
                    ? `translate3d(-${translatePx}px, 0, 0)`
                    : undefined,
              }}
            >
              {loopSlides.map((slide, index) => (
                <HighlightSlide
                  key={`${slide.id}-${index}`}
                  slide={slide}
                  index={index}
                  slideCount={slideCount}
                  trackIndex={trackIndex}
                  perView={perView}
                  priority={index === slideCount}
                  isDragging={isDragging}
                />
              ))}
            </div>
          </div>

          {canDrag ? (
            <div className="mt-8 flex items-center justify-center gap-4 sm:mt-10">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[#e0e0e0] bg-white text-[#0b0b0b] transition-colors hover:border-[#1464f4] hover:text-[#1464f4]"
                aria-label="Slide trước"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[#e0e0e0] bg-white text-[#0b0b0b] transition-colors hover:border-[#1464f4] hover:text-[#1464f4]"
                aria-label="Slide sau"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          ) : null}
        </motion.div>

        <p className="sr-only" aria-live="polite" aria-atomic>
          {liveMessage}
        </p>
      </motion.div>
    </section>
  );
}

function HighlightSlide({
  slide,
  index,
  slideCount,
  trackIndex,
  perView,
  priority,
  isDragging,
}: {
  slide: PdpHighlightSlideMock;
  index: number;
  slideCount: number;
  trackIndex: number;
  perView: number;
  priority: boolean;
  isDragging: boolean;
}) {
  const realIndex = index % slideCount;
  const visible =
    index >= trackIndex && index <= trackIndex + perView - 1;

  return (
    <div
      data-ebike-pdp-highlight-slide
      className="min-w-0 shrink-0 grow-0 basis-full lg:basis-[calc((100%-3*1.25rem)/4)]"
      aria-label={`Slide ${realIndex + 1} of ${slideCount}`}
      aria-hidden={!visible}
      style={{ pointerEvents: isDragging ? "none" : undefined }}
    >
      <VehiclePdpHighlightCard slide={slide} priority={priority} />
    </div>
  );
}