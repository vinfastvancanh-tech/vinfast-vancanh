import { asc, eq } from "drizzle-orm";
import type { PdpHighlightsPreset } from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";
import { db } from "@/server/db/client";
import {
  vehiclePdpHighlightSlides,
  vehiclePdpHighlightsMeta,
} from "@/server/db/schema";
import { isVehiclePdpSchemaError } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";

export type VehiclePdpHighlightsAdminBundle = {
  dbReady: boolean;
  highlights: PdpHighlightsPreset | null;
};

export async function loadVehiclePdpHighlightsAdmin(
  vehicleId: string,
): Promise<VehiclePdpHighlightsAdminBundle> {
  try {
    const [meta] = await db
      .select()
      .from(vehiclePdpHighlightsMeta)
      .where(eq(vehiclePdpHighlightsMeta.vehicleId, vehicleId))
      .limit(1);

    const slides = await db
      .select()
      .from(vehiclePdpHighlightSlides)
      .where(eq(vehiclePdpHighlightSlides.vehicleId, vehicleId))
      .orderBy(asc(vehiclePdpHighlightSlides.sortOrder));

    if (!meta || slides.length === 0) {
      return { dbReady: true, highlights: null };
    }

    return {
      dbReady: true,
      highlights: {
        sectionTitle: meta.sectionTitle,
        slides: slides.map((row) => ({
          id: row.id,
          description: row.description,
          imageDesktopSrc: row.imageDesktopSrc,
          imageMobileSrc: row.imageMobileSrc,
          sortOrder: row.sortOrder,
        })),
      },
    };
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) {
      return { dbReady: false, highlights: null };
    }
    if (process.env.NODE_ENV === "development") {
      console.warn("[vehicle-pdp-highlights] load admin failed:", error);
    }
    return { dbReady: false, highlights: null };
  }
}

export async function loadVehiclePdpHighlightsPublished(
  vehicleId: string,
): Promise<PdpHighlightsPreset | null> {
  const bundle = await loadVehiclePdpHighlightsAdmin(vehicleId);
  if (!bundle.dbReady || !bundle.highlights) return null;
  if (bundle.highlights.slides.length === 0) return null;
  return bundle.highlights;
}

export async function replaceVehiclePdpHighlights(
  vehicleId: string,
  data: PdpHighlightsPreset,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .delete(vehiclePdpHighlightSlides)
      .where(eq(vehiclePdpHighlightSlides.vehicleId, vehicleId));
    await tx
      .delete(vehiclePdpHighlightsMeta)
      .where(eq(vehiclePdpHighlightsMeta.vehicleId, vehicleId));

    await tx.insert(vehiclePdpHighlightsMeta).values({
      vehicleId,
      sectionTitle: data.sectionTitle.trim(),
    });

    const sorted = [...data.slides].sort((a, b) => a.sortOrder - b.sortOrder);
    for (let i = 0; i < sorted.length; i += 1) {
      const slide = sorted[i]!;
      await tx.insert(vehiclePdpHighlightSlides).values({
        id: slide.id,
        vehicleId,
        description: slide.description.trim(),
        imageDesktopSrc: slide.imageDesktopSrc.trim(),
        imageMobileSrc: slide.imageMobileSrc.trim(),
        sortOrder: i + 1,
      });
    }
  });
}