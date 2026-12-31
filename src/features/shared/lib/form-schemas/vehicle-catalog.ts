import { z } from "zod";

const colorVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  imageSrc: z.string(),
  sort: z.number(),
  colorCode: z.string(),
  colorKey: z.string().optional(),
});

export const vehicleCatalogFormSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "Nhập tên xe."),
    slug: z.string().optional(),
    category: z.string(),
    priceWithBattery: z.string(),
    priceRentBattery: z.string().nullable().optional(),
    colorVariants: z.array(colorVariantSchema),
    defaultColorId: z.string().nullable().optional(),
    heroImageSrc: z.string().nullable().optional(),
    vinfastSourceUrl: z.string().nullable().optional(),
    specNote: z.string().nullable().optional(),
    isPublished: z.boolean(),
    sortOrder: z.number(),
    catalogOnlyPriceLabel: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.colorVariants.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Thêm ít nhất một màu.",
        path: ["colorVariants"],
      });
    }
    const keys = data.colorVariants
      .map((v) => v.colorKey)
      .filter(Boolean) as string[];
    if (keys.length > 0 && new Set(keys).size !== keys.length) {
      ctx.addIssue({
        code: "custom",
        message: "Mỗi màu chỉ được chọn một lần.",
        path: ["colorVariants"],
      });
    }
    data.colorVariants.forEach((v, index) => {
      if (!v.colorKey) {
        ctx.addIssue({
          code: "custom",
          message: "Chọn màu.",
          path: ["colorVariants", index, "colorKey"],
        });
      }
      if (!v.imageSrc?.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "Tải ảnh cho màu này.",
          path: ["colorVariants", index, "imageSrc"],
        });
      }
    });
    if (!data.heroImageSrc?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Tải ảnh banner.",
        path: ["heroImageSrc"],
      });
    }
  });

export type VehicleCatalogFormSchema = z.infer<typeof vehicleCatalogFormSchema>;