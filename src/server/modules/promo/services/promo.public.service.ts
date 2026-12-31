import { promoRepository } from "../repositories/promo.repository";

export const promoPublicService = {
  async getActivePublic() {
    const row = await promoRepository.findDefault();
    if (!row || !row.isActive) return null;
    return {
      dateLabel: row.dateLabel,
      title: row.title,
      subtitle: row.subtitle,
      ctaLabel: row.ctaLabel,
      ctaHref: row.ctaHref,
      themeId: row.themeId,
    };
  },
};