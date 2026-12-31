export const QUEUE_CLOUD_BACKUP = "cloud-backup";

export type MediaCloudBackupJob = {
  type: "media-file";
  storageKey: string;
  recordId: string;
};

export type DbCloudBackupJob = {
  type: "db-file";
  localFileName: string;
  slot: number;
  recordId: string;
};

export type CloudBackupJobData = MediaCloudBackupJob | DbCloudBackupJob;