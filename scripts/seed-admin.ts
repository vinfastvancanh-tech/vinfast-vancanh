import { auth } from "../src/server/auth";
import { pool } from "../src/server/db/client";

export async function seedAdminUser(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@vinfast-vancanh.local";
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) throw new Error("Set SEED_ADMIN_PASSWORD");
  const name = "Admin VinFast";

  try {
    await auth.api.signInEmail({ body: { email, password } });
    console.log("Admin already exists, updating role...");
  } catch {
    try {
      await auth.api.signUpEmail({ body: { email, password, name } });
      console.log("Created admin user.");
    } catch (e) {
      console.error(
        "Sign up failed. Set ALLOW_PUBLIC_SIGNUP=true once or fix credentials.",
        e,
      );
      throw e;
    }
  }

  await pool.query(`UPDATE "user" SET role = 'admin' WHERE email = $1`, [email]);
  console.log(`Admin ready: ${email}`);
}

async function main() {
  await seedAdminUser();
  await pool.end();
}

const isMain =
  typeof process.argv[1] === "string" &&
  process.argv[1].replace(/\\/g, "/").endsWith("/seed-admin.ts");

if (isMain) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}