// Run only with the disposable local fixture (Evo, synthetic hotline,
// empty contact/rate-limit tables, CONTACT_RATE_LIMIT=3 and G-FAKE123456).
// Before starting this disposable app, supply a synthetic public/ga4-privacy.txt
// in its temporary project root. Never deploy or commit the synthetic notice.
// VF_SYNTHETIC_CONVERSION=1 node tests/mobile-conversion.e2e.mjs
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

assert.equal(process.env.VF_SYNTHETIC_CONVERSION, "1", "Isolated fixture required");
const origin = "http://127.0.0.1:3371";
const query = "?utm_source=facebook&utm_medium=organic_social&utm_campaign=thuong_hieu&utm_content=fanpage&name=SYNTHETIC_QUERY";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  serviceWorkers: "block",
});
page.setDefaultTimeout(10000);
const errors = [];
const external = [];
const posts = [];
let interrupt = false;
page.on("pageerror", e => errors.push(e.message));
await page.context().route("**/*", async route => {
  const req = route.request();
  const url = new URL(req.url());
  if (url.origin !== origin) {
    external.push([req.url(), (await req.allHeaders()).referer || ""]);
    return route.abort();
  }
  if (req.method() === "POST" && req.headers()["next-action"]) {
    posts.push(url.pathname);
    if (interrupt) return route.abort("internetdisconnected");
  }
  return route.continue();
});
await page.addInitScript(() => {
  // Exercise the click handlers without opening a phone app or leaving the fixture.
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (link && (link.protocol === "tel:" || link.hostname === "www.google.com")) {
      event.preventDefault();
    }
  }, true);
});
const btn = name => page.getByRole("button", { name, exact: true }).first();
const events = () => page.evaluate(() =>
  (window.dataLayer || []).filter(x => x[0] === "event").map(x => [x[1], x[2].placement]));
