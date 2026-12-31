import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { vehicles } from "@/server/db/schema/app";

export const vehiclePdpHighlightsMeta = pgTable("vehicle_pdp_highlights_meta", {
  vehicleId: uuid("vehicle_id")
    .primaryKey()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  sectionTitle: text("section_title").notNull(),
});

export const vehiclePdpHighlightSlides = pgTable("vehicle_pdp_highlight_slides", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  imageDesktopSrc: text("image_desktop_src").notNull(),
  imageMobileSrc: text("image_mobile_src").notNull(),
  sortOrder: integer("sort_order").notNull(),
});