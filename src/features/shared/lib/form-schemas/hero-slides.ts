import { z } from "zod";
import { HERO_IMAGE_ALT_MAX_LENGTH } from "@/features/marketing/lib/landing-site-settings";

export const heroSlideFormSchema = z.object({
  imageSrc: z.string(),
  imageAlt: z.string().trim().max(HERO_IMAGE_ALT_MAX_LENGTH, "Mô tả ảnh tối đa 200 ký tự."),
  eyebrow: z.string(),
  title: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  layout: z.enum(["split", "full"]),
  showText: z.boolean(),
});

export const heroSlidesFormSchema = z
  .object({
    slides: z
      .array(heroSlideFormSchema)
      .min(1, "Thêm ít nhất một ảnh banner."),
  })
  .superRefine((data, ctx) => {
    data.slides.forEach((slide, index) => {
      if (!slide.imageSrc.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "Tải ảnh banner.",
          path: ["slides", index, "imageSrc"],
        });
      }
    });
  });

export type HeroSlidesFormValues = z.infer<typeof heroSlidesFormSchema>;