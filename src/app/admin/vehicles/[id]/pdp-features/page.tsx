import { VehiclePdpFeaturesForm } from "@/features/admin/components/vehicle-pdp-features-form";
import { requireAdmin } from "@/features/admin/lib/session";
import { emptyPdpFeaturesPreset } from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import { loadVehiclePdpFeaturesAdmin } from "@/server/modules/vehicle/repositories/vehicle-pdp-features.repository";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export default async function VehiclePdpFeaturesAdminPage({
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

  const bundle = await loadVehiclePdpFeaturesAdmin(id);
  const initialFeatures = bundle.features ?? emptyPdpFeaturesPreset();

  return (
    <VehiclePdpFeaturesForm
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      vehicleSlug={vehicle.slug}
      isPublished={vehicle.isPublished}
      initialFeatures={initialFeatures}
      dbReady={bundle.dbReady}
    />
  );
}