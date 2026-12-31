import { Worker } from "bullmq";
import { processCloudBackupJob } from "@/server/jobs/cloud-backup-handlers";
import {
  markCloudBackupCompleted,
  markCloudBackupProcessing,
  recordCloudBackupAttemptFailure,
} from "@/server/modules/backup/lib/cloud-backup-jobs";
import { getRedisConnection, closeRedisConnection } from "@/server/queue/connection";
import {
  QUEUE_CLOUD_BACKUP,
  type CloudBackupJobData,
} from "@/server/queue/names";

const concurrency = Number(process.env.CLOUD_BACKUP_WORKER_CONCURRENCY ?? "2");

const worker = new Worker<CloudBackupJobData>(
  QUEUE_CLOUD_BACKUP,
  async (job) => {
    const recordId = job.data.recordId;
    await markCloudBackupProcessing(recordId);
    try {
      await processCloudBackupJob(job.data);
      await markCloudBackupCompleted(recordId);
    } catch (err) {
      const maxAttempts = job.opts.attempts ?? 1;
      const isFinal = job.attemptsMade >= maxAttempts;
      await recordCloudBackupAttemptFailure(recordId, err, isFinal);
      throw err;
    }
  },
  {
    connection: getRedisConnection(),
    concurrency,
  },
);

worker.on("completed", (job) => {
  console.log(`[worker] done ${job.id} (${job.name})`);
});

worker.on("failed", (job, err) => {
  console.error(`[worker] failed ${job?.id}`, err);
});

console.log(
  `[worker] Cloud backup worker started (queue=${QUEUE_CLOUD_BACKUP}, concurrency=${concurrency})`,
);

async function shutdown() {
  await worker.close();
  await closeRedisConnection();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());