import assert from "node:assert/strict";
import test from "node:test";
import { createDealerGuideLoader } from "../src/server/modules/blog/lib/dealer-guides";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DEALER_GUIDE_SLUGS, VehicleDealerGuides,
} from "../src/features/marketing/components/vehicle-pdp/vehicle-dealer-guides";

const render = (posts: { slug: string; title: string }[]) =>
  renderToStaticMarkup(createElement(VehicleDealerGuides, { posts }));

test("vehicle navigation renders ordinary links in dealer, test ride, service order", () => {
  const html = render(DEALER_GUIDE_SLUGS.map((slug, i) => ({ slug, title: `CMS & ${i}` })).reverse());
  const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links, DEALER_GUIDE_SLUGS.map((slug) => `/tin-tuc/${slug}`));
  assert.match(html, /CMS &amp; 0.*CMS &amp; 1.*CMS &amp; 2/);
});

test("no placeholder, duplicate or unrelated link when a guide is unavailable", () => {
  assert.equal(render([]), "");
  const [dealer, ride, service] = DEALER_GUIDE_SLUGS;
  const html = render([
    { slug: ride, title: "   " },
    { slug: service, title: "Bảo dưỡng" },
    { slug: service, title: "Bảo dưỡng" },
    { slug: "other", title: "other" },
  ]);
  assert.equal((html.match(/href=/g) ?? []).length, 1);
  assert.ok(html.includes(`href="/tin-tuc/${service}"`));
  for (const slug of [dealer, ride, "other"]) assert.ok(!html.includes(slug));
});

test("concurrent products share one read, a later request sees a withdrawal", async () => {
  let reads = 0;
  const article = { slug: DEALER_GUIDE_SLUGS[0], title: "Fixture" };
  const load = createDealerGuideLoader(async () => ++reads === 1 ? [article] : []);
  const burst = await Promise.all(Array.from({ length: 23 }, () => load()));
  assert.equal(reads, 1);
  for (const rows of burst) assert.deepEqual(rows, [article]);
  assert.deepEqual(await load(), []);
  assert.equal(reads, 2);
});

test("slow guide lookup does not block the page, pile up retries or cache a late result", async () => {
  let release!: (rows: { slug: string; title: string }[]) => void;
  let reads = 0;
  const load = createDealerGuideLoader(async () => {
    if (++reads === 1) return new Promise((resolve) => { release = resolve; });
    if (reads === 2) throw new Error("fixture DB unavailable");
    return [{ slug: DEALER_GUIDE_SLUGS[1], title: "Current" }];
  }, 10);
  assert.deepEqual(await load(), []);
  assert.deepEqual(await load(), []);
  assert.equal(reads, 1);
  release([{ slug: DEALER_GUIDE_SLUGS[0], title: "Withdrawn" }]);
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.deepEqual(await load(), []);
  assert.equal(reads, 2);
  assert.equal((await load())[0]?.title, "Current");
});
