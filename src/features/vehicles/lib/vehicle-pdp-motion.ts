import type { Variants } from "framer-motion";

export const PDP_REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export const pdpStaggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.04,
    },
  },
};

export const pdpFadeUpItem: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: PDP_REVEAL_EASE },
  },
};

export const pdpSlideFromRightItem: Variants = {
  hidden: { opacity: 0, x: 32 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.55, ease: PDP_REVEAL_EASE },
  },
};

export const pdpScaleFadeItem: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.48, ease: PDP_REVEAL_EASE },
  },
};

export const pdpInViewOnce = {
  once: true,
  margin: "-72px",
} as const;

const PDP_FEATURE_CALLOUT_OFFSET = 44;

export const pdpFeatureStageContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
};

/** Xe trên stage: xa → gần (scale nhỏ → 1, mờ → rõ). */
export const pdpFeatureBikeReveal: Variants = {
  hidden: {
    opacity: 0.5,
    scale: 0.84,
    filter: "blur(10px)",
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.95, ease: PDP_REVEAL_EASE },
  },
};

export type PdpFeatureCalloutCorner =
  | "leftTop"
  | "leftBottom"
  | "rightTop"
  | "rightBottom";

export function pdpFeatureCalloutFromCenter(
  corner: PdpFeatureCalloutCorner,
): Variants {
  const o = PDP_FEATURE_CALLOUT_OFFSET;
  const fromCenter: Record<PdpFeatureCalloutCorner, { x: number; y: number }> =
    {
      leftTop: { x: o, y: o },
      leftBottom: { x: o, y: -o },
      rightTop: { x: -o, y: o },
      rightBottom: { x: -o, y: -o },
    };
  const { x, y } = fromCenter[corner];
  return {
    hidden: { opacity: 0, x, y },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.55, ease: PDP_REVEAL_EASE },
    },
  };
}

/** Hai block highlight dưới stage: chỉ fade, không dịch chuyển. */
export const pdpFadeInPlaceItem: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, ease: PDP_REVEAL_EASE },
  },
};
// Keep initial styles identical on the server and during hydration. Reduced
// motion skips both the viewport wait and the stagger, even below the fold.
export function pdpReveal(reduced: boolean | null, stagger?: Variants) {
  return reduced
    ? { initial: "hidden" as const, animate: "visible" as const }
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: pdpInViewOnce,
        ...(stagger && { variants: stagger }),
      };
}

export function pdpItem(variants: Variants, reduced: boolean | null) {
  const { visible } = variants;
  if (!reduced || typeof visible !== "object") return { variants };
  return {
    variants: {
      ...variants,
      visible: { ...visible, transition: { duration: 0 } },
    },
  };
}
