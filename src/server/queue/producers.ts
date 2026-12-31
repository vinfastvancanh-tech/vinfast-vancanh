import {
  registerDbCloudBackupJob,
  registerMediaCloudBackupJob,
} from "@/server/modules/backup/lib/cloud-backup-jobs";

export { pushCloudBackupJobToQueue } from "@/server/queue/cloud-backup-queue";

export async function enqueueMediaCloudBackup(
  storageKey: string,
): Promise<void> {
  try {
    await registerMediaCloudBackupJob(storageKey);
  } catch (e) {
    console.warn("[queue] register media backup failed", e);
  }
}

export async function enqueueDbCloudBackup(
  localFileName: string,
  slot: number,
): Promise<void> {
  try {
    await registerDbCloudBackupJob(localFileName, slot);
  } catch (e) {
    console.warn("[queue] register db backup failed", e);
  }
}