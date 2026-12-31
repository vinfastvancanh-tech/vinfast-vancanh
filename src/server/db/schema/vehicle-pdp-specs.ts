import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { vehicles } from "@/server/db/schema/app";

export const vehiclePdpSpecsMeta = pgTable("vehicle_pdp_specs_meta", {
  vehicleId: uuid("vehicle_id")
    .primaryKey()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  sectionTitle: text("section_title").notNull(),
  subtitle: text("subtitle").notNull(),
  /** Bật mới hiện section thông số trên /xe/[slug] (sau khi đã nhập nội dung). */
  isPublished: boolean("is_published").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const vehicleSpecGroups = pgTable("vehicle_spec_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const vehicleSpecRows = pgTable("vehicle_spec_rows", {
  id: uuid("id").primaryKey().defaultRandom(),
  groupId: uuid("group_id")
    .notNull()
    .references(() => vehicleSpecGroups.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  value: text("value").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const vehicleSpecNotes = pgTable("vehicle_spec_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  sortOrder: integer("sort_order").notNull(),
});