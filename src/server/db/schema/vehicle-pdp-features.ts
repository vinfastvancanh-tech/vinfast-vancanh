import {
  boolean,
  integer,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core";

import { vehicles } from "@/server/db/schema/app";

export const vehiclePdpFeaturesMeta = pgTable("vehicle_pdp_features_meta", {
  vehicleId: uuid("vehicle_id")
    .primaryKey()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  sectionLabel: text("section_label").notNull(),
  headline: text("headline").notNull(),
  stageImageDesktopSrc: text("stage_image_desktop_src").notNull(),
  stageImageMobileSrc: text("stage_image_mobile_src").notNull(),
});

export const vehiclePdpFeatureItems = pgTable("vehicle_pdp_feature_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  iconKey: text("icon_key").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull(),
  isHighlighted: boolean("is_highlighted").notNull().default(false),
});