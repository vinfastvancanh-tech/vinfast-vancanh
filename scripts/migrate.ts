import fs from "fs";
import path from "path";
import { config } from "dotenv";

config({ path: ".env" });

import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

/** SQL tay trong drizzle/ (không có trong meta journal) — áp dụng nếu thiếu bảng. */
async function applySupplementalContactEmail(pool: Pool) {
  const table = await pool.query(
    "SELECT to_regclass('public.contact_submissions') AS reg",
  );
  if (!table.rows[0]?.reg) return;
  const reg = await pool.query(
    "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'contact_submissions' AND column_name = 'email'",
  );
  if (reg.rows.length > 0) return;
  const file = path.join("drizzle", "0006_contact_submission_email.sql");
  const sql = fs.readFileSync(file, "utf8");
  await pool.query(sql);
  console.log("Applied supplemental", file);
}

async function applySupplementalLandingSettings(pool: Pool) {
  const reg = await pool.query(
    "SELECT to_regclass('public.landing_settings') AS reg",
  );
  if (reg.rows[0]?.reg) return;
  const file = path.join("drizzle", "0014_landing_settings.sql");
  const sql = fs.readFileSync(file, "utf8");
  await pool.query(sql);
  console.log("Applied supplemental", file);
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL required");
  const pool = new Pool({ connectionString: url });
  const db = drizzle(pool);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await applySupplementalContactEmail(pool);
  await applySupplementalLandingSettings(pool);
  await pool.end();
  console.log("Migrations applied.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});