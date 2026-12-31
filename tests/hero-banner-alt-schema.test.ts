import test from "node:test";
import assert from "node:assert/strict";
import { emptyHeroSlide, HERO_IMAGE_ALT_MAX_LENGTH } from "../src/features/marketing/lib/landing-site-settings";
import { heroSlidesFormSchema } from "../src/features/shared/lib/form-schemas/hero-slides";
import { landingSettingsPatchSchema } from "../src/server/modules/landing/dto/landing.dto";

const slide = { ...emptyHeroSlide(), imageSrc: "/one.jpg" };

test("admin field and server accept and trim description or allow decorative blank", () => {
  for (const value of ["  Ảnh banner xe điện  ", "   ", "x".repeat(HERO_IMAGE_ALT_MAX_LENGTH)]) {
    const input = { ...slide, imageAlt: value };
    assert.equal(heroSlidesFormSchema.parse({ slides: [input] }).slides[0].imageAlt, value.trim());
    assert.equal(landingSettingsPatchSchema.parse({ heroSlides: [input] }).heroSlides?.[0].imageAlt, value.trim());
  }
  const tooLong = { ...slide, imageAlt: "x".repeat(HERO_IMAGE_ALT_MAX_LENGTH + 1) };
  assert.equal(heroSlidesFormSchema.safeParse({ slides: [tooLong] }).success, false);
  assert.equal(landingSettingsPatchSchema.safeParse({ heroSlides: [tooLong] }).success, false);
});

test("legacy server client may omit field, but explicit blank is distinguishable", () => {
  const { imageAlt, ...legacySlide } = slide;
  assert.equal(imageAlt, "");
  assert.equal(landingSettingsPatchSchema.parse({ heroSlides: [legacySlide] }).heroSlides?.[0].imageAlt, undefined);
  assert.equal(landingSettingsPatchSchema.parse({ heroSlides: [slide] }).heroSlides?.[0].imageAlt, "");
  assert.equal(landingSettingsPatchSchema.safeParse({ heroSlides: [{ ...slide, imageAlt: null }] }).success, false);
});
