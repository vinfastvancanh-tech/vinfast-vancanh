import path from "path";
import {
  rcloneCopyFileToRemote,
  isRcloneBackupEnabled,
} from "@/server/backup/rclone";
import {
  getLocalDbBackupDir,
  resolveLocalMediaFile,
} from "@/server/media/local-paths";
import { isStagingStorageKey } from "@/server/media/staging";
import type { CloudBackupJobData } from "@/server/queue/names";

function mediaRemotePrefix(): string {
  return (process.env.RCLONE_MEDIA_DEST?.trim() || "media").replace(/^\/+|\/+$/g, "");
}

function dbRemotePrefix(): string {
  return (process.env.RCLONE_DB_DEST?.trim() || "db").replace(/^\/+|\/+$/g, "");
}

export async function processCloudBackupJob(
  data: CloudBackupJobData,
): Promise<void> {
  if (!isRcloneBackupEnabled()) {
    console.warn("[cloud-backup] Skip: RCLONE_REMOTE not set");
    return;
  }

  if (data.type === "media-file") {
    if (isStagingStorageKey(data.storageKey)) {
      console.warn(
        "[cloud-backup] Skip staging media:",
        data.storageKey,
      );
      return;
    }
    const abs = resolveLocalMediaFile(data.storageKey);
    if (!abs) throw new Error(`Invalid storageKey: ${data.storageKey}`);
    const remotePath = path.posix.join(mediaRemotePrefix(), data.storageKey);
    await rcloneCopyFileToRemote(abs, remotePath);
    console.log(`[cloud-backup] media → ${remotePath}`);
    return;
  }

  const abs = path.join(getLocalDbBackupDir(), data.localFileName);
  const remotePath = path.posix.join(
    dbRemotePrefix(),
    data.localFileName,
  );
  await rcloneCopyFileToRemote(abs, remotePath);
  console.log(`[cloud-backup] db slot ${data.slot} → ${remotePath}`);
}