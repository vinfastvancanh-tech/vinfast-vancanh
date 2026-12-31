import { z } from "zod";

export const landingInformationFormSchema = z.object({
  aboutEyebrow: z.string(),
  aboutTitle: z.string().trim().min(1, "Nhập tiêu đề giới thiệu."),
  aboutBody: z.string().trim().min(1, "Nhập nội dung giới thiệu."),
  addressLine: z.string().trim().min(1, "Nhập địa chỉ."),
  mapsUrl: z.string().trim().min(1, "Nhập link Google Maps."),
  mapsCtaLabel: z.string(),
  phone: z.string(),
  email: z.string(),
  socialLinks: z.object({
    facebook: z.string(),
    youtube: z.string(),
    tiktok: z.string(),
    discord: z.string(),
    instagram: z.string(),
    zalo: z.string(),
  }),
});

export type LandingInformationFormValues = z.infer<
  typeof landingInformationFormSchema
>;