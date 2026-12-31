// Run against a disposable local app with the Evo fixture. No submissions.
// VF_SYNTHETIC_CONVERSION=1 node tests/vehicle-motion.e2e.mjs
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

assert.equal(process.env.VF_SYNTHETIC_CONVERSION, "1", "Isolated fixture required");
const origin = "http://127.0.0.1:3371";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const mobile of [true, false]) {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        isMobile: mobile, hasTouch: mobile, reducedMotion, serviceWorkers: "block",
      });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error" && /hydrat|server rendered|didn't match/i.test(message.text())) {
          errors.push(message.text());
        }
      });
      await page.route("**/*", route => {
        const request = route.request();
        if (new URL(request.url()).origin !== origin || request.method() !== "GET") return route.abort();
        return route.continue();
      });
      console.log("Checking", mobile ? "mobile" : "desktop", reducedMotion);
      const response = await page.goto(origin + "/xe/evo", {
        waitUntil: "domcontentloaded", timeout: 90000,
      });
      assert.equal(response.status(), 200);
      const form = page.locator("#lead-pdp-footer-form");
      await expect(form.locator('[type="submit"]')).toBeEnabled({ timeout: 25000 });
      const heading = form.getByRole("heading", { name: "Đăng ký tư vấn" });
      // Offscreen content must already be readable when motion is reduced.
      if (reducedMotion === "reduce") {
        await expect(heading.locator("..")).toHaveCSS("opacity", "1");
        await expect(heading.locator("..")).toHaveCSS("transform", "none");
        await expect.poll(() => page.locator("[data-ebike-pdp-section] [style]").evaluateAll(
          nodes => nodes.filter(node => node.style.opacity === "0").length,
        )).toBe(0);
      }
      if (mobile) {
        await page.getByRole("button", { name: "Mở menu" }).tap();
        await page.getByRole("dialog").getByRole("button", { name: "Đăng ký tư vấn" }).tap();
      } else {
        await page.locator('header a[href="#lead-pdp-footer-wrapper"]:visible').first().click();
      }
      await expect(page).toHaveURL(origin + "/xe/evo#lead-pdp-footer-wrapper");
      await expect(heading).toBeInViewport();
      await expect(heading.locator("..")).toHaveCSS("opacity", "1");
      await expect(form.locator("div").filter({ has: page.locator('[name="fullName"]') }).first())
        .toHaveCSS("opacity", "1");
      const name = form.locator('[name="fullName"]');
      await name.fill("Fixture");
      await form.locator('[name="consent"]').check();
      await expect(name).toHaveValue("Fixture");
      assert.deepEqual(errors, []);
      console.log("PASS", mobile ? "mobile" : "desktop", reducedMotion);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
