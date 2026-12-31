import path from "path";
import { and, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/server/db/client";
import { cloudBackupJobs } from "@/server/db/schema";
import { isRcloneBackupEnabled } from "@/server/backup/rclone";
import {
  getLocalDbBackupDir,
  resolveLocalMediaFile,
} from "@/server/media/local-paths";
import { isStagingStorageKey } from "@/server/media/staging";
import type { CloudBackupJobData } from "@/server/queue/names";
import { pushCloudBackupJobToQueue } from "@/server/queue/cloud-backup-queue";

const INCOMPLETE_STATUSES = ["pending", "failed", "processing"] as const;

function staleProcessingMs(): number {
  return Number(process.env.CLOUD_BACKUP_STALE_PROCESSING_MS ?? String(2 * 60 * 60 * 1000));
}

export function cloudBackupPayloadFromRow(row: {
  id: string;
  kind: string;
  objectKey: string;
  dbSlot: number | null;
}): CloudBackupJobData {
  if (row.kind === "db-file") {
    return {
      type: "db-file",
      localFileName: row.objectKey,
      slot: row.dbSlot ?? 0,
      recordId: row.id,
    };
  }
  return {
    type: "media-file",
    storageKey: row.objectKey,
    recordId: row.id,
  };
}

async function touchLocalExists(kind: string, objectKey: string): Promise<boolean> {
  if (kind === "db-file") {
    const fs = await import("fs/promises");
    try {
      await fs.access(path.join(getLocalDbBackupDir(), objectKey));
      return true;
    } catch {
      return false;
    }
  }
  return Boolean(resolveLocalMediaFile(objectKey));
}

export async function registerMediaCloudBackupJob(
  storageKey: string,
): Promise<string | null> {
  if (isStagingStorageKey(storageKey)) return null;
  if (!isRcloneBackupEnabled()) return null;

  const now = new Date();
  const existing = await db.query.cloudBackupJobs.findFirst({
    where: and(
      eq(cloudBackupJobs.kind, "media-file"),
      eq(cloudBackupJobs.objectKey, storageKey),
    ),
  });
  if (existing?.status === "completed") {
    return existing.id;
  }

  let id = existing?.id;
  if (existing) {
    await db
      .update(cloudBackupJobs)
      .set({
        status: "pending",
        lastError: null,
        updatedAt: now,
      })
      .where(eq(cloudBackupJobs.id, existing.id));
  } else {
    const [row] = await db
      .insert(cloudBackupJobs)
      .values({
        kind: "media-file",
        objectKey: storageKey,
        status: "pending",
        updatedAt: now,
      })
      .returning({ id: cloudBackupJobs.id });
    id = row?.id;
  }
  if (!id) return null;

  await pushCloudBackupJobToQueue(cloudBackupPayloadFromRow({
    id,
    kind: "media-file",
    objectKey: storageKey,
    dbSlot: null,
  }));

  return id;
}

export async function registerDbCloudBackupJob(
  localFileName: string,
  slot: number,
): Promise<string | null> {
  if (!isRcloneBackupEnabled()) return null;

  const now = new Date();
  const [row] = await db
    .insert(cloudBackupJobs)
    .values({
      kind: "db-file",
      objectKey: localFileName,
      dbSlot: slot,
      status: "pending",
      completedAt: null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [cloudBackupJobs.kind, cloudBackupJobs.objectKey],
      set: {
        dbSlot: slot,
        status: "pending",
        completedAt: null,
        lastError: null,
        updatedAt: now,
      },
    })
    .returning({ id: cloudBackupJobs.id });

  const id = row.id;
  await pushCloudBackupJobToQueue(
    cloudBackupPayloadFromRow({
      id,
      kind: "db-file",
      objectKey: localFileName,
      dbSlot: slot,
    }),
  );
  return id;
}

export async function markCloudBackupProcessing(recordId: string): Promise<void> {
  await db
    .update(cloudBackupJobs)
    .set({ status: "processing", updatedAt: new Date() })
    .where(eq(cloudBackupJobs.id, recordId));
}

export async function markCloudBackupCompleted(recordId: string): Promise<void> {
  const now = new Date();
  await db
    .update(cloudBackupJobs)
    .set({
      status: "completed",
      completedAt: now,
      lastError: null,
      updatedAt: now,
    })
    .where(eq(cloudBackupJobs.id, recordId));
}

export async function recordCloudBackupAttemptFailure(
  recordId: string,
  err: unknown,
  isFinalAttempt: boolean,
): Promise<void> {
  const message = err instanceof Error ? err.message : String(err);
  const now = new Date();
  const row = await db.query.cloudBackupJobs.findFirst({
    where: eq(cloudBackupJobs.id, recordId),
  });
  if (!row) return;

  await db
    .update(cloudBackupJobs)
    .set({
      attemptCount: row.attemptCount + 1,
      lastError: message.slice(0, 4000),
      status: isFinalAttempt ? "failed" : "pending",
      updatedAt: now,
    })
    .where(eq(cloudBackupJobs.id, recordId));
}

export async function reconcileCloudBackupJobs(): Promise<{
  skipped?: boolean;
  incomplete?: number;
  enqueued?: number;
  resetStale?: number;
  missingLocal?: number;
}> {
  if (!isRcloneBackupEnabled()) {
    return { skipped: true };
  }

  const staleBefore = new Date(Date.now() - staleProcessingMs());
  const stale = await db
    .update(cloudBackupJobs)
    .set({ status: "pending", updatedAt: new Date() })
    .where(
      and(
        eq(cloudBackupJobs.status, "processing"),
        lt(cloudBackupJobs.updatedAt, staleBefore),
      ),
    )
    .returning({ id: cloudBackupJobs.id });

  const rows = await db
    .select()
    .from(cloudBackupJobs)
    .where(inArray(cloudBackupJobs.status, [...INCOMPLETE_STATUSES]));

  if (rows.length === 0) {
    console.log("[cloud-backup-reconcile] Không có job chưa xong — bỏ qua");
    return {
      resetStale: stale.length,
      incomplete: 0,
      enqueued: 0,
    };
  }

  let enqueued = 0;
  let missingLocal = 0;

  for (const row of rows) {
    const exists = await touchLocalExists(row.kind, row.objectKey);
    if (!exists) {
      missingLocal += 1;
      await db
        .update(cloudBackupJobs)
        .set({
          status: "failed",
          lastError: "Local file missing",
          updatedAt: new Date(),
        })
        .where(eq(cloudBackupJobs.id, row.id));
      continue;
    }

    if (row.kind === "media-file" && isStagingStorageKey(row.objectKey)) {
      continue;
    }

    try {
      await pushCloudBackupJobToQueue(cloudBackupPayloadFromRow(row));
      enqueued += 1;
    } catch (e) {
      console.warn("[cloud-backup-reconcile] enqueue failed", row.id, e);
    }
  }

  return {
    resetStale: stale.length,
    incomplete: rows.length,
    enqueued,
    missingLocal,
  };
}