import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { approvedCampaign, gaMeasurementId, sendMarketingEvent } from "../src/features/marketing/lib/marketing-analytics";
import { getContactDeviceId } from "../src/features/contact/lib/contact-device-id";

test("all six published campaign links map to exact fields and no free text", () => {
  const doc = readFileSync(new URL("../docs/GIAI-UTM-28-12-2026.md", import.meta.url), "utf8");
  const links = doc.match(/^https:\/\/vinfastvancanh\.vn\/\S+utm_source=\S+/gm) ?? [];
  assert.equal(links.length, 6);
  for (const link of links) {
    const { search, searchParams: p } = new URL(link);
    assert.deepEqual(approvedCampaign(search + "&name=SYNTHETIC"), {
      campaign_source: p.get("utm_source"), campaign_medium: p.get("utm_medium"),
      campaign_name: p.get("utm_campaign"), campaign_content: p.get("utm_content"),
    });
    assert.deepEqual(approvedCampaign(search + "&utm_medium=duplicate"), {});
  }
});

test("disabled measurement never feeds an existing global queue", { skip: !!gaMeasurementId }, () => {
  const global = globalThis as unknown as Record<string, unknown>;
  const saved = global.window;
  const dataLayer: unknown[] = [];
  try {
    global.window = { dataLayer };
    sendMarketingEvent("phone_click", "landing");
    assert.deepEqual(dataLayer, []);
  } finally {
    global.window = saved;
  }
});

test("blocked reads and writes keep an in-memory anti-spam ID for retries", () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const blocked = () => { throw new Error("Blocked in test"); };
  try {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get: blocked });
    const first = getContactDeviceId();
    assert.match(first, /^[0-9a-f-]{36}$/);
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true, value: { getItem: () => null, setItem: blocked },
    });
    assert.equal(getContactDeviceId(), first);
  } finally {
    if (saved) Object.defineProperty(globalThis, "localStorage", saved);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
