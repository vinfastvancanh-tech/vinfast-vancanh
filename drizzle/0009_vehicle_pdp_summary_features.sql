CREATE TABLE "vehicle_pdp_summary_meta" (
	"vehicle_id" uuid PRIMARY KEY NOT NULL,
	"battery_badge" text DEFAULT 'swap' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_pdp_key_features" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" uuid NOT NULL,
	"sort_order" integer NOT NULL,
	"title" text NOT NULL,
	"value" text NOT NULL,
	"unit" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_pdp_features_meta" (
	"vehicle_id" uuid PRIMARY KEY NOT NULL,
	"section_label" text NOT NULL,
	"headline" text NOT NULL,
	"stage_image_desktop_src" text NOT NULL,
	"stage_image_mobile_src" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_pdp_feature_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" uuid NOT NULL,
	"icon_key" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"sort_order" integer NOT NULL,
	"is_highlighted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_summary_meta" ADD CONSTRAINT "vehicle_pdp_summary_meta_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_key_features" ADD CONSTRAINT "vehicle_pdp_key_features_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_features_meta" ADD CONSTRAINT "vehicle_pdp_features_meta_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_feature_items" ADD CONSTRAINT "vehicle_pdp_feature_items_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "vehicle_pdp_key_features_vehicle_id_idx" ON "vehicle_pdp_key_features" ("vehicle_id");
--> statement-breakpoint
CREATE INDEX "vehicle_pdp_feature_items_vehicle_id_idx" ON "vehicle_pdp_feature_items" ("vehicle_id");