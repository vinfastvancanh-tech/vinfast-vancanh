import { VehicleColorPaletteSettings } from "@/features/admin/components/vehicle-color-palette-settings";
import { requireAdmin } from "@/features/admin/lib/session";
import { listVehicleColorPalette } from "@/server/modules/vehicle/repositories/vehicle-color-palette.repository";

export default async function VehicleColorsSettingsPage() {
  await requireAdmin();
  const items = await listVehicleColorPalette({ activeOnly: false });
  return <VehicleColorPaletteSettings initialItems={items} />;
}