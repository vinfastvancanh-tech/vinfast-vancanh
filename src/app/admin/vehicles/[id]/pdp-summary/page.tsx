import { VehiclePdpSummaryForm } from "@/features/admin/components/vehicle-pdp-summary-form";
import { requireAdmin } from "@/features/admin/lib/session";
import {
  resolvePdpProductSummaryPreset,
  type VehiclePdpSummaryDbSlice,
} from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import { loadVehiclePdpSummaryAdmin } from "@/server/modules/vehicle/repositories/vehicle-pdp-summary.repository";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

function defaultSummaryFromPreset(
  slug: string,
  vehicleName: string,
): VehiclePdpSummaryDbSlice {
  const preset = resolvePdpProductSummaryPreset(slug);
  if (preset) {
    return {
      sectionTitle: preset.sectionTitle ?? "",
      batteryBadge: preset.batteryBadge,
      keyFeatures: [...preset.keyFeatures],
    };
  }
  return {
    sectionTitle: "",
    batteryBadge: "swap",
    keyFeatures: [{ title: "", value: "", unit: "" }],
  };
}

export default async function VehiclePdpSummaryAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const row = await db
    .select({
      id: vehicles.id,
      name: vehicles.name,
      slug: vehicles.slug,
      isPublished: vehicles.isPublished,
    })
    .from(vehicles)
    .where(eq(vehicles.id, id))
    .limit(1);
  const vehicle = row[0];
  if (!vehicle) notFound();

  const bundle = await loadVehiclePdpSummaryAdmin(id);
  const initialSummary =
    bundle.summary ??
    defaultSummaryFromPreset(vehicle.slug, vehicle.name);

  return (
    <VehiclePdpSummaryForm
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      vehicleSlug={vehicle.slug}
      isPublished={vehicle.isPublished}
      initialSummary={initialSummary}
      dbReady={bundle.dbReady}
    />
  );
}