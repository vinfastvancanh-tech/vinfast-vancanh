import { VehiclePdpSpecsForm } from "@/features/admin/components/vehicle-pdp-specs-form";
import { requireAdmin } from "@/features/admin/lib/session";
import { db } from "@/server/db/client";
import { vehicles } from "@/server/db/schema";
import { loadVehiclePdpSpecsAdmin } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export default async function VehiclePdpSpecsAdminPage({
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

  const bundle = await loadVehiclePdpSpecsAdmin(id);

  return (
    <VehiclePdpSpecsForm
      vehicleId={vehicle.id}
      vehicleName={vehicle.name}
      vehicleSlug={vehicle.slug}
      isPublished={vehicle.isPublished}
      initialSpecs={bundle.specs}
      dbReady={bundle.dbReady}
    />
  );
}