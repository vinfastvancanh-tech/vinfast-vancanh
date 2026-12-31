import { requireAdmin } from "@/features/admin/lib/session";
import { VehicleForm } from "@/features/admin/components/vehicle-form";
import { listVehicleColorPalette } from "@/server/modules/vehicle/repositories/vehicle-color-palette.repository";

export default async function NewVehiclePage() {
  await requireAdmin();
  const palette = await listVehicleColorPalette({ activeOnly: true });
  return <VehicleForm palette={palette} />;
}