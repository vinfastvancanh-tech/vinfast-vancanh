CREATE TABLE "vehicle_pdp_highlights_meta" (
	"vehicle_id" uuid PRIMARY KEY NOT NULL,
	"section_title" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicle_pdp_highlight_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vehicle_id" uuid NOT NULL,
	"description" text NOT NULL,
	"image_desktop_src" text NOT NULL,
	"image_mobile_src" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_highlights_meta" ADD CONSTRAINT "vehicle_pdp_highlights_meta_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vehicle_pdp_highlight_slides" ADD CONSTRAINT "vehicle_pdp_highlight_slides_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "vehicle_pdp_highlight_slides_vehicle_id_idx" ON "vehicle_pdp_highlight_slides" ("vehicle_id");