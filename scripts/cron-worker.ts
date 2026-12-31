import cron from "node-cron";
import { runDbBackupLocal } from "@/server/jobs/db-backup-local";
import { reconcileCloudBackupJobs } from "@/server/modules/backup/lib/cloud-backup-jobs";
import { purgeOrphanMediaUploads } from "@/server/modules/media/lib/media-registry";

const tz = process.env.CRON_TZ ?? "Asia/Ho_Chi_Minh";
const mediaSchedule = process.env.CRON_MEDIA_PURGE_SCHEDULE ?? "0 4 * * *";
const backupSchedule = process.env.CRON_DB_BACKUP_SCHEDULE ?? "0 3 * * *";
const cloudReconcileSchedule =
  process.env.CRON_CLOUD_BACKUP_RECONCILE_SCHEDULE ?? "0 5 * * *";

async function runMediaPurge() {
  const result = await purgeOrphanMediaUploads();
  console.log("[cron] media purge", result);
}

async function runBackup() {
  const result = await runDbBackupLocal();
  console.log("[cron] db backup (local + queue cloud)", result);
}

async function runCloudBackupReconcile() {
  const result = await reconcileCloudBackupJobs();
  console.log("[cron] cloud backup reconcile", result);
}

cron.schedule(
  backupSchedule,
  () => {
    void runBackup().catch((e) => console.error("[cron] db backup failed", e));
  },
  { timezone: tz },
);

cron.schedule(
  mediaSchedule,
  () => {
    void runMediaPurge().catch((e) => console.error("[cron] media purge failed", e));
  },
  { timezone: tz },
);

cron.schedule(
  cloudReconcileSchedule,
  () => {
    void runCloudBackupReconcile().catch((e) =>
      console.error("[cron] cloud backup reconcile failed", e),
    );
  },
  { timezone: tz },
);

console.log(`[cron] Worker started (tz=${tz})`);
console.log(`[cron] DB backup: ${backupSchedule}`);
console.log(`[cron] Media purge: ${mediaSchedule}`);
console.log(`[cron] Cloud backup reconcile: ${cloudReconcileSchedule}`);
console.log(
  "[cron] Upload Drive: `pnpm worker` xử lý queue (bản ghi trong `cloud_backup_jobs`)",
);

if (process.env.CRON_RUN_ON_START === "true") {
  void runBackup();
  void runMediaPurge();
  void runCloudBackupReconcile();
}