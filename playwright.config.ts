import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "scripts/ui-audit",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: process.env.APP_URL ?? "http://localhost:3000",
    locale: "vi-VN",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});