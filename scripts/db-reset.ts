import { config } from "dotenv";
import { Pool } from "pg";
import { execSync } from "child_process";

config({ path: ".env" });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL required");

async function main() {
  const pool = new Pool({ connectionString: url });
  await pool.query("DROP SCHEMA IF EXISTS drizzle CASCADE");
  await pool.query("DROP SCHEMA public CASCADE");
  await pool.query("CREATE SCHEMA public");
  await pool.query("GRANT ALL ON SCHEMA public TO vinfast");
  await pool.query("GRANT ALL ON SCHEMA public TO public");
  await pool.end();
  console.log("Database cleared (public + drizzle).");
  execSync("pnpm db:migrate", { stdio: "inherit", env: process.env });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});