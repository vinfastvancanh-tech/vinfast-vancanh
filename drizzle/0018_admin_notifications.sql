CREATE TABLE IF NOT EXISTS "admin_notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "kind" text NOT NULL,
  "entity_id" uuid NOT NULL,
  "title" text NOT NULL,
  "body" text,
  "payload" jsonb NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "admin_notifications_kind_entity_uidx" ON "admin_notifications" USING btree ("kind","entity_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "admin_notifications_created_idx" ON "admin_notifications" USING btree ("created_at");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "admin_notification_reads" (
  "notification_id" uuid NOT NULL,
  "user_id" text NOT NULL,
  "read_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "admin_notification_reads_notification_id_user_id_pk" PRIMARY KEY("notification_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "admin_notification_reads" ADD CONSTRAINT "admin_notification_reads_notification_id_admin_notifications_id_fk" FOREIGN KEY ("notification_id") REFERENCES "public"."admin_notifications"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "admin_notification_reads_user_idx" ON "admin_notification_reads" USING btree ("user_id");