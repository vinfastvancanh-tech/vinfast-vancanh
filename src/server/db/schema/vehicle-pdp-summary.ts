import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { vehicles } from "@/server/db/schema/app";

export const vehiclePdpSummaryMeta = pgTable("vehicle_pdp_summary_meta", {
  vehicleId: uuid("vehicle_id")
    .primaryKey()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  sectionTitle: text("section_title").notNull().default(""),
  sectionSubtitle: text("section_subtitle").notNull().default(""),
  batteryBadge: text("battery_badge").notNull().default("swap"),
});

export const vehiclePdpKeyFeatures = pgTable("vehicle_pdp_key_features", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull(),
  title: text("title").notNull(),
  value: text("value").notNull(),
  unit: text("unit").notNull(),
});