import { eq } from "drizzle-orm";
import {
  normalizeExternalUrl,
  normalizeSocialLinks,
} from "@/features/marketing/lib/external-url";
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_LANDING_SITE_SETTINGS,
  normalizeHeroSlide,
  normalizeHeroSlidesForWrite,
  type HeroSlide,
  type HeroSlideWrite,
  type LandingSiteSettings,
  type SocialLinks,
} from "@/features/marketing/lib/landing-site-settings";
import { db } from "@/server/db/client";
import { landingSettings } from "@/server/db/schema";

function rowToSettings(
  row: typeof landingSettings.$inferSelect,
): LandingSiteSettings {
  const rawSlides =
    row.heroSlides?.length > 0 ? row.heroSlides : DEFAULT_HERO_SLIDES;
  return {
    heroSlides: rawSlides.map((s) => normalizeHeroSlide(s)),
    aboutEyebrow: row.aboutEyebrow,
    aboutTitle: row.aboutTitle,
    aboutBody: row.aboutBody,
    aboutImageSrc: row.aboutImageSrc,
    addressLine: row.addressLine,
    mapsUrl: normalizeExternalUrl(row.mapsUrl),
    mapsCtaLabel: row.mapsCtaLabel,
    phone: row.phone,
    email: row.email,
    socialLinks: normalizeSocialLinks(row.socialLinks ?? {}),
  };
}

export async function loadLandingSiteSettings(): Promise<LandingSiteSettings> {
  try {
    const row = await db.query.landingSettings.findFirst({
      where: eq(landingSettings.id, "default"),
    });
    if (!row) return DEFAULT_LANDING_SITE_SETTINGS;
    return rowToSettings(row);
  } catch (err) {
    console.error("[landing-settings] load failed", err);
    return DEFAULT_LANDING_SITE_SETTINGS;
  }
}

export type LandingSettingsPatch = {
  heroSlides?: HeroSlideWrite[];
  aboutEyebrow?: string;
  aboutTitle?: string;
  aboutBody?: string;
  aboutImageSrc?: string | null;
  addressLine?: string;
  mapsUrl?: string;
  mapsCtaLabel?: string;
  phone?: string | null;
  email?: string | null;
  socialLinks?: SocialLinks;
};

export async function upsertLandingSiteSettings(
  patch: LandingSettingsPatch,
): Promise<LandingSiteSettings> {
  const existing = await db.query.landingSettings.findFirst({
    where: eq(landingSettings.id, "default"),
  });
  const socialLinks =
    patch.socialLinks !== undefined
      ? normalizeSocialLinks(patch.socialLinks)
      : undefined;

  const mapsUrl =
    patch.mapsUrl !== undefined
      ? normalizeExternalUrl(patch.mapsUrl)
      : undefined;

  const previousSlides = existing?.heroSlides ?? DEFAULT_HERO_SLIDES;
  const merged: Omit<LandingSettingsPatch, "heroSlides"> & { heroSlides: HeroSlide[] } = {
    heroSlides: patch.heroSlides !== undefined
      ? normalizeHeroSlidesForWrite(patch.heroSlides, previousSlides)
      : previousSlides.map(normalizeHeroSlide),
    aboutEyebrow:
      patch.aboutEyebrow ?? existing?.aboutEyebrow ?? DEFAULT_LANDING_SITE_SETTINGS.aboutEyebrow,
    aboutTitle:
      patch.aboutTitle ?? existing?.aboutTitle ?? DEFAULT_LANDING_SITE_SETTINGS.aboutTitle,
    aboutBody:
      patch.aboutBody ?? existing?.aboutBody ?? DEFAULT_LANDING_SITE_SETTINGS.aboutBody,
    aboutImageSrc:
      patch.aboutImageSrc !== undefined
        ? patch.aboutImageSrc
        : (existing?.aboutImageSrc ?? null),
    addressLine:
      patch.addressLine ?? existing?.addressLine ?? DEFAULT_LANDING_SITE_SETTINGS.addressLine,
    mapsUrl:
      mapsUrl ??
      (existing?.mapsUrl
        ? normalizeExternalUrl(existing.mapsUrl)
        : DEFAULT_LANDING_SITE_SETTINGS.mapsUrl),
    mapsCtaLabel:
      patch.mapsCtaLabel ??
      existing?.mapsCtaLabel ??
      DEFAULT_LANDING_SITE_SETTINGS.mapsCtaLabel,
    phone:
      patch.phone !== undefined ? patch.phone : (existing?.phone ?? null),
    email:
      patch.email !== undefined ? patch.email : (existing?.email ?? null),
    socialLinks:
      socialLinks ?? normalizeSocialLinks(existing?.socialLinks ?? {}),
  };

  if (existing) {
    const [row] = await db
      .update(landingSettings)
      .set({
        ...merged,
        updatedAt: new Date(),
      })
      .where(eq(landingSettings.id, "default"))
      .returning();
    return rowToSettings(row!);
  }

  const [row] = await db
    .insert(landingSettings)
    .values({
      id: "default",
      ...merged,
    })
    .returning();
  return rowToSettings(row!);
}