import { Queue } from "bullmq";
import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { cloudBackupJobs } from "@/server/db/schema";
import { getRedisConnection } from "@/server/queue/connection";
import {
  QUEUE_CLOUD_BACKUP,
  type CloudBackupJobData,
} from "@/server/queue/names";

let cloudQueue: Queue<CloudBackupJobData> | null = null;

function getCloudBackupQueue(): Queue<CloudBackupJobData> {
  cloudQueue ??= new Queue<CloudBackupJobData>(QUEUE_CLOUD_BACKUP, {
    connection: getRedisConnection(),
    defaultJobOptions: {
      attempts: Number(process.env.CLOUD_BACKUP_JOB_ATTEMPTS ?? "5"),
      backoff: {
        type: "exponential",
        delay: Number(process.env.CLOUD_BACKUP_BACKOFF_MS ?? "60000"),
      },
      removeOnComplete: 200,
      removeOnFail: 500,
    },
  });
  return cloudQueue;
}

/** Đẩy một bản ghi `cloud_backup_jobs` vào BullMQ (jobId = recordId). */
export async function pushCloudBackupJobToQueue(
  data: CloudBackupJobData,
): Promise<void> {
  const now = new Date();
  await db
    .update(cloudBackupJobs)
    .set({ lastQueuedAt: now, updatedAt: now })
    .where(eq(cloudBackupJobs.id, data.recordId));

  const queue = getCloudBackupQueue();
  const existing = await queue.getJob(data.recordId);
  if (existing) {
    const state = await existing.getState();
    if (state === "active" || state === "waiting" || state === "delayed") {
      return;
    }
    await existing.remove().catch(() => undefined);
  }

  await queue.add(`backup-${data.type}`, data, {
    jobId: data.recordId,
  });
}