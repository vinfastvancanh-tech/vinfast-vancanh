export const MARKETING_EVENTS = [
  "generate_lead", "phone_click", "zalo_click", "maps_click",
  "vehicle_detail_click", "consultation_click",
] as const;
export type MarketingEvent = typeof MARKETING_EVENTS[number];
export type MarketingPlacement = "landing" | "vehicle_detail" | "article";
export type AnalyticsConsent = "granted" | "denied";
export const CONSENT_KEY = "vf-analytics-consent-v2";
const LEGACY_CONSENT_KEY = "vf-analytics-consent-v1";
const SESSION_DENIAL_KEY = "vf-analytics-denial-v2";
export const CONSENT_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const CANONICAL_URL = "https://vinfastvancanh.vn/";

export function validatedMeasurementId(value?: string): string | null {
  return typeof value === "string" && /^G-[A-Z0-9]{6,20}$/.test(value) ? value : null;
}

// The second switch is deliberately required: the property owner must first
// disable enhanced measurement, advertising and automatic user-data collection.
const noticeDigest = process.env.VF_GA4_NOTICE_SHA256 ?? "";
export const gaNoticeHref = /^[a-f0-9]{64}$/.test(noticeDigest)
  ? "/ga4-privacy.txt?v=" + noticeDigest : null;
export const gaMeasurementId = gaNoticeHref && process.env.NEXT_PUBLIC_GA4_PRIVACY_READY === "true"
  ? validatedMeasurementId(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID) : null;
const consentScope = gaMeasurementId ? gaMeasurementId + ":" + noticeDigest : null;
let noticeVerified = false;
let noticeCheck: Promise<boolean> | undefined;

async function verifyNotice(): Promise<boolean> {
  if (!gaMeasurementId || !gaNoticeHref) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(gaNoticeHref, {
      signal: controller.signal,
      mode: "same-origin", credentials: "omit", redirect: "error",
      referrerPolicy: "no-referrer", cache: "no-store",
    });
    if (response.status !== 200 || !/^text\/plain(?:;|$)/i.test(response.headers.get("content-type") ?? "")) return false;
    const bytes = await crypto.subtle.digest("SHA-256", await response.arrayBuffer());
    const actual = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
    return actual === noticeDigest;
  } catch { return false; }
  finally { clearTimeout(timer); }
}

// One first-party check per document, including React Strict Mode remounts.
export function verifyAnalyticsNotice(): Promise<boolean> {
  return noticeCheck ??= verifyNotice().then(ok => { noticeVerified = ok; return ok; });
}

const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const allowedCampaigns = [
  ["facebook", "organic_social", "thuong_hieu", "fanpage"],
  ["facebook", "organic_social", "bang_gia", "bai_dang"],
  ["tiktok", "organic_social", "thuong_hieu", "bio"],
  ["tiktok", "organic_social", "tu_van", "clip"],
  ["google", "organic", "local_seo", "gbp_post"],
  ["zalo", "messaging", "bang_gia", "tu_van"],
] as const;

// Exact published combinations only. Never transmit the raw query string.
export function approvedCampaign(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const values = campaignKeys.map(key => params.getAll(key));
  if (values.some(v => v.length !== 1)) return {};
  const match = allowedCampaigns.find(c => c.every((v, i) => v === values[i][0]));
  return match ? {
    campaign_source: match[0], campaign_medium: match[1],
    campaign_name: match[2], campaign_content: match[3],
  } : {};
}

export function marketingPayload(event: unknown, placement?: unknown) {
  if (!MARKETING_EVENTS.includes(event as MarketingEvent)) return null;
  return {
    event: event as MarketingEvent,
    ...(placement === "landing" || placement === "vehicle_detail" || placement === "article"
      ? { placement } : {}),
  };
}

const safePageContext = {
  page_location: CANONICAL_URL,
  page_referrer: "",
  page_title: "VinFast Vân Canh",
  ignore_referrer: true,
} as const;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};
let initialized = false;
let requireReload = false;
let campaign: Record<string, string> = {};

type ConsentRecord = { choice: AnalyticsConsent; recordedAt: number; scope?: string };
let denyInThisPage = false;

// Accept only a timestamped, current-version choice. An old untimed grant
// must never silently authorize another collection period.
export function parseConsentRecord(raw: string | null, now = Date.now()): ConsentRecord | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as ConsentRecord;
    if (!v || (v.choice !== "granted" && v.choice !== "denied") ||
        !Number.isSafeInteger(v.recordedAt) || v.recordedAt <= 0 ||
        v.recordedAt > now || now - v.recordedAt >= CONSENT_MAX_AGE_MS) return null;
    return v;
  } catch { return null; }
}

function consentRecord(): ConsentRecord | null {
  if (typeof window === "undefined" || denyInThisPage) return null;
  try {
    if (window.sessionStorage?.getItem(SESSION_DENIAL_KEY) === "denied") return null;
    const record = parseConsentRecord(window.localStorage.getItem(CONSENT_KEY));
    // Keep denials. A new notice or destination always requires a new grant.
    if (record?.choice === "granted" && (!consentScope || record.scope !== consentScope)) return null;
    return record;
  } catch { return null; }
}

export function currentConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;
  if (denyInThisPage) return "denied";
  try {
    if (window.sessionStorage?.getItem(SESSION_DENIAL_KEY) === "denied") return "denied";
    const v = consentRecord();
    if (v) return v.choice;
    // Legacy denial is respected; legacy grants require a fresh choice.
    return window.localStorage.getItem(LEGACY_CONSENT_KEY) === "denied" ? "denied" : null;
  } catch { return null; }
}

// Earliest point when a currently accepted grant can expire.
export function consentExpiresAt(): number | null {
  const record = consentRecord();
  return record ? record.recordedAt + CONSENT_MAX_AGE_MS : null;
}

export function saveConsent(choice: AnalyticsConsent): boolean {
  if (typeof window === "undefined" || (choice === "granted" && !noticeVerified)) return false;
  try {
    const raw = JSON.stringify({ choice, recordedAt: Date.now(),
      ...(choice === "granted" ? { scope: consentScope } : {}) });
    window.localStorage.setItem(CONSENT_KEY, raw);
    if (window.localStorage.getItem(CONSENT_KEY) !== raw) throw new Error("Consent write not retained");
    try { window.localStorage.removeItem(LEGACY_CONSENT_KEY); } catch { /* ignored */ }
    try { window.sessionStorage?.removeItem(SESSION_DENIAL_KEY); } catch { /* ignored */ }
    denyInThisPage = false;
    // If the session denial cannot be cleared, stay closed rather than claim success.
    if (currentConsent() !== choice) throw new Error("Consent readback mismatch");
    return true;
  } catch {
    // Do not continue collecting from an older grant if persistence fails.
    denyInThisPage = true;
    try { window.sessionStorage?.setItem(SESSION_DENIAL_KEY, "denied"); } catch { /* current tab only */ }
    // Remove the stale grant where possible. A failed write still cannot
    // guarantee cross-tab revocation, so the caller must show an error.
    try { window.localStorage.removeItem(CONSENT_KEY); } catch { /* ignored */ }
    return false;
  }
}

// Only our explicitly named first-party Analytics cookies. Do not touch
// unprefixed cookies, admin sessions, other tags or other website storage.
function expireOwnAnalyticsCookies(id: string) {
  const names = ["vfga_ga", `vfga_ga_${id.slice(2)}`];
  for (const name of names) {
    try {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
      if (window.location.hostname === "vinfastvancanh.vn") {
        // Also clear cookies created by the previous automatic domain setting.
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=vinfastvancanh.vn; SameSite=Lax; Secure`;
      }
    } catch { /* browser cookie controls may prevent deletion */ }
  }
}

export function startAnalytics() {
  const id = gaMeasurementId;
  if (typeof window === "undefined" || !id || !noticeVerified || currentConsent() !== "granted" || initialized) return;
  const expiresAt = consentExpiresAt();
  if (!expiresAt || expiresAt <= Date.now()) return;
  // After a failed persistence/revocation that could not reload, the old
  // vendor code might still run. A new explicit grant starts on a fresh page.
  if (requireReload) { window.location.reload(); return; }
  const target = window as unknown as AnalyticsWindow;
  // Do not install a second vendor tag if an existing integration was added.
  if (target.gtag || document.querySelector("script[src*='googletagmanager.com']")) return;
  initialized = true;
  campaign = {
    campaign_source: "(not set)", campaign_medium: "(not set)",
    campaign_name: "(not set)", campaign_content: "(not set)",
    ...approvedCampaign(location.search),
  };
  target[`ga-disable-${id}`] = false;
  // No pre-consent events are replayed.
  target.dataLayer = [];
  target.gtag = function () { target.dataLayer!.push(arguments); };
  target.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  target.gtag("js", new Date());
  target.gtag("config", id, {
    send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_prefix: "vfga", cookie_expires: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
    cookie_update: false, cookie_domain: "none", cookie_path: "/",
    cookie_flags: "SameSite=Lax;Secure",
    ...safePageContext, ...campaign,
  });
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  script.id = "vf-opt-in-ga4";
  document.head.appendChild(script);
}

export function stopAnalytics(reload = true) {
  if (!gaMeasurementId || typeof window === "undefined") return;
  const target = window as unknown as AnalyticsWindow;
  target[`ga-disable-${gaMeasurementId}`] = true;
  expireOwnAnalyticsCookies(gaMeasurementId);
  if (!initialized) return;
  document.getElementById("vf-opt-in-ga4")?.remove();
  // The loaded vendor script cannot be unexecuted. Reload after setting the
  // vendor's opt-out flag; no tag is loaded again with stored denied consent.
  initialized = false;
  requireReload = true;
  campaign = {};
  if (reload) window.location.reload();
}

export function sendMarketingEvent(event: MarketingEvent, placement?: MarketingPlacement) {
  const clean = marketingPayload(event, placement);
  if (!clean || typeof window === "undefined") return;
  const target = window as unknown as AnalyticsWindow;
  // Never enqueue clicks (including in a third-party dataLayer) when disabled.
  if (!gaMeasurementId || !initialized) return;
  if (currentConsent() !== "granted") { stopAnalytics(false); return; }
  try {
    target.gtag?.("event", clean.event, {
      ...safePageContext, ...campaign,
      ...(clean.placement ? { placement: clean.placement } : {}),
      send_to: gaMeasurementId,
    });
  } catch {
    // A vendor failure must not interrupt a confirmed lead's success/reset UI.
    stopAnalytics(false);
  }
}
