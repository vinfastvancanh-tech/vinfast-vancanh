import { asc, eq } from "drizzle-orm";
import type { VehicleColorPaletteEntry } from "@/features/vehicles/lib/vehicle-color-palette";
import { db } from "@/server/db/client";
import { vehicleColorPalette } from "@/server/db/schema";
import { seedVehicleColorPaletteIfEmpty } from "@/server/modules/vehicle/lib/vehicle-color-palette-seed";
import { isVehiclePdpSchemaError } from "@/server/modules/vehicle/repositories/vehicle-pdp-specs.repository";

function mapRow(row: typeof vehicleColorPalette.$inferSelect): VehicleColorPaletteEntry {
  return {
    id: row.id,
    key: row.colorKey,
    name: row.name,
    colorCode: row.colorCode,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}

export async function listVehicleColorPalette(options?: {
  activeOnly?: boolean;
}): Promise<VehicleColorPaletteEntry[]> {
  const activeOnly = options?.activeOnly ?? false;
  try {
    await seedVehicleColorPaletteIfEmpty();
    const rows = activeOnly
      ? await db
          .select()
          .from(vehicleColorPalette)
          .where(eq(vehicleColorPalette.isActive, true))
          .orderBy(
            asc(vehicleColorPalette.sortOrder),
            asc(vehicleColorPalette.name),
          )
      : await db
          .select()
          .from(vehicleColorPalette)
          .orderBy(
            asc(vehicleColorPalette.sortOrder),
            asc(vehicleColorPalette.name),
          );
    return rows.map(mapRow);
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) {
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "[vehicle-color-palette] bảng chưa có — chạy pnpm db:migrate",
        );
      }
      return [];
    }
    throw error;
  }
}

export async function getVehicleColorPaletteByKey(
  colorKey: string,
): Promise<VehicleColorPaletteEntry | null> {
  const [row] = await db
    .select()
    .from(vehicleColorPalette)
    .where(eq(vehicleColorPalette.colorKey, colorKey))
    .limit(1);
  return row ? mapRow(row) : null;
}

export type VehicleColorPaletteWrite = {
  colorKey: string;
  name: string;
  colorCode: string;
  sortOrder: number;
  isActive: boolean;
};

export async function insertVehicleColorPalette(
  data: VehicleColorPaletteWrite,
): Promise<VehicleColorPaletteEntry> {
  const [row] = await db
    .insert(vehicleColorPalette)
    .values({
      colorKey: data.colorKey.trim(),
      name: data.name.trim(),
      colorCode: data.colorCode.trim(),
      sortOrder: data.sortOrder,
      isActive: data.isActive,
      updatedAt: new Date(),
    })
    .returning();
  return mapRow(row!);
}

export async function updateVehicleColorPalette(
  id: string,
  data: Partial<VehicleColorPaletteWrite>,
): Promise<VehicleColorPaletteEntry | null> {
  const [row] = await db
    .update(vehicleColorPalette)
    .set({
      ...(data.colorKey !== undefined ? { colorKey: data.colorKey.trim() } : {}),
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.colorCode !== undefined
        ? { colorCode: data.colorCode.trim() }
        : {}),
      ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      updatedAt: new Date(),
    })
    .where(eq(vehicleColorPalette.id, id))
    .returning();
  return row ? mapRow(row) : null;
}