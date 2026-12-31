import { asc, eq } from "drizzle-orm";
import type { PdpFeaturesPreset } from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import { db } from "@/server/db/client";
import {
  vehiclePdpFeatureItems,
  vehiclePdpFeaturesMeta,
} from "@/server/db/schema";
import { isVehiclePdpSchemaError } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";

export type VehiclePdpFeaturesAdminBundle = {
  dbReady: boolean;
  features: PdpFeaturesPreset | null;
};

export async function loadVehiclePdpFeaturesAdmin(
  vehicleId: string,
): Promise<VehiclePdpFeaturesAdminBundle> {
  try {
    const [meta] = await db
      .select()
      .from(vehiclePdpFeaturesMeta)
      .where(eq(vehiclePdpFeaturesMeta.vehicleId, vehicleId))
      .limit(1);

    const items = await db
      .select()
      .from(vehiclePdpFeatureItems)
      .where(eq(vehiclePdpFeatureItems.vehicleId, vehicleId))
      .orderBy(asc(vehiclePdpFeatureItems.sortOrder));

    if (!meta || items.length === 0) {
      return { dbReady: true, features: null };
    }

    return {
      dbReady: true,
      features: {
        sectionLabel: meta.sectionLabel,
        headline: meta.headline,
        stageImageDesktopSrc: meta.stageImageDesktopSrc,
        stageImageMobileSrc: meta.stageImageMobileSrc,
        infoItems: items.map((row) => ({
          id: row.id,
          iconKey: row.iconKey,
          title: row.title,
          description: row.description,
          sortOrder: row.sortOrder,
          isHighlighted: row.isHighlighted,
        })),
      },
    };
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) {
      return { dbReady: false, features: null };
    }
    if (process.env.NODE_ENV === "development") {
      console.warn("[vehicle-pdp-features] load admin failed:", error);
    }
    return { dbReady: false, features: null };
  }
}

export async function loadVehiclePdpFeaturesPublished(
  vehicleId: string,
): Promise<PdpFeaturesPreset | null> {
  const bundle = await loadVehiclePdpFeaturesAdmin(vehicleId);
  if (!bundle.dbReady || !bundle.features) return null;
  const callouts = bundle.features.infoItems.filter((i) => !i.isHighlighted);
  if (callouts.length === 0) return null;
  return bundle.features;
}

export async function replaceVehiclePdpFeatures(
  vehicleId: string,
  data: PdpFeaturesPreset,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .delete(vehiclePdpFeatureItems)
      .where(eq(vehiclePdpFeatureItems.vehicleId, vehicleId));
    await tx
      .delete(vehiclePdpFeaturesMeta)
      .where(eq(vehiclePdpFeaturesMeta.vehicleId, vehicleId));

    await tx.insert(vehiclePdpFeaturesMeta).values({
      vehicleId,
      sectionLabel: data.sectionLabel.trim(),
      headline: data.headline.trim(),
      stageImageDesktopSrc: data.stageImageDesktopSrc.trim(),
      stageImageMobileSrc: data.stageImageMobileSrc.trim(),
    });

    const sorted = [...data.infoItems].sort((a, b) => a.sortOrder - b.sortOrder);
    for (let i = 0; i < sorted.length; i += 1) {
      const item = sorted[i]!;
      await tx.insert(vehiclePdpFeatureItems).values({
        id: item.id,
        vehicleId,
        iconKey: item.iconKey.trim(),
        title: item.title.trim(),
        description: item.description.trim(),
        sortOrder: i,
        isHighlighted: item.isHighlighted,
      });
    }
  });
}