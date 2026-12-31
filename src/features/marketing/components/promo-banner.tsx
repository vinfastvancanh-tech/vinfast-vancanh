import { FadeIn } from "@/features/shared/components/motion/fade-in";
import {
  PromoBannerCore,
  type PromoBannerData,
} from "@/features/marketing/components/promo-banner-core";

export function PromoBanner({ promo }: { promo: PromoBannerData | null }) {
  if (!promo) return null;
  return (
    <section
      id="uudai"
      aria-labelledby="promo-banner-title"
      className="scroll-mt-[calc(var(--site-header-offset,5.5rem)-var(--site-scroll-anchor-nudge))] my-8 sm:my-10"
    >
      <FadeIn eager>
        <PromoBannerCore promo={promo} variant="landing" />
      </FadeIn>
    </section>
  );
}