const tagRequests = () => external.filter(([url]) => /googletagmanager|google-analytics/.test(url)).length;
const deviceId = () => page.evaluate(() => localStorage.getItem("vf_device_id"));
const form = page.locator("form[data-lead-position]");
const submit = form.locator('button[type="submit"]');
const name = form.locator('[name="fullName"]');
const phone = form.locator('[name="phone"]');
const consent = form.locator('[name="consent"]');
const vehicle = form.getByRole("combobox");
const waitForForm = async () => {
  await expect.poll(async () => {
    const box = await name.boundingBox();
    return box && box.y >= 70 && box.y < 500;
  }).toBe(true);
};
const menu = async label => {
  await btn("Mở menu").tap();
  await btn(label).tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
};
async function fill() {
  await name.fill("SYNTHETIC_PERSON");
  await phone.fill("0900000001");
  await form.locator('[name="email"]').fill("synthetic@example.invalid");
}
try {
  await page.goto(origin + "/" + query);
  await expect(btn("Không đồng ý")).toBeVisible();
  await expect(page.locator('#lienhe a[href="tel:0900000000"]')).toHaveCount(1);
  assert.equal(await deviceId(), null);
  await menu("Liên hệ");
  await expect(page).toHaveURL(/#lienhe$/);
  const hotline = page.locator('#lienhe a[href^="tel:"]');
  await hotline.tap();
  assert.equal(tagRequests(), 0);
  assert.deepEqual(await events(), []);
  await btn("Không đồng ý").tap();
  await hotline.tap();
  assert.equal(tagRequests(), 0);
  assert.deepEqual(await events(), []);
  await expect.poll(() => external.some(([url]) => url.includes("maps.google.com"))).toBe(true);
  assert.ok(external.every(([, ref]) => !ref.includes("SYNTHETIC_QUERY")));
  console.log("PASS no pre-consent or denied events, no device ID or raw Maps referrer");
  await btn("Tùy chọn đo lường website").tap();
  await btn("Đồng ý đo lường").tap();
  await expect.poll(tagRequests).toBe(1);
  assert.deepEqual(await events(), []);
  await hotline.tap();
  const maps = page.locator('#lienhe a[href*="/maps/place/"]');
  await expect(maps).toHaveAttribute("href", /21\.0348508.*105\.737097/);
  await maps.tap();
  await menu("Đăng ký lái thử");
  await waitForForm();
  assert.deepEqual(await events(), [
    ["phone_click","landing"], ["maps_click","landing"], ["consultation_click","landing"],
  ]);
  console.log("PASS mobile contact, phone, Maps place, test ride and no event replay");
  await btn("Xem nhanh VinFast Evo").tap();
  await page.getByRole("link", { name: "Tư vấn mẫu xe này" }).tap();
  await expect(vehicle).toHaveText("Evo");
  await waitForForm();
  await page.locator("article").filter({hasText:"Test"}).getByRole("link", {name:"Tư vấn", exact:true}).first().tap();
  await expect(vehicle).toHaveText("Test");
  await waitForForm();
  console.log("PASS quick view and catalog keep the chosen vehicle");
  await fill();
  await form.locator("textarea").fill("SYNTHETIC_NOTE");
  await submit.tap();
  await expect(form.getByText("Vui lòng đồng ý để đại lý liên hệ tư vấn.")).toBeVisible();
  assert.equal(posts.length, 0);
  assert.equal(await deviceId(), null);
  await consent.check();
  interrupt = true;
  await submit.tap();
  await expect(page.getByText("Không gửi được yêu cầu. Thử lại hoặc gọi hotline đại lý.")).toBeVisible();
  await expect(name).toHaveValue("SYNTHETIC_PERSON");
  await expect(consent).toBeChecked();
  await expect(submit).toBeEnabled();
  assert.equal(posts.length, 1);
  assert.equal((await events()).filter(x => x[0] === "generate_lead").length, 0);
  interrupt = false;
  await submit.tap();
  await expect(name).toHaveValue("",{timeout:15000});
  await expect(consent).not.toBeChecked();
  await expect(vehicle).toHaveText("Chưa chọn mẫu xe");
  assert.equal(posts.length, 2);
  assert.deepEqual((await events()).filter(x=>x[0]==="generate_lead"),[["generate_lead","landing"]]);
  console.log("PASS form consent, offline retention, retry, reset, one confirmed lead");
  await page.getByRole("link",{name:"Xem chi tiết VinFast Evo"}).tap();
  await expect(page).toHaveURL(origin + "/xe/evo");
  await expect(form).toHaveAttribute("data-model-name","Evo");
  await menu("Đăng ký tư vấn");
  await waitForForm();
  await fill();
  await consent.check();
  await submit.tap();
  await expect(name).toHaveValue("", {timeout:15000});
  await page.locator('footer a[href="tel:0900000000"]').first().tap();
  assert.deepEqual((await events()).slice(-4), [
    ["vehicle_detail_click","landing"], ["consultation_click","vehicle_detail"],
    ["generate_lead","vehicle_detail"], ["phone_click","vehicle_detail"],
  ]);
  const layer = await page.evaluate(() => Array.from(window.dataLayer, a => Array.from(a)));
  assert.doesNotMatch(JSON.stringify(layer), /SYNTHETIC|example\.invalid|090000000|utm_source|vf_device_id|\/xe\/evo/i);
  for (const [, , payload] of layer.filter(a => a[0] === "event")) {
    assert.equal(payload.campaign_source, "facebook");
    assert.equal(payload.campaign_medium, "organic_social");
    assert.equal(payload.campaign_name, "thuong_hieu");
    assert.equal(payload.campaign_content, "fanpage");
  }
  console.log("PASS product navigation, locked model, hotline, campaign and redaction");
  await btn("Tùy chọn đo lường website").tap();
  await Promise.all([page.waitForEvent("load"), btn("Không đồng ý").tap()]);
  await expect(submit).toBeEnabled();
  await expect(page.locator("#vf-opt-in-ga4")).toHaveCount(0);
  assert.equal(tagRequests(), 1);
  await page.addInitScript(() => {
    for (const key of ["getItem", "setItem"]) {
      const fn = Storage.prototype[key];
      Storage.prototype[key] = function (k, ...args) {
        if (k === "vf_device_id") throw new DOMException("Blocked", "SecurityError");
        return fn.call(this, k, ...args);
      };
    }
  });
  await page.goto(origin + "/xe/evo");
  await expect(submit).toBeEnabled();
  await fill();
  await consent.check();
  await submit.tap();
  await expect(name).toHaveValue("");
  assert.deepEqual(await events(), []);
  assert.equal(tagRequests(), 1);
  assert.deepEqual(errors, []);
  console.log("PASS revoke, reload, blocked storage and independent contact consent");
  await fill();
  await consent.check();
  await submit.tap();
  await expect(page.getByText("Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.")).toBeVisible();
  await expect(name).toHaveValue("SYNTHETIC_PERSON");
  await expect(submit).toBeEnabled();
  assert.deepEqual(await events(), []);
  assert.equal(posts.length, 5);
  assert.deepEqual(errors, []);
  console.log("PASS rejected submission retains input and permits retry");
} finally {
  await browser.close();
}
