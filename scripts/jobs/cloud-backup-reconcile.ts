import { reconcileCloudBackupJobs } from "@/server/modules/backup/lib/cloud-backup-jobs";

reconcileCloudBackupJobs()
  .then((r) => {
    console.log("cloud-backup-reconcile", r);
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });