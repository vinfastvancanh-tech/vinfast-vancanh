import { SiteFooter } from "../src/features/marketing/components/site-footer";
import assert from "node:assert/strict";
import { VERIFIED_SHOWROOM_MAP_URL } from "../src/features/marketing/lib/verified-showroom-map";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  JsonLdArticle,
  JsonLdOrganization,
  JsonLdVehicleProduct,
} from "../src/features/seo/components/json-ld";
import type { BlogPostPublic } from "../src/features/marketing/lib/landing-api-types";
import { DEFAULT_LANDING_SITE_SETTINGS } from "../src/features/marketing/lib/landing-site-settings";

function scriptData(html: string) {
  const script = html.match(/<script type="application\/ld\+json">([\s\S]+)<\/script>/);
  assert.ok(script, "the server-rendered component must emit a JSON-LD script");
  return JSON.parse(script[1]) as Record<string, unknown>;
}

test("SSR entry points emit linked dealer, offer and article JSON-LD scripts", () => {
  const settings = {
    ...DEFAULT_LANDING_SITE_SETTINGS,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Vinfast%20V%C3%A2n%20Canh%2C%20S%C6%A1n%20%C4%90%E1%BB%93ng%2C%20H%C3%A0%20N%E1%BB%99i",
  };
  const post: BlogPostPublic = {
    id: "article-render",
    slug: "bao-hanh",
    title: "Bảo hành </script> an toàn",
    excerpt: "Điều kiện bảo hành",
    coverImage: null,
    publishedAt: null,
    tags: [],
    viewCount: 0,
    bodyMd: "",
    ctaLabel: null,
    ctaHref: null,
  };
  const dealer = scriptData(renderToStaticMarkup(createElement(JsonLdOrganization, { settings })));
  const vehicle = scriptData(renderToStaticMarkup(createElement(JsonLdVehicleProduct, {
    slug: "evo-lite",
    name: "Evo Lite",
    priceWithBattery: 17.8,
  })));
  const articleHtml = renderToStaticMarkup(createElement(JsonLdArticle, { post }));
  const article = scriptData(articleHtml);
  const seller = (vehicle.offers as Record<string, unknown>).seller as Record<string, unknown>;
  assert.ok(typeof dealer["@id"] === "string" && dealer["@id"].endsWith("/#dealer"));
  assert.equal(dealer["@type"], "MotorcycleDealer");
  assert.equal(seller["@type"], "MotorcycleDealer");
  assert.deepEqual(dealer.geo, { "@type": "GeoCoordinates", latitude: 21.0348508, longitude: 105.737097 });
  assert.equal(dealer.hasMap, VERIFIED_SHOWROOM_MAP_URL);
  assert.equal((dealer.address as Record<string, unknown>).postalCode, "13224");
  assert.equal(seller["@id"], dealer["@id"]);
  assert.equal((article.author as Record<string, unknown>)["@id"], dealer["@id"]);
  assert.equal((article.publisher as Record<string, unknown>)["@id"], dealer["@id"]);
  assert.equal(article.headline, post.title);
  assert.ok(!articleHtml.includes("Bảo hành </script> an toàn"));
});

const facebook = "https://www.facebook.com/profile.php?id=61595330301534";
const youtube = "https://www.youtube.com/channel/UCVMWX-K_b34SHSZ0NFnoZ4g";
const tiktok = "https://www.tiktok.com/@vinfastvancanh";
const zalo = "https://zalo.me/0926973366";
const showroom = {
  ...DEFAULT_LANDING_SITE_SETTINGS,
  phone: "0926 973 366",
  addressLine: "58–60 đường 422B, xã Sơn Đồng, Hà Nội (Vân Canh, Hoài Đức cũ; đối diện chợ Vân Canh)",
  socialLinks: { zalo, tiktok, facebook: facebook + "&locale=vi_VN" },
};

test("dealer identity matches the public footer, including the verified YouTube channel exactly once", () => {
  for (const settings of [showroom, {
    ...showroom, phone: "+84926973366",
    socialLinks: { ...showroom.socialLinks, youtube, facebook },
  }]) {
    const dealer = scriptData(renderToStaticMarkup(createElement(JsonLdOrganization, { settings })));
    const footer = renderToStaticMarkup(createElement(SiteFooter, { settings }));
    assert.deepEqual(dealer.sameAs, [facebook, youtube, tiktok]);
    for (const url of [facebook, youtube, tiktok, zalo]) {
      assert.equal(footer.split(`href="${url}"`).length - 1, 1);
    }
    assert.equal(dealer.name, "VinFast Vân Canh");
    assert.equal(dealer.telephone, "+84926973366");
    assert.deepEqual(dealer.openingHoursSpecification, [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00", closes: "18:00",
    }]);
  }
});

test("Zalo follows the contact setting only and never becomes a dealer identity", () => {
  for (const contact of [zalo, undefined]) {
    const settings = { ...showroom, socialLinks: { ...showroom.socialLinks, zalo: contact } };
    const dealer = scriptData(renderToStaticMarkup(createElement(JsonLdOrganization, { settings })));
    const footer = renderToStaticMarkup(createElement(SiteFooter, { settings }));
    assert.deepEqual(dealer.sameAs, [facebook, youtube, tiktok]);
    assert.equal(footer.includes(`href="${zalo}"`), Boolean(contact));
  }
});

test("do not infer identity for another showroom or promote arbitrary CMS links", () => {
  const render = (settings: typeof DEFAULT_LANDING_SITE_SETTINGS) =>
    scriptData(renderToStaticMarkup(createElement(JsonLdOrganization, { settings })));
  for (const settings of [
    DEFAULT_LANDING_SITE_SETTINGS,
    { ...showroom, phone: "0900 000 000" },
    { ...showroom, addressLine: "Địa chỉ khác" },
  ]) {
    assert.equal(render(settings).sameAs, undefined);
    assert.ok(!renderToStaticMarkup(createElement(SiteFooter, { settings })).includes(youtube));
  }
  assert.deepEqual(render({ ...showroom, socialLinks: {} }).sameAs, [facebook, youtube, tiktok]);
  assert.equal(render({ ...showroom, socialLinks: {
    facebook: facebook + "0", youtube: youtube + "-other", tiktok: "https://www.tiktok.com/@other",
    zalo: "https://zalo.me/other", instagram: "https://example.org/profile", discord: facebook,
  } }).sameAs, undefined);
});
