/**
 * Một lần: tạo inbox từ contact_submissions cũ (trước CP4).
 * pnpm exec tsx -r dotenv/config scripts/jobs/backfill-admin-notifications.ts
 */
import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { contactSubmissions } from "@/server/db/schema";
import { createContactAdminNotification } from "@/server/modules/notifications/repositories/admin-notification-inbox";

async function main() {
  const rows = await db.select().from(contactSubmissions).orderBy(contactSubmissions.createdAt);
  let created = 0;
  for (const row of rows) {
    await createContactAdminNotification({
      id: row.id,
      fullName: row.fullName,
      phone: row.phone,
      interestedModelName: row.interestedModelName,
      createdAt: row.createdAt,
    });
    created += 1;
  }
  console.log("backfill-admin-notifications", { scanned: rows.length, created });
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });