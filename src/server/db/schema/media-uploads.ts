import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const mediaUploadStatuses = [
  "pending",
  "attached",
  "deleted",
] as const;
export type MediaUploadStatus = (typeof mediaUploadStatuses)[number];

export const mediaUploads = pgTable(
  "media_uploads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    storageKey: text("storage_key").notNull(),
    publicUrl: text("public_url").notNull(),
    scope: text("scope").notNull(),
    mediaType: text("media_type").notNull(),
    status: text("status").notNull().default("pending"),
    attachedEntityType: text("attached_entity_type"),
    attachedEntityId: text("attached_entity_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    attachedAt: timestamp("attached_at"),
    deletedAt: timestamp("deleted_at"),
  },
  (t) => [
    index("media_uploads_status_created_idx").on(t.status, t.createdAt),
    index("media_uploads_public_url_idx").on(t.publicUrl),
    index("media_uploads_storage_key_idx").on(t.storageKey),
  ],
);

export const cronState = pgTable("cron_state", {
  key: text("key").primaryKey(),
  intValue: integer("int_value"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});