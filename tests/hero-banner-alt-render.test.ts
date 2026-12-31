import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HeroCarousel } from "../src/features/marketing/components/hero-carousel";
import { emptyHeroSlide } from "../src/features/marketing/lib/landing-site-settings";

test("homepage and preview share banner rendering with descriptive or decorative alt", () => {
  const slides = [
    { ...emptyHeroSlide(), imageSrc: "/one.jpg", imageAlt: "  Mô tả xe điện  " },
    { ...emptyHeroSlide(), imageSrc: "/two.jpg" },
  ];
  for (const props of [{ slides }, { slides, previewWidth: 390 as const }]) {
    const html = renderToStaticMarkup(createElement(HeroCarousel, props));
    assert.match(html, /<img\b[^>]*\balt="Mô tả xe điện"/);
    assert.match(html, /<img\b[^>]*\balt=""/);
  }
});

test("only the first hero image is high priority and dots keep large touch targets", () => {
  const slides = ["/first.jpg", "/second.jpg"].map((imageSrc) => ({
    ...emptyHeroSlide(), imageSrc,
  }));
  const html = renderToStaticMarkup(createElement(HeroCarousel, { slides }));
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(images.length, 2);
  assert.match(images[0], /fetchpriority="high"/i);
  assert.doesNotMatch(images[1], /fetchpriority="high"/i);
  assert.equal(html.match(/<button\b[^>]*role="tab"[^>]*\bsize-11\b/g)?.length, 2);
  const single = renderToStaticMarkup(createElement(HeroCarousel, { slides: slides.slice(0, 1) }));
  assert.doesNotMatch(single, /role="tablist"/);
});
