CREATE TABLE IF NOT EXISTS "cloud_backup_jobs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "kind" text NOT NULL,
  "object_key" text NOT NULL,
  "db_slot" integer,
  "status" text DEFAULT 'pending' NOT NULL,
  "attempt_count" integer DEFAULT 0 NOT NULL,
  "last_error" text,
  "last_queued_at" timestamp,
  "completed_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "cloud_backup_jobs_kind_object_key_uidx" ON "cloud_backup_jobs" USING btree ("kind","object_key");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "cloud_backup_jobs_status_updated_idx" ON "cloud_backup_jobs" USING btree ("status","updated_at");