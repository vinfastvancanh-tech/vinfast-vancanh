ALTER TABLE "media_uploads" ADD COLUMN IF NOT EXISTS "media_type" text;

UPDATE "media_uploads" SET "media_type" = 'legacy' WHERE "media_type" IS NULL;

ALTER TABLE "media_uploads" ALTER COLUMN "media_type" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "media_uploads_storage_key_unique"
  ON "media_uploads" ("storage_key");

CREATE INDEX IF NOT EXISTS "media_uploads_media_type_idx"
  ON "media_uploads" ("media_type");