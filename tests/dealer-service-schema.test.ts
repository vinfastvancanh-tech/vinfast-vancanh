import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DEALER_GUIDES } from "../src/features/marketing/lib/dealer-guides";
import type { BlogPostPublic } from "../src/features/marketing/lib/landing-api-types";
import { JsonLdArticle } from "../src/features/seo/components/json-ld";
import { dealerEntityId } from "../src/features/seo/lib/json-ld-data";
import { seoCanonicalPath } from "../src/features/marketing/lib/seo-origin";

function fixture(index: number): BlogPostPublic {
  const { slug, headline, excerptEvidence } = DEALER_GUIDES[index];
  return {
    id: "fixture", slug, title: headline, excerpt: excerptEvidence,
    publishedAt: "2026-12-29T00:47:56.192Z", coverImage: null, tags: [],
    bodyMd: "Fixture", ctaLabel: null, ctaHref: null, viewCount: 0,
  };
}

function render(post: BlogPostPublic) {
  const html = renderToStaticMarkup(createElement(JsonLdArticle, { post }));
  const match = html.match(/^<script type="application\/ld\+json">([\s\S]+)<\/script>$/);
  assert.ok(match);
  return JSON.parse(match[1]);
}

test("each public guide describes its own electric motorbike service at the same dealer", () => {
  const dealer = { "@id": dealerEntityId() };
  const actions = ["Bán", "Lái thử", "Bảo dưỡng"];
  assert.equal(DEALER_GUIDES.length, actions.length);
  for (const [index, action] of actions.entries()) {
    const post = fixture(index);
    const url = seoCanonicalPath("/tin-tuc/" + post.slug);
    const article = render(post);
    assert.equal(article["@type"], "Article");
    assert.equal(article["@id"], url + "#article");
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.datePublished, post.publishedAt);
    assert.equal(article.headline, post.title);
    assert.equal(article.publisher["@id"], dealer["@id"]);
    assert.deepEqual(article.about, {
      "@type": "Service", "@id": url + "#service",
      serviceType: action + " xe máy điện VinFast", url,
      provider: dealer,
      availableChannel: { "@type": "ServiceChannel", serviceLocation: dealer },
    });
  }
});

test("no service for unrelated posts or stale slugs whose visible evidence changed", () => {
  for (const index of [0, 1, 2]) {
    const post = fixture(index);
    for (const change of [
      { slug: "another-post" }, { title: "Ô tô" }, { excerpt: "Không có thông tin" },
      { title: fixture((index + 1) % 3).title },
    ]) {
      assert.ok(!("about" in render({ ...post, ...change })));
    }
  }
});
