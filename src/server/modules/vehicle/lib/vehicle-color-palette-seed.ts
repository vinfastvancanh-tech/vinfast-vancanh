import { VEHICLE_COLOR_PALETTE_SEED } from "@/features/vehicles/lib/vehicle-color-palette-seed-data";
import { db } from "@/server/db/client";
import { vehicleColorPalette } from "@/server/db/schema";
import { isVehiclePdpSchemaError } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";

/** Thêm màu mặc định còn thiếu (không ghi đè key đã có). */
export async function upsertDefaultVehicleColorPalette(): Promise<number> {
  let inserted = 0;
  for (const row of VEHICLE_COLOR_PALETTE_SEED) {
    const result = await db
      .insert(vehicleColorPalette)
      .values({
        colorKey: row.colorKey,
        name: row.name,
        colorCode: row.colorCode,
        sortOrder: row.sortOrder,
        isActive: true,
        updatedAt: new Date(),
      })
      .onConflictDoNothing({ target: vehicleColorPalette.colorKey })
      .returning({ id: vehicleColorPalette.id });
    if (result.length > 0) inserted += 1;
  }
  return inserted;
}

/** Bảng trống → seed lần đầu (gọi trước khi list). */
export async function seedVehicleColorPaletteIfEmpty(): Promise<void> {
  try {
    const [row] = await db
      .select({ id: vehicleColorPalette.id })
      .from(vehicleColorPalette)
      .limit(1);
    if (row) return;
    await upsertDefaultVehicleColorPalette();
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) return;
    throw error;
  }
}