import { createHash } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/server/db/client";
import { adminAuditLog, vehicles } from "@/server/db/schema";
import { buildPricePreview, priceToMillions, type PublicPriceImport, type PricePreview } from "@/features/vehicles/lib/price-sync";
import { revalidateLandingVehicles } from "@/server/modules/landing/lib/revalidate-landing";

const columns = {
  slug: vehicles.slug, name: vehicles.name, priceWithBattery: vehicles.priceWithBattery,
  priceRentBattery: vehicles.priceRentBattery, isPublished: vehicles.isPublished, updatedAt: vehicles.updatedAt,
};

function hashPreview(preview: ReturnType<typeof buildPricePreview>): PricePreview {
  return {...preview, previewHash:createHash("sha256").update(JSON.stringify(preview)).digest("hex")};
}

export const vehiclePriceSyncService = {
  async preview(data: PublicPriceImport): Promise<PricePreview> {
    const rows = await db.select(columns).from(vehicles).where(inArray(vehicles.slug, data.rows.map(r=>r.slug)));
    return hashPreview(buildPricePreview(data, rows));
  },

  async apply(data: PublicPriceImport, previewHash: string, userId: string) {
    const result = await db.transaction(async (tx) => {
      // Lock only the selected rows; BOM/fees/private sheet columns never enter this transaction.
      const current = await tx.select(columns).from(vehicles).where(inArray(vehicles.slug, data.rows.map(r=>r.slug))).for("update");
      const preview = hashPreview(buildPricePreview(data,current));
      if (!preview.canApply) return {ok:false as const,reason:"invalid" as const,preview};
      if (preview.previewHash !== previewHash) return {ok:false as const,reason:"stale" as const,preview};
      const changed = preview.rows.filter(r=>r.changed);
      for (const row of changed) {
        await tx.update(vehicles).set({
          priceWithBattery:priceToMillions(row.priceWithBatteryVnd),
          priceRentBattery:row.priceRentBatteryVnd == null ? null : priceToMillions(row.priceRentBatteryVnd),
          updatedAt:new Date(),
        }).where(eq(vehicles.slug,row.slug));
      }
      if(changed.length) {
        await tx.insert(adminAuditLog).values({userId,action:"price_sync",entity:"vehicles",
          meta:{asOfDate:data.asOfDate,changeCount:changed.length,slugs:changed.map(r=>r.slug)}});
      }
      return {ok:true as const,changeCount:changed.length};
    });
    if(result.ok && result.changeCount) {
      // A cache refresh failure must not misreport a transaction that already committed.
      try {revalidateLandingVehicles();} catch(err) {console.warn("[price-sync] cache refresh failed after commit",err);return {...result,cacheRefreshPending:true};}
    }
    return result;
  },
};
