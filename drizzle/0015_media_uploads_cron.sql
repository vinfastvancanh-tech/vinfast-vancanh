CREATE TABLE IF NOT EXISTS "media_uploads" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "storage_key" text NOT NULL,
  "public_url" text NOT NULL,
  "scope" text NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "attached_entity_type" text,
  "attached_entity_id" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "attached_at" timestamp,
  "deleted_at" timestamp
);

CREATE INDEX IF NOT EXISTS "media_uploads_status_created_idx"
  ON "media_uploads" ("status", "created_at");

CREATE INDEX IF NOT EXISTS "media_uploads_public_url_idx"
  ON "media_uploads" ("public_url");

CREATE INDEX IF NOT EXISTS "media_uploads_storage_key_idx"
  ON "media_uploads" ("storage_key");

CREATE TABLE IF NOT EXISTS "cron_state" (
  "key" text PRIMARY KEY NOT NULL,
  "int_value" integer,
  "updated_at" timestamp NOT NULL DEFAULT now()
);

INSERT INTO "cron_state" ("key", "int_value")
VALUES ('db_backup_next_slot', 1)
ON CONFLICT ("key") DO NOTHING;