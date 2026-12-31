import { asc, eq } from "drizzle-orm";
import type {
  PdpKeyFeatureMock,
  PdpProductSummaryPreset,
  VehiclePdpSummaryDbSlice,
} from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";
import { DEFAULT_PDP_SUMMARY_IMAGE_FRAME } from "@/features/vehicles/lib/vehicle-pdp-summary-images";
import { db } from "@/server/db/client";
import {
  vehiclePdpKeyFeatures,
  vehiclePdpSummaryMeta,
} from "@/server/db/schema";
import { isVehiclePdpSchemaError } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";

export type { VehiclePdpSummaryDbSlice };

export type VehiclePdpSummaryAdminBundle = {
  dbReady: boolean;
  summary: VehiclePdpSummaryDbSlice | null;
};

function toKeyFeatures(
  rows: (typeof vehiclePdpKeyFeatures.$inferSelect)[],
): PdpKeyFeatureMock[] {
  if (rows.length === 0) return [{ title: "", value: "", unit: "" }];
  return [...rows]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((r) => ({
      title: r.title,
      value: r.value,
      unit: r.unit,
    }));
}

export async function loadVehiclePdpSummaryAdmin(
  vehicleId: string,
): Promise<VehiclePdpSummaryAdminBundle> {
  try {
    const [meta] = await db
      .select()
      .from(vehiclePdpSummaryMeta)
      .where(eq(vehiclePdpSummaryMeta.vehicleId, vehicleId))
      .limit(1);

    const featureRows = await db
      .select()
      .from(vehiclePdpKeyFeatures)
      .where(eq(vehiclePdpKeyFeatures.vehicleId, vehicleId))
      .orderBy(asc(vehiclePdpKeyFeatures.sortOrder));

    if (!meta && featureRows.length === 0) {
      return { dbReady: true, summary: null };
    }

    return {
      dbReady: true,
      summary: {
        sectionTitle: meta?.sectionTitle ?? "",
        batteryBadge: (meta?.batteryBadge ?? "swap") as VehiclePdpSummaryDbSlice["batteryBadge"],
        keyFeatures: toKeyFeatures(featureRows),
      },
    };
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) {
      return { dbReady: false, summary: null };
    }
    if (process.env.NODE_ENV === "development") {
      console.warn("[vehicle-pdp-summary] load admin failed:", error);
    }
    return { dbReady: false, summary: null };
  }
}

export async function loadVehiclePdpSummaryPublished(
  vehicleId: string,
): Promise<VehiclePdpSummaryDbSlice | null> {
  const bundle = await loadVehiclePdpSummaryAdmin(vehicleId);
  if (!bundle.dbReady || !bundle.summary) return null;
  const hasMetrics = bundle.summary.keyFeatures.every(
    (f) => f.title.trim() && f.value.trim(),
  );
  const hasHeader = bundle.summary.sectionTitle.trim().length > 0;
  return hasMetrics || hasHeader ? bundle.summary : null;
}

export type VehiclePdpSummaryWrite = VehiclePdpSummaryDbSlice;

export async function replaceVehiclePdpSummary(
  vehicleId: string,
  data: VehiclePdpSummaryWrite,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .delete(vehiclePdpKeyFeatures)
      .where(eq(vehiclePdpKeyFeatures.vehicleId, vehicleId));
    await tx
      .delete(vehiclePdpSummaryMeta)
      .where(eq(vehiclePdpSummaryMeta.vehicleId, vehicleId));

    await tx.insert(vehiclePdpSummaryMeta).values({
      vehicleId,
      sectionTitle: data.sectionTitle.trim(),
      sectionSubtitle: "",
      batteryBadge: data.batteryBadge,
    });

    const metrics = data.keyFeatures.filter(
      (f) => f.title.trim() && f.value.trim(),
    );
    for (let i = 0; i < metrics.length; i += 1) {
      const feature = metrics[i]!;
      await tx.insert(vehiclePdpKeyFeatures).values({
        vehicleId,
        sortOrder: i + 1,
        title: feature.title.trim(),
        value: feature.value.trim(),
        unit: feature.unit.trim(),
      });
    }
  });
}

/** Gộp slice DB lên preset (ảnh màu / swatch vẫn từ preset). */
export function mergePdpProductSummary(
  preset: PdpProductSummaryPreset | null,
  dbSlice: VehiclePdpSummaryDbSlice | null | undefined,
): PdpProductSummaryPreset | null {
  if (!dbSlice) return preset;
  if (!preset) {
    return {
      sectionTitle: dbSlice.sectionTitle,
      batteryBadge: dbSlice.batteryBadge,
      keyFeatures: dbSlice.keyFeatures,
      colorSwatchesByVariantId: {},
      images: {
        themeImageSrc: "",
        frame: DEFAULT_PDP_SUMMARY_IMAGE_FRAME,
        colorImagesByVariantId: {},
      },
    };
  }
  return {
    ...preset,
    sectionTitle: dbSlice.sectionTitle || preset.sectionTitle,
    batteryBadge: dbSlice.batteryBadge,
    keyFeatures: dbSlice.keyFeatures,
  };
}