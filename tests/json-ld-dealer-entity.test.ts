import assert from "node:assert/strict";
import { VERIFIED_SHOWROOM_MAP_URL } from "../src/features/marketing/lib/verified-showroom-map";
import test from "node:test";
import type { BlogPostPublic } from "../src/features/marketing/lib/landing-api-types";
import { DEFAULT_LANDING_SITE_SETTINGS } from "../src/features/marketing/lib/landing-site-settings";
import {
  buildArticleJsonLd,
  buildDealerJsonLd,
  buildProductJsonLd,
  dealerEntityId,
  serializeJsonLd,
} from "../src/features/seo/lib/json-ld-data";

const canonical = "https://vinfastvancanh.vn";
const dealerId = canonical + "/#dealer";
const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Vinfast%20V%C3%A2n%20Canh%2C%20S%C6%A1n%20%C4%90%E1%BB%93ng%2C%20H%C3%A0%20N%E1%BB%99i";
const settings = {
  ...DEFAULT_LANDING_SITE_SETTINGS,
  addressLine: " 58–60 đường 422B, xã Sơn Đồng, Hà Nội (đối diện chợ Vân Canh) ",
  mapsUrl,
  phone: " 0926 973 366 ",
};
const product = { slug: "evo-lite", name: "Evo Lite", priceWithBattery: 17.8 };
const post: BlogPostPublic = {
  id: "article-1",
  slug: "bao-hanh",
  title: "Bảo hành xe máy điện",
  excerpt: "Điều kiện bảo hành cần lưu ý.",
  coverImage: null,
  publishedAt: "2026-12-28T09:00:00.000Z",
  tags: [],
  viewCount: 0,
  bodyMd: "Nội dung bài viết.",
  ctaLabel: null,
  ctaHref: null,
};

function withCanonicalOrigin(run: () => void) {
  const original = process.env.SEO_CANONICAL_URL;
  // Internal app URL must not leak into identities, page URLs or seller refs.
  process.env.SEO_CANONICAL_URL = "http://localhost:3000";
  try {
    run();
  } finally {
    if (original === undefined) delete process.env.SEO_CANONICAL_URL;
    else process.env.SEO_CANONICAL_URL = original;
  }
}

test("dealer JSON-LD retains factual settings and current showroom map", () => {
  withCanonicalOrigin(() => {
    const dealer = buildDealerJsonLd(settings);
    assert.equal(dealer["@type"], "MotorcycleDealer");
    assert.equal(dealer["@id"], dealerId);
    assert.equal(dealerEntityId(), dealerId);
    assert.equal(dealer.hasMap, VERIFIED_SHOWROOM_MAP_URL);
    assert.deepEqual(dealer.address, {
      "@type": "PostalAddress",
      streetAddress: "58–60 đường 422B, xã Sơn Đồng",
      addressLocality: "Hà Nội",
      postalCode: "13224",
      addressCountry: "VN",
    });
    assert.equal(dealer.telephone, "+84926973366");
    assert.deepEqual(dealer.geo, {
      "@type": "GeoCoordinates",
      latitude: 21.0348508,
      longitude: 105.737097,
    });
    assert.equal(dealer.aggregateRating, undefined);
  });
});

test("skip absent, default, malformed, non-map or non-HTTPS map URLs", () => {
  for (const candidate of [
    "",
    " ",
    DEFAULT_LANDING_SITE_SETTINGS.mapsUrl,
    "not a URL",
    "javascript:alert(1)",
    "http://www.google.com/maps/search/?api=1&query=test",
    "https://www.google.com.bad.example/maps/search/?api=1&query=test",
    "https://evil@www.google.com/maps/search/?api=1&query=test",
    "https://www.google.com:444/maps/search/?api=1&query=test",
    "https://www.google.com/search?q=test",
    "https://www.google.com/maps/search/?api=1&query=",
    "https://www.google.com/maps/search/?query=test",
    "https://maps.app.goo.gl/example",
  ]) {
    const dealer = buildDealerJsonLd({ ...settings, mapsUrl: candidate });
    assert.equal(dealer.hasMap, undefined);
    assert.equal(dealer.geo, undefined);
  }
  const place = "https://www.google.com/maps/place/Vinfast+V%C3%A2n+Canh/";
  const other = buildDealerJsonLd({ ...settings, mapsUrl: place });
  assert.equal(other.hasMap, place);
  assert.equal(other.geo, undefined);
  const exact = buildDealerJsonLd({ ...settings, mapsUrl: VERIFIED_SHOWROOM_MAP_URL });
  assert.deepEqual(exact.geo, { "@type": "GeoCoordinates", latitude: 21.0348508, longitude: 105.737097 });
  const moved = buildDealerJsonLd({ ...settings, addressLine: "Một địa chỉ mới", mapsUrl: VERIFIED_SHOWROOM_MAP_URL, phone: "0912 345 678" });
  assert.equal(moved.geo, undefined);
  assert.equal(moved.telephone, "0912 345 678");
});

test("offer seller and article author/publisher use the dealer's same entity identity", () => {
  withCanonicalOrigin(() => {
    const organization = buildDealerJsonLd(settings);
    const vehicle = buildProductJsonLd(product);
    const article = buildArticleJsonLd(post);
    const offer = vehicle.offers as Record<string, unknown>;

    assert.equal(vehicle["@id"], canonical + "/xe/evo-lite#product");
    assert.equal(vehicle.url, canonical + "/xe/evo-lite");
    assert.equal(offer["@id"], canonical + "/xe/evo-lite#offer");
    assert.equal(offer.price, 17_800_000);
    assert.equal(offer.priceCurrency, "VND");
    assert.equal(offer.availability, undefined);
    assert.deepEqual(offer.seller, {
      "@type": "MotorcycleDealer",
      "@id": organization["@id"],
      name: "VinFast Vân Canh",
    });

    assert.equal(article["@id"], canonical + "/tin-tuc/bao-hanh#article");
    assert.equal(article.mainEntityOfPage, canonical + "/tin-tuc/bao-hanh");
    assert.equal(article.datePublished, post.publishedAt);
    assert.equal((article.author as Record<string, unknown>)["@id"], organization["@id"]);
    assert.equal((article.publisher as Record<string, unknown>)["@id"], organization["@id"]);
  });
});

test("catalogue-only or missing/invalid price still has no invented Offer", () => {
  for (const priceWithBattery of [null, undefined, 0, -5, NaN, Infinity]) {
    assert.equal(buildProductJsonLd({ ...product, priceWithBattery }).offers, undefined);
  }
  assert.equal(buildProductJsonLd({ ...product, catalogOnlyPriceLabel: true }).offers, undefined);
});

test("JSON-LD serialization escapes tags without changing source values", () => {
  const original = { headline: "</script><script>bad</script>" };
  const serialized = serializeJsonLd(original);
  assert.equal(serialized.includes("<"), false);
  assert.deepEqual(JSON.parse(serialized), original);
});
