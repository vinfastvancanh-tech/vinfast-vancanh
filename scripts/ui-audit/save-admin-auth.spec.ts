import { test as setup } from "@playwright/test";
import fs from "fs";
import path from "path";

const authFile = path.join(
  process.cwd(),
  "docs/ui-audit/.auth/admin.json",
);

setup("save admin session", async ({ page }) => {
  const email =
    process.env.SEED_ADMIN_EMAIL ?? "admin@vinfast-vancanh.local";
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) throw new Error("Set SEED_ADMIN_PASSWORD");

  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: /đăng nhập/i }).click();
  await page.waitForURL(/\/admin/, { timeout: 30_000 });

  await page.context().storageState({ path: authFile });
});