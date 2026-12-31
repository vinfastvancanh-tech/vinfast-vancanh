import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Bảng màu catalog / PDP — chỉnh trong admin Settings. */
export const vehicleColorPalette = pgTable("vehicle_color_palette", {
  id: uuid("id").primaryKey().defaultRandom(),
  colorKey: text("color_key").notNull().unique(),
  name: text("name").notNull(),
  colorCode: text("color_code").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});