import { test } from "node:test";
import assert from "node:assert/strict";
import { findArticleVehicles, isDealerInternalLink, normalizeArticleLinkRel, normalizeDealerLink } from "../src/features/blog/lib/article-links.ts";

const catalogue = [
  { slug: "evo", name: "VinFast Evo" },
  { slug: "evo-grand", name: "Evo Grand" },
  { slug: "evo-grand-premia", name: "Evo Grand Premia" },
  { slug: "evo-grand-limited", name: "VinFast Evo Grand Limited" },
  { slug: "feliz", name: "Feliz" },
  { slug: "feliz-ii", name: "Feliz II" },
  { slug: "feliz-2027", name: "VinFast Feliz 2027" },
];

test("matches exact longest published models in heading order", () => {
  assert.deepEqual(findArticleVehicles("So sánh VinFast Evo Grand Limited và VinFast Evo Grand Premia: Nên chọn phiên bản nào?", catalogue).map(v => v.slug), [
    "evo-grand-limited", "evo-grand-premia",
  ]);
  assert.deepEqual(findArticleVehicles("So sánh VinFast Feliz II và VinFast Feliz  2027", catalogue).map(v => v.slug), [
    "feliz-ii", "feliz-2027",
  ]);
});

test("do not substitute a generic vehicle for an unavailable variant", () => {
  assert.deepEqual(findArticleVehicles("Xe VinFast Evo Grand Lite và Feliz 2026", catalogue), []);
  assert.deepEqual(findArticleVehicles("Evo-Grand Lite và Feliz-2026", catalogue), []);
  assert.deepEqual(findArticleVehicles("Xem Evox, Evo Grand Premia, Evo Grand Premia", catalogue).map(v => v.slug), ["evo-grand-premia"]);
  assert.deepEqual(findArticleVehicles("VinFast Evo và Feliz II", catalogue).map(v => v.slug), ["evo", "feliz-ii"]);
  assert.deepEqual(findArticleVehicles("Chọn xe máy điện VinFast cho học sinh", catalogue), []);
  assert.deepEqual(findArticleVehicles("Evo Grand Limited", []), []);
});

test("invalid catalogue path is never linked", () => {
  assert.deepEqual(findArticleVehicles("Xe mẫu thử", [{ slug: "../admin", name: "Mẫu thử" }]), []);
});

test("normalize only the canonical dealer domain and preserve path, query, fragment", () => {
  assert.equal(normalizeDealerLink("http://www.vinfastvancanh.vn/tin-tuc/a?q=1#x"), "https://vinfastvancanh.vn/tin-tuc/a?q=1#x");
  assert.equal(normalizeDealerLink("http://vinfastvancanh.vn"), "https://vinfastvancanh.vn/");
  assert.equal(normalizeDealerLink("https://www.vinfastvancanh.vn/#xe"), "https://vinfastvancanh.vn/#xe");
  for (const href of ["http://example.org", "http://vinfastvancanh.vn.example.org", "https://evil@vinfastvancanh.vn", "http://vinfastvancanh.vn:8080", "/#xe", "mailto:sales@example.org"]) {
    assert.equal(normalizeDealerLink(href), href);
  }
});

test("only editorial same-site links lose the default nofollow token", () => {
  const rel = "noopener noreferrer nofollow";
  const internal = [
    "/tin-tuc/a", "/#xe", "#top", "?page=2", "./b", "../b", "a/b",
    "https://vinfastvancanh.vn/tin-tuc/a?q=1#x",
    "http://www.vinfastvancanh.vn/tin-tuc/a",
    "https://VINFASTVANCANH.VN"
  ];
  for (const href of internal) {
    assert.equal(isDealerInternalLink(href), true, href);
    assert.equal(normalizeArticleLinkRel(href, rel), "noopener noreferrer", href);
  }
  const externalOrAmbiguous = [
    undefined, "", "https://example.org/a", "//example.org", "//vinfastvancanh.vn",
    "/\\example.org", "https:\\vinfastvancanh.vn", "https://vinfastvancanh.vn.evil.test",
    "https://evil@vinfastvancanh.vn", "https://vinfastvancanh.vn@evil.test",
    "https://vinfastvancanh.vn:8080", "https://admin.vinfastvancanh.vn",
    "javascript:alert(1)", "data:text/html,bad", "mailto:sales@example.org", "tel:0926973366",
    "/\t/evil.test"
  ];
  for (const href of externalOrAmbiguous) {
    assert.equal(isDealerInternalLink(href), false, href);
    assert.equal(normalizeArticleLinkRel(href, rel), rel, href);
  }
  assert.equal(normalizeArticleLinkRel("/a", "NoFollow noopener NOFOLLOW noreferrer"), "noopener noreferrer");
  assert.equal(normalizeArticleLinkRel("/a", "nofollow"), "");
  assert.equal(normalizeArticleLinkRel("/a", undefined), undefined);
  assert.equal(normalizeArticleLinkRel("/a", "nofollow SPONSORED noopener"), "nofollow SPONSORED noopener");
  assert.equal(normalizeArticleLinkRel("/a", "ugc nofollow"), "ugc nofollow");
  assert.equal(normalizeArticleLinkRel("/a", "noopener"), "noopener");
});
