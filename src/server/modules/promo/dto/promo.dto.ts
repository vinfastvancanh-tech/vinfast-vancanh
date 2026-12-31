import { z } from "zod";

export const promoBodySchema = z.object({
  dateLabel: z.string(),
  title: z.string(),
  subtitle: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  themeId: z.string(),
  isActive: z.boolean(),
});