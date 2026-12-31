import { z } from "zod";
import { HERO_IMAGE_ALT_MAX_LENGTH } from "@/features/marketing/lib/landing-site-settings";

export const heroSlideSchema = z.object({
  imageSrc: z.string().min(1),
  imageAlt: z.string().trim().max(HERO_IMAGE_ALT_MAX_LENGTH, "Mô tả ảnh tối đa 200 ký tự.").optional(),
  eyebrow: z.string(),
  title: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  layout: z.enum(["split", "full"]).optional().default("split"),
  showText: z.boolean().optional().default(false),
});

export const landingSettingsPatchSchema = z.object({
  heroSlides: z.array(heroSlideSchema).optional(),
  aboutEyebrow: z.string().optional(),
  aboutTitle: z.string().optional(),
  aboutBody: z.string().optional(),
  aboutImageSrc: z.string().nullable().optional(),
  addressLine: z.string().optional(),
  mapsUrl: z.string().optional(),
  mapsCtaLabel: z.string().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  socialLinks: z
    .object({
      facebook: z.string().optional(),
      youtube: z.string().optional(),
      tiktok: z.string().optional(),
      discord: z.string().optional(),
      instagram: z.string().optional(),
      zalo: z.string().optional(),
    })
    .optional(),
});