import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import type { VehicleColorVariant } from "@/features/vehicles/lib/vehicle-colors";
import type {
  HeroSlide,
  SocialLinks,
} from "@/features/marketing/lib/landing-site-settings";

export type { VehicleColorVariant };

export const vehicles = pgTable("vehicles", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  priceWithBattery: text("price_with_battery").notNull(),
  priceRentBattery: text("price_rent_battery"),
  heroImageSrc: text("hero_image_src"),
  /** Biến thể màu + ảnh (lưu json trong DB, tương thích dữ liệu gallery cũ) */
  gallery: jsonb("gallery").$type<VehicleColorVariant[]>().notNull().default([]),
  defaultColorId: text("default_color_id"),
  vinfastSourceUrl: text("vinfast_source_url"),
  specNote: text("spec_note"),
  catalogOnlyPriceLabel: boolean("catalog_only_price_label").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  bodyMd: text("body_md").notNull().default(""),
  coverImageSrc: text("cover_image_src"),
  status: text("status").notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  tags: text("tags").array().notNull().default([]),
  ctaLabel: text("cta_label"),
  ctaHref: text("cta_href"),
  featuredRank: integer("featured_rank"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  interestedVehicleId: uuid("interested_vehicle_id"),
  interestedModelName: text("interested_model_name"),
  message: text("message"),
  status: text("status").notNull().default("new"),
  ipHash: text("ip_hash").notNull(),
  deviceId: text("device_id").notNull(),
  userAgent: text("user_agent"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
  id: uuid("id").primaryKey().defaultRandom(),
  scope: text("scope").notNull(),
  key: text("key").notNull(),
  action: text("action").notNull(),
  windowStart: timestamp("window_start").notNull(),
  count: integer("count").notNull().default(0),
});

export const landingSettings = pgTable("landing_settings", {
  id: text("id").primaryKey().default("default"),
  heroSlides: jsonb("hero_slides").$type<HeroSlide[]>().notNull().default([]),
  aboutEyebrow: text("about_eyebrow").notNull().default("GIỚI THIỆU ĐẠI LÝ"),
  aboutTitle: text("about_title").notNull().default("Về VinFast Vân Canh"),
  aboutBody: text("about_body").notNull().default(""),
  aboutImageSrc: text("about_image_src"),
  addressLine: text("address_line").notNull().default(""),
  mapsUrl: text("maps_url").notNull().default(""),
  mapsCtaLabel: text("maps_cta_label")
    .notNull()
    .default("Xem đường đến showroom"),
  phone: text("phone"),
  email: text("email"),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({}),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const landingPromo = pgTable("landing_promo", {
  id: text("id").primaryKey().default("default"),
  dateLabel: text("date_label").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  ctaLabel: text("cta_label").notNull(),
  ctaHref: text("cta_href").notNull().default("#lienhe"),
  themeId: text("theme_id").notNull().default("vinfast-sky"),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminAuditLog = pgTable("admin_audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});