import { runDbBackupLocal } from "@/server/jobs/db-backup-local";

runDbBackupLocal()
  .then((r) => {
    console.log("db-backup", r);
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });