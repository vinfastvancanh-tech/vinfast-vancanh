import { and, asc, eq, ilike } from "drizzle-orm";
import { resolveVinfastSourceUrl } from "@/features/vehicles/lib/vehicle-detail-link";
import {
  pickHeroImage,
  resolveDefaultColorId,
} from "@/features/vehicles/lib/vehicle-colors";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import { redisCacheGet, redisCacheSet } from "@/server/shared/redis-cache";
import { listVehicleColorPalette } from "../repositories/vehicle-color-palette.repository";
import { normalizeColorVariants } from "../lib/vehicle-colors";
import { loadVehiclePdpSpecsPublished } from "../repositories/vehicle-pdp-specs.repository";
import { loadVehiclePdpSummaryPublished } from "../repositories/vehicle-pdp-summary.repository";
import { loadVehiclePdpFeaturesPublished } from "../repositories/vehicle-pdp-features.repository";
import { loadVehiclePdpHighlightsPublished } from "../repositories/vehicle-pdp-highlights.repository";
import {
  getVehiclePublicCacheVersion,
  vehicleListCacheKey,
  vehiclePublicCacheTtlSeconds,
  vehicleSlugCacheKey,
} from "../lib/public-vehicle-cache";

function mapVehicle(
  row: typeof vehicles.$inferSelect,
  palette: Awaited<ReturnType<typeof listVehicleColorPalette>>,
) {
  const colorVariants = normalizeColorVariants(
    row.gallery,
    row.heroImageSrc,
    palette,
  );
  const defaultColorId = resolveDefaultColorId(
    colorVariants,
    row.defaultColorId,
  );
  const hero =
    row.heroImageSrc?.trim() ||
    pickHeroImage(colorVariants, defaultColorId) ||
    null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    priceWithBattery: Number(row.priceWithBattery),
    priceRentBattery: row.priceRentBattery
      ? Number(row.priceRentBattery)
      : null,
    heroImage: hero,
    colorVariants,
    defaultColorId,
    vinfastSourceUrl: resolveVinfastSourceUrl(row.vinfastSourceUrl, row.slug),
    specNote: row.specNote,
    catalogOnlyPriceLabel: row.catalogOnlyPriceLabel,
  };
}

export const vehiclePublicService = {
  async list(params: {
    category?: string;
    search?: string;
    budget?: number;
  }) {
    const { category, search, budget } = params;
    const cacheVersion = await getVehiclePublicCacheVersion();
    const cacheKey = vehicleListCacheKey(cacheVersion, {
      category,
      search,
      budget,
    });
    if (cacheVersion !== "off") {
      const cached = await redisCacheGet<{ items: unknown[]; total: number }>(
        cacheKey,
      );
      if (cached) return { cached: true as const, payload: cached };
    }

    const conditions = [eq(vehicles.isPublished, true)];
    if (category && category !== "all") {
      conditions.push(eq(vehicles.category, category));
    }
    if (search) {
      conditions.push(ilike(vehicles.name, `%${search}%`));
    }

    let rows = await db
      .select()
      .from(vehicles)
      .where(and(...conditions))
      .orderBy(asc(vehicles.sortOrder), asc(vehicles.name));

    if (budget && budget < 999) {
      rows = rows.filter((r) => {
        const price = Number(r.priceRentBattery ?? r.priceWithBattery);
        return price <= budget;
      });
    }

    const palette = await listVehicleColorPalette({ activeOnly: false });
    const payload = {
      items: rows.map((row) => mapVehicle(row, palette)),
      total: rows.length,
    };
    if (cacheVersion !== "off") {
      void redisCacheSet(cacheKey, payload, vehiclePublicCacheTtlSeconds());
    }
    return { cached: false as const, payload };
  },

  async getBySlug(slug: string) {
    const cacheVersion = await getVehiclePublicCacheVersion();
    const cacheKey = vehicleSlugCacheKey(cacheVersion, slug);
    if (cacheVersion !== "off") {
      const cached = await redisCacheGet<Record<string, unknown>>(cacheKey);
      if (cached) return { cached: true as const, payload: cached };
    }

    const row = await db.query.vehicles.findFirst({
      where: and(eq(vehicles.slug, slug), eq(vehicles.isPublished, true)),
    });
    if (!row) return null;

    const [pdpSpecs, pdpSummary, pdpFeatures, pdpHighlights] =
      await Promise.all([
        loadVehiclePdpSpecsPublished(row.id),
        loadVehiclePdpSummaryPublished(row.id),
        loadVehiclePdpFeaturesPublished(row.id),
        loadVehiclePdpHighlightsPublished(row.id),
      ]);
    const palette = await listVehicleColorPalette({ activeOnly: false });
    const payload = {
      ...mapVehicle(row, palette),
      pdpSpecs,
      pdpSummary,
      pdpFeatures,
      pdpHighlights,
    };
    if (cacheVersion !== "off") {
      void redisCacheSet(cacheKey, payload, vehiclePublicCacheTtlSeconds());
    }
    return { cached: false as const, payload };
  },
};