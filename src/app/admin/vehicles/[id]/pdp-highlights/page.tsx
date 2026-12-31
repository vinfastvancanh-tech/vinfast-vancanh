import { VehiclePdpHighlightsForm } from "@/features/admin/components/vehicle-pdp-highlights-form";
import { requireAdmin } from "@/features/admin/lib/session";
import { emptyPdpHighlightsPreset } from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import { loadVehiclePdpHighlightsAdmin } from "@/server/modules/vehicle/repositories/vehicle-pdp-highlights.repository";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export default async function VehiclePdpHighlightsAdminPage({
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

  const bundle = await loadVehiclePdpHighlightsAdmin(id);
  const initialHighlights = bundle.highlights ?? emptyPdpHighlightsPreset();

  return (
    <VehiclePdpHighlightsForm
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      vehicleSlug={vehicle.slug}
      isPublished={vehicle.isPublished}
      initialHighlights={initialHighlights}
      dbReady={bundle.dbReady}
    />
  );
}