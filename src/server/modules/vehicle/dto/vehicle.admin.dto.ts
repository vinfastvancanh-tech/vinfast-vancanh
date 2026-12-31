import { z } from "zod";
import {
  PDP_FEATURES_MAX_HIGHLIGHTS,
  PDP_FEATURES_MAX_ITEMS,
  PDP_SUMMARY_METRICS_MAX,
  PDP_SUMMARY_METRICS_MIN,
} from "@/features/vehicles/lib/vehicle-pdp-admin-limits";

const specRowSchema = z
  .object({
    id: z.string().uuid(),
    label: z.string(),
    value: z.string(),
    sortOrder: z.number().int(),
  })
  .refine((r) => r.label.trim().length > 0 || r.value.trim().length > 0, {
    message: "Mỗi dòng cần ít nhất nhãn hoặc giá trị.",
  });

const specGroupSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  sortOrder: z.number().int(),
  rows: z.array(specRowSchema),
});

export const vehiclePdpSpecsBodySchema = z.object({
  sectionTitle: z.string().min(1),
  subtitle: z.string().min(1),
  groups: z.array(specGroupSchema),
  notes: z.array(z.string()),
  isPublished: z.boolean().optional(),
});

const summaryMetricSchema = z.object({
  title: z.string().min(1),
  value: z.string().min(1),
  unit: z.string(),
});

export const vehiclePdpSummaryBodySchema = z.object({
  sectionTitle: z.string(),
  batteryBadge: z.enum(["swap", "dual"]),
  keyFeatures: z
    .array(summaryMetricSchema)
    .min(PDP_SUMMARY_METRICS_MIN)
    .max(PDP_SUMMARY_METRICS_MAX),
});

const featureItemSchema = z.object({
  id: z.string().uuid(),
  iconKey: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  sortOrder: z.number().int(),
  isHighlighted: z.boolean(),
});

export const vehiclePdpFeaturesBodySchema = z
  .object({
    sectionLabel: z.string().min(1),
    headline: z.string().min(1),
    stageImageDesktopSrc: z.string(),
    stageImageMobileSrc: z.string(),
    infoItems: z.array(featureItemSchema).max(PDP_FEATURES_MAX_ITEMS),
  })
  .refine(
    (b) =>
      b.stageImageDesktopSrc.trim().length > 0 ||
      b.stageImageMobileSrc.trim().length > 0,
    { message: "Cần ảnh stage" },
  )
  .refine(
    (b) =>
      b.infoItems.filter((i) => i.isHighlighted).length <=
      PDP_FEATURES_MAX_HIGHLIGHTS,
    { message: `Tối đa ${PDP_FEATURES_MAX_HIGHLIGHTS} mục nổi bật` },
  )
  .refine((b) => b.infoItems.some((i) => !i.isHighlighted), {
    message: "Cần ít nhất một mục callout (không nổi bật)",
  });

const highlightSlideSchema = z
  .object({
    id: z.string().uuid(),
    description: z.string().min(1),
    imageDesktopSrc: z.string(),
    imageMobileSrc: z.string(),
    sortOrder: z.number().int(),
  })
  .refine(
    (s) =>
      s.imageDesktopSrc.trim().length > 0 ||
      s.imageMobileSrc.trim().length > 0,
    { message: "Cần ảnh slide" },
  );

export const vehiclePdpHighlightsBodySchema = z.object({
  sectionTitle: z.string().min(1),
  slides: z.array(highlightSlideSchema),
});

const colorVariantSchema = z.object({
  colorKey: z.string().min(1),
  imageSrc: z.string().min(1),
  sort: z.number(),
  id: z.string().optional(),
  label: z.string().optional(),
  colorCode: z.string().optional(),
});

export const vehicleBodySchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  category: z.string().min(1),
  priceWithBattery: z.string(),
  priceRentBattery: z.string().optional().nullable(),
  colorVariants: z.array(colorVariantSchema).optional(),
  defaultColorId: z.string().optional().nullable(),
  heroImageSrc: z.string().optional().nullable(),
  vinfastSourceUrl: z.string().optional().nullable(),
  specNote: z.string().optional().nullable(),
  catalogOnlyPriceLabel: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export const vehicleAdminListQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  cursor: z.string().optional(),
  search: z.string().optional(),
  category: z.string().optional(),
  published: z.enum(["true", "false"]).optional(),
});