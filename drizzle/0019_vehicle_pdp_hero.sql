CREATE TABLE IF NOT EXISTS "vehicle_pdp_hero_meta" (
  "vehicle_id" uuid PRIMARY KEY NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "tagline" text,
  "logo_image_src" text,
  "vehicle_image_src" text NOT NULL,
  "vehicle_image_desktop_src" text,
  "skyline_mobile_src" text,
  "skyline_desktop_src" text
);