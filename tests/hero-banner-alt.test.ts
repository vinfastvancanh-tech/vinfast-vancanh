import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HERO_SLIDES,
  emptyHeroSlide,
  HERO_IMAGE_ALT_MAX_LENGTH,
  normalizeHeroImageAlt,
  normalizeHeroSlide,
  normalizeHeroSlidesForWrite,
} from "../src/features/marketing/lib/landing-site-settings";

const first = { ...emptyHeroSlide(), imageSrc: "/one.jpg", imageAlt: "Mô tả ảnh một" };
const second = { ...emptyHeroSlide(), imageSrc: "/two.jpg", imageAlt: "Mô tả ảnh hai" };
function withoutAlt(slide: typeof first) {
  const { imageAlt, ...rest } = slide;
  assert.equal(typeof imageAlt, "string");
  return rest;
}

test("legacy and new slide defaults have no fabricated description", () => {
  assert.equal(normalizeHeroSlide(withoutAlt(first)).imageAlt, "");
  assert.equal(emptyHeroSlide().imageAlt, "");
  assert.ok(DEFAULT_HERO_SLIDES.every((slide) => slide.imageAlt === ""));
});

test("normalizes whitespace, clamps invalid legacy strings, rejects malformed value", () => {
  assert.equal(normalizeHeroImageAlt("   Xe máy điện   "), "Xe máy điện");
  assert.equal(normalizeHeroImageAlt("  "), "");
  assert.equal(normalizeHeroImageAlt(null), "");
  assert.equal(normalizeHeroImageAlt(123), "");
  assert.equal(normalizeHeroImageAlt("x".repeat(300)).length, HERO_IMAGE_ALT_MAX_LENGTH);
});

test("legacy omission preserves same image description, including reordered slides", () => {
  assert.deepEqual(
    normalizeHeroSlidesForWrite([withoutAlt(first), withoutAlt(second)], [first, second]),
    [first, second],
  );
  assert.deepEqual(
    normalizeHeroSlidesForWrite([withoutAlt(second), withoutAlt(first)], [first, second]),
    [second, first],
  );
});

test("new URL does not inherit stale description; explicit descriptions and clears win", () => {
  assert.equal(
    normalizeHeroSlidesForWrite([{ ...withoutAlt(first), imageSrc: "/new.jpg" }], [first])[0].imageAlt,
    "",
  );
  assert.equal(
    normalizeHeroSlidesForWrite([{ ...first, imageAlt: " " }], [first])[0].imageAlt,
    "",
  );
  assert.equal(
    normalizeHeroSlidesForWrite([{ ...first, imageSrc: "/promoted.jpg" }], [first])[0].imageAlt,
    first.imageAlt,
  );
  assert.equal(
    normalizeHeroSlidesForWrite([{ ...first, imageAlt: "   Mô tả cập nhật   " }], [first])[0].imageAlt,
    "Mô tả cập nhật",
  );
});

test("duplicate old image URLs do not guess descriptions when not matched by index", () => {
  const duplicate = { ...first, imageAlt: "Mô tả khác" };
  const newSlide = { ...withoutAlt(first), imageSrc: "/new.jpg" };
  const result = normalizeHeroSlidesForWrite([newSlide, newSlide, withoutAlt(first)], [first, duplicate]);
  assert.equal(result[2].imageAlt, "");
});
