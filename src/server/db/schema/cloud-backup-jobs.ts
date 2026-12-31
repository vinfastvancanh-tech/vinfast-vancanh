import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const cloudBackupJobStatuses = [
  "pending",
  "processing",
  "completed",
  "failed",
] as const;
export type CloudBackupJobStatus = (typeof cloudBackupJobStatuses)[number];

export const cloudBackupJobKinds = ["media-file", "db-file"] as const;
export type CloudBackupJobKind = (typeof cloudBackupJobKinds)[number];

export const cloudBackupJobs = pgTable(
  "cloud_backup_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    objectKey: text("object_key").notNull(),
    dbSlot: integer("db_slot"),
    status: text("status").notNull().default("pending"),
    attemptCount: integer("attempt_count").notNull().default(0),
    lastError: text("last_error"),
    lastQueuedAt: timestamp("last_queued_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("cloud_backup_jobs_kind_object_key_uidx").on(t.kind, t.objectKey),
    index("cloud_backup_jobs_status_updated_idx").on(t.status, t.updatedAt),
  ],
);