import { z } from "zod";
import { DEFAULT_PROMO_THEME_ID, type PromoThemeId } from "@/features/marketing/lib/promo-themes";

const promoThemeIdSchema = z.custom<PromoThemeId>(
  (v) => typeof v === "string" && v.length > 0,
);

export const promoFormSchema = z.object({
  dateLabel: z.string().trim().min(1, "Nhập nhãn ngày / thời gian."),
  title: z.string().trim().min(1, "Nhập tiêu đề."),
  subtitle: z.string().trim().min(1, "Nhập phụ đề."),
  ctaLabel: z.string().trim().min(1, "Nhập chữ nút CTA."),
  ctaHref: z
    .string()
    .trim()
    .min(1, "Nhập liên kết CTA.")
    .refine(
      (href) =>
        href.startsWith("#") ||
        href.startsWith("/") ||
        /^https?:\/\//i.test(href),
      "Link phải bắt đầu bằng /, # hoặc https://",
    ),
  themeId: promoThemeIdSchema,
  isActive: z.boolean(),
});

export type PromoFormValues = z.infer<typeof promoFormSchema>;

export const defaultPromoFormValues: PromoFormValues = {
  dateLabel: "",
  title: "",
  subtitle: "",
  ctaLabel: "",
  ctaHref: "",
  themeId: DEFAULT_PROMO_THEME_ID,
  isActive: false,
};