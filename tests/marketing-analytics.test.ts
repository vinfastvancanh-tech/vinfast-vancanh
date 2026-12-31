import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { approvedCampaign, marketingPayload, validatedMeasurementId, parseConsentRecord, CONSENT_MAX_AGE_MS } from "../src/features/marketing/lib/marketing-analytics";

test("only a GA4 ID in the expected syntax can be used", () => {
  assert.equal(validatedMeasurementId("G-ABC1234567"), "G-ABC1234567");
  for (const input of ["", "UA-123456", "G-ABC123&x=evil", "G-雪123456", " G-ABC123 ", undefined]) {
    assert.equal(validatedMeasurementId(input), null);
  }
});
test("payload accepts only six events and three low-cardinality placements", () => {
  assert.deepEqual(marketingPayload("generate_lead", "landing"), { event: "generate_lead", placement: "landing" });
  assert.deepEqual(marketingPayload("phone_click", "+84999999999"), { event: "phone_click" });
  assert.equal(marketingPayload("phone_+84999999999"), null);
  assert.equal(marketingPayload({ event: "generate_lead", name: "ABC" }), null);
});
test("only approved combinations survive and unrelated query data never passes through", () => {
  const valid = "?utm_source=facebook&utm_medium=organic_social&utm_campaign=bang_gia&utm_content=bai_dang";
  assert.deepEqual(approvedCampaign(valid+"&phone=999999999&name=TEST"), {
    campaign_source: "facebook", campaign_medium: "organic_social",
    campaign_name: "bang_gia", campaign_content: "bai_dang",
  });
  assert.deepEqual(approvedCampaign(valid+"&utm_source=secret"), {});
  assert.deepEqual(approvedCampaign(valid.replace("bai_dang", "person_name")), {});
  assert.deepEqual(approvedCampaign(valid.replace("facebook", "tiktok")), {});
  assert.deepEqual(approvedCampaign("?utm_source=facebook"), {});
});

test("v2 consent expires at 90 days and rejects legacy/malformed/future grants", () => {
  const now = 1_800_000_000_000;
  const raw = (choice: string, recordedAt: number) => JSON.stringify({ choice, recordedAt });
  assert.deepEqual(parseConsentRecord(raw("granted", now), now), { choice: "granted", recordedAt: now });
  assert.equal(parseConsentRecord(raw("granted", now - CONSENT_MAX_AGE_MS + 1), now)?.choice, "granted");
  assert.equal(parseConsentRecord(raw("granted", now - CONSENT_MAX_AGE_MS), now), null);
  assert.equal(parseConsentRecord(raw("denied", now - CONSENT_MAX_AGE_MS), now), null);
  for (const value of ["granted", "denied", "null", "{}", raw("granted", now + 1), raw("x", now), raw("granted", 0), raw("granted", now - .5)]) {
    assert.equal(parseConsentRecord(value, now), null);
  }
});

// The repo is CommonJS under tsx on Node 20. Query suffixes on dynamic
// imports can share that module cache; load each env/notice fixture afresh.
const fixtureRequire = createRequire(import.meta.url);
function loadAnalyticsFixture(): typeof import("../src/features/marketing/lib/marketing-analytics") {
  const path = fixtureRequire.resolve("../src/features/marketing/lib/marketing-analytics.ts");
  delete fixtureRequire.cache[path];
  return fixtureRequire(path);
}

const fixtureNotice = "SYNTHETIC NOTICE";
const noticeDigest = createHash("sha256").update(fixtureNotice).digest("hex");

function installNotice() {
  const old = process.env.VF_GA4_NOTICE_SHA256;
  const oldFetch = globalThis.fetch;
  process.env.VF_GA4_NOTICE_SHA256 = noticeDigest;
  globalThis.fetch = async () => new Response(fixtureNotice);
  return () => {
    globalThis.fetch = oldFetch;
    if (old === undefined) delete process.env.VF_GA4_NOTICE_SHA256;
    else process.env.VF_GA4_NOTICE_SHA256 = old;
  };
}

test("GA script is not appended before explicit consent; revoke blocks calls", async () => {
  const originalId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
  const originalReady = process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = "G-ABC1234567";
  process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = "true";
  const restoreNotice = installNotice();
  const storage = new Map<string, string>();
  const sessions = new Map<string, string>();
  const removedCookies: string[] = [];
  let failWrite = false;
  let appended = 0;
  let removed = 0;
  let reloaded = 0;
  const mockWindow = {
    localStorage: {
      getItem(key: string) { return storage.get(key) ?? null; },
      setItem(key: string, value: string) { if (failWrite) throw Error("storage"); storage.set(key, value); },
      removeItem(key: string) { storage.delete(key); },
    },
    sessionStorage: {
      getItem(key: string) { return sessions.get(key) ?? null; },
      setItem(key: string, value: string) { sessions.set(key, value); },
      removeItem(key: string) { sessions.delete(key); },
    },
    location: { hostname: "vinfastvancanh.vn", reload() { reloaded++; } },
    dataLayer: [] as unknown[],
  };
  const globals = globalThis as unknown as Record<string, unknown>;
  const saved = { window: globals.window, document: globals.document, location: globals.location };
  globals.window = mockWindow;
  globals.location = { search: "?utm_source=zalo&utm_medium=messaging&utm_campaign=bang_gia&utm_content=tu_van&phone=PRIVATE" };
  globals.document = {
    querySelector() { return null; },
    createElement() { return {}; },
    head: { appendChild() { appended++; } },
    getElementById() { return { remove() { removed++; } }; },
    set cookie(v: string) { removedCookies.push(v); },
  };
  try {
    const ga = loadAnalyticsFixture();
    assert.equal(ga.saveConsent("granted"), false);
    assert.equal(await ga.verifyAnalyticsNotice(), true);
    for (const scope of [undefined, "G-OTHER12345:" + noticeDigest, "G-ABC1234567:" + "f".repeat(64)]) {
      storage.set(ga.CONSENT_KEY, JSON.stringify({choice: "granted", recordedAt: Date.now(), scope}));
      assert.equal(ga.currentConsent(), null);
    }
    storage.set("vf-analytics-consent-v1", "granted");
    assert.equal(ga.currentConsent(), null);
    ga.startAnalytics();
    ga.sendMarketingEvent("generate_lead", "landing");
    assert.equal(appended, 0);
    assert.equal(mockWindow.dataLayer.length, 0);
    storage.set("vf-analytics-consent-v1", "denied");
    assert.equal(ga.currentConsent(), "denied");
    assert.equal(ga.saveConsent("granted"), true);
    assert.equal(ga.currentConsent(), "granted");
    assert.equal(storage.has("vf-analytics-consent-v1"), false);
    assert.ok(ga.consentExpiresAt()! > Date.now());
    ga.startAnalytics();
    assert.equal(appended, 1);
    ga.sendMarketingEvent("phone_click", "article");
    const calls = mockWindow.dataLayer.map(item => Array.from(item as ArrayLike<unknown>));
    const config = calls.find(call => call[0] === "config");
    assert.ok(config);
    const fields = config[2] as Record<string, unknown>;
    assert.equal(fields.cookie_update, false);
    assert.equal(fields.cookie_domain, "none");
    assert.equal(fields.cookie_path, "/");
    assert.ok(Number(fields.cookie_expires) > 0 && Number(fields.cookie_expires) <= 7776000);
    const event = calls.find(call => call[0] === "event");
    assert.ok(event);
    assert.equal(event[1], "phone_click");
    assert.deepEqual(event[2], {
      campaign_source: "zalo", campaign_medium: "messaging", campaign_name: "bang_gia", campaign_content: "tu_van",
      page_location: "https://vinfastvancanh.vn/", page_referrer: "", page_title: "VinFast Vân Canh", ignore_referrer: true,
      placement: "article", send_to: "G-ABC1234567",
    });
    assert.equal(ga.saveConsent("denied"), true);
    ga.stopAnalytics();
    assert.equal(removed, 1);
    assert.equal(reloaded, 1);
    assert.deepEqual(removedCookies, [
      "vfga_ga=; Max-Age=0; Path=/; SameSite=Lax; Secure",
      "vfga_ga=; Max-Age=0; Path=/; Domain=vinfastvancanh.vn; SameSite=Lax; Secure",
      "vfga_ga_ABC1234567=; Max-Age=0; Path=/; SameSite=Lax; Secure",
      "vfga_ga_ABC1234567=; Max-Age=0; Path=/; Domain=vinfastvancanh.vn; SameSite=Lax; Secure",
    ]);
    const lastLength = mockWindow.dataLayer.length;
    ga.sendMarketingEvent("generate_lead", "landing");
    assert.equal(mockWindow.dataLayer.length, lastLength);
    assert.equal((mockWindow as unknown as Record<string, unknown>)["ga-disable-G-ABC1234567"], true);
    // Failed persistence cannot resurrect the prior grant in this page,
    // and a fresh valid grant after previous vendor code requires reload.
    failWrite = true;
    assert.equal(ga.saveConsent("granted"), false);
    assert.equal(ga.currentConsent(), "denied");
    assert.equal(storage.has(ga.CONSENT_KEY), false);
    ga.startAnalytics();
    assert.equal(appended, 1);
    failWrite = false;
    assert.equal(ga.saveConsent("granted"), true);
    ga.startAnalytics();
    assert.equal(appended, 1);
    assert.equal(reloaded, 2);
    // A failed denial in an otherwise granted state remains fail-closed.
    failWrite = true;
    assert.equal(ga.saveConsent("denied"), false);
    assert.equal(ga.currentConsent(), "denied");
    assert.equal(storage.has(ga.CONSENT_KEY), false);
    assert.equal(sessions.get("vf-analytics-denial-v2"), "denied");
  } finally {
    restoreNotice();
    Object.assign(globals, saved);
    if (originalId === undefined) delete process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
    else process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = originalId;
    if (originalReady === undefined) delete process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
    else process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = originalReady;
  }
});

test("expired grant disables the active tag before further custom events", async () => {
  const originalId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
  const originalReady = process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = "G-ABC1234567";
  process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = "true";
  const restoreNotice = installNotice();
  const storage = new Map<string, string>();
  let appended = 0;
  let removed = 0;
  const mockWindow = {
    localStorage: {
      getItem(key: string) { return storage.get(key) ?? null; },
      setItem(key: string, value: string) { storage.set(key, value); },
      removeItem(key: string) { storage.delete(key); },
    },
    location: { hostname: "test.local", reload() { assert.fail("do not reload during click"); } },
    dataLayer: [] as unknown[],
  };
  const globals = globalThis as unknown as Record<string, unknown>;
  const saved = { window: globals.window, document: globals.document, location: globals.location };
  globals.window = mockWindow;
  globals.location = { search: "" };
  globals.document = {
    querySelector() { return null; }, createElement() { return {}; },
    head: { appendChild() { appended++; } },
    getElementById() { return { remove() { removed++; } }; },
  };
  try {
    const ga = loadAnalyticsFixture();
    assert.equal(await ga.verifyAnalyticsNotice(), true);
    assert.equal(ga.saveConsent("granted"), true);
    ga.startAnalytics();
    assert.equal(appended, 1);
    const before = mockWindow.dataLayer.length;
    storage.set(ga.CONSENT_KEY, JSON.stringify({...JSON.parse(storage.get(ga.CONSENT_KEY)!), recordedAt: Date.now() - CONSENT_MAX_AGE_MS}));
    assert.equal(ga.currentConsent(), null);
    ga.sendMarketingEvent("phone_click", "landing");
    assert.equal(mockWindow.dataLayer.length, before);
    assert.equal(removed, 1);
    assert.equal((mockWindow as unknown as Record<string, unknown>)["ga-disable-G-ABC1234567"], true);
  } finally {
    restoreNotice();
    Object.assign(globals, saved);
    if (originalId === undefined) delete process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
    else process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = originalId;
    if (originalReady === undefined) delete process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
    else process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = originalReady;
  }
});

test("privacy readiness false keeps integration disabled even with stored consent", async () => {
  const originalId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
  const originalReady = process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = "G-ABC1234567";
  process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = "false";
  const restoreNotice = installNotice();
  try {
    const ga = loadAnalyticsFixture();
    assert.equal(ga.gaMeasurementId, null);
    assert.equal(await ga.verifyAnalyticsNotice(), false);
  } finally {
    restoreNotice();
    if (originalId === undefined) delete process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
    else process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID = originalId;
    if (originalReady === undefined) delete process.env.NEXT_PUBLIC_GA4_PRIVACY_READY;
    else process.env.NEXT_PUBLIC_GA4_PRIVACY_READY = originalReady;
  }
});

