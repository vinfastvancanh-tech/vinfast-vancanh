CREATE TABLE "vehicle_pdp_specs_meta" (
	"vehicle_id" uuid PRIMARY KEY NOT NULL,
	"section_title" text NOT NULL,
	"subtitle" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_spec_groups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" uuid NOT NULL,
	"title" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_spec_rows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_spec_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" uuid NOT NULL,
	"body" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_specs_meta" ADD CONSTRAINT "vehicle_pdp_specs_meta_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_spec_groups" ADD CONSTRAINT "vehicle_spec_groups_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_spec_rows" ADD CONSTRAINT "vehicle_spec_rows_group_id_vehicle_spec_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."vehicle_spec_groups"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_spec_notes" ADD CONSTRAINT "vehicle_spec_notes_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "vehicle_spec_groups_vehicle_id_idx" ON "vehicle_spec_groups" ("vehicle_id");
--> statement-breakpoint
CREATE INDEX "vehicle_spec_rows_group_id_idx" ON "vehicle_spec_rows" ("group_id");
--> statement-breakpoint
CREATE INDEX "vehicle_spec_notes_vehicle_id_idx" ON "vehicle_spec_notes" ("vehicle_id");