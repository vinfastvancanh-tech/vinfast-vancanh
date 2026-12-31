import { asc, eq, inArray } from "drizzle-orm";
import type { PdpSpecsPreset } from "@/features/vehicles/lib/vehicle-pdp-specs-presets";
import { db } from "@/server/db/client";
import {
  vehiclePdpSpecsMeta,
  vehicleSpecGroups,
  vehicleSpecNotes,
  vehicleSpecRows,
} from "@/server/db/schema";

export type VehiclePdpSpecsAdminBundle = {
  dbReady: boolean;
  isPublished: boolean;
  specs: PdpSpecsPreset | null;
};

function collectErrorText(error: unknown): string {
  const parts: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 6 && current; depth += 1) {
    if (current instanceof Error) {
      parts.push(current.message);
      current = current.cause;
      continue;
    }
    if (typeof current === "object" && current && "message" in current) {
      parts.push(String((current as { message: unknown }).message));
    }
    break;
  }
  return parts.join(" | ").toLowerCase();
}

/** Bảng/cột PDP chưa migrate — không throw lên UI admin. */
export function isVehiclePdpSchemaError(error: unknown): boolean {
  const text = collectErrorText(error);
  if (!text) return false;
  if (
    text.includes("vehicle_pdp_specs") ||
    text.includes("vehicle_spec_groups") ||
    text.includes("vehicle_spec_rows") ||
    text.includes("vehicle_spec_notes") ||
    text.includes("vehicle_pdp_summary") ||
    text.includes("vehicle_pdp_key_features") ||
    text.includes("vehicle_pdp_features_meta") ||
    text.includes("vehicle_pdp_feature_items") ||
    text.includes("vehicle_pdp_highlights") ||
    text.includes("vehicle_pdp_highlight_slides") ||
    text.includes("vehicle_color_palette")
  ) {
    return true;
  }
  if (text.includes("is_published") && text.includes("does not exist")) {
    return true;
  }
  if (text.includes("failed query") && text.includes("vehicle_pdp")) {
    return true;
  }
  let current: unknown = error;
  for (let depth = 0; depth < 6 && current; depth += 1) {
    if (
      typeof current === "object" &&
      current &&
      "code" in current &&
      (current as { code?: string }).code === "42P01"
    ) {
      return true;
    }
    if (
      typeof current === "object" &&
      current &&
      "code" in current &&
      (current as { code?: string }).code === "42703"
    ) {
      return true;
    }
    current =
      current instanceof Error
        ? current.cause
        : typeof current === "object" &&
            current &&
            "cause" in current
          ? (current as { cause?: unknown }).cause
          : undefined;
  }
  return false;
}

async function loadNotes(vehicleId: string): Promise<string[]> {
  const noteRows = await db
    .select()
    .from(vehicleSpecNotes)
    .where(eq(vehicleSpecNotes.vehicleId, vehicleId))
    .orderBy(asc(vehicleSpecNotes.sortOrder));
  return noteRows.map((n) => n.body);
}

async function buildSpecsFromMeta(
  vehicleId: string,
  meta: Pick<
    typeof vehiclePdpSpecsMeta.$inferSelect,
    "sectionTitle" | "subtitle"
  >,
): Promise<PdpSpecsPreset> {
  const groups = await db
    .select()
    .from(vehicleSpecGroups)
    .where(eq(vehicleSpecGroups.vehicleId, vehicleId))
    .orderBy(asc(vehicleSpecGroups.sortOrder));

  if (groups.length === 0) {
    return {
      sectionTitle: meta.sectionTitle,
      subtitle: meta.subtitle,
      groups: [],
      notes: await loadNotes(vehicleId),
    };
  }

  const groupIds = groups.map((g) => g.id);
  const rows = await db
    .select()
    .from(vehicleSpecRows)
    .where(inArray(vehicleSpecRows.groupId, groupIds))
    .orderBy(asc(vehicleSpecRows.sortOrder));

  const rowsByGroup = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = rowsByGroup.get(row.groupId) ?? [];
    list.push(row);
    rowsByGroup.set(row.groupId, list);
  }

  return {
    sectionTitle: meta.sectionTitle,
    subtitle: meta.subtitle,
    groups: groups.map((g) => ({
      id: g.id,
      title: g.title,
      sortOrder: g.sortOrder,
      rows: (rowsByGroup.get(g.id) ?? []).map((r) => ({
        id: r.id,
        label: r.label,
        value: r.value,
        sortOrder: r.sortOrder,
      })),
    })),
    notes: await loadNotes(vehicleId),
  };
}

/** Admin: không throw khi chưa migration hoặc chưa có dòng — trả form trống. */
export async function loadVehiclePdpSpecsAdmin(
  vehicleId: string,
): Promise<VehiclePdpSpecsAdminBundle> {
  try {
    const [meta] = await db
      .select()
      .from(vehiclePdpSpecsMeta)
      .where(eq(vehiclePdpSpecsMeta.vehicleId, vehicleId))
      .limit(1);

    if (!meta) {
      return { dbReady: true, isPublished: false, specs: null };
    }

    const specs = await buildSpecsFromMeta(vehicleId, meta);
    return {
      dbReady: true,
      isPublished: meta.isPublished,
      specs,
    };
  } catch (error) {
    if (isVehiclePdpSchemaError(error)) {
      return { dbReady: false, isPublished: false, specs: null };
    }
    if (process.env.NODE_ENV === "development") {
      console.warn("[vehicle-pdp-specs] load admin failed:", error);
    }
    return { dbReady: false, isPublished: false, specs: null };
  }
}

/** Public PDP: có dữ liệu nhóm/dòng (hiển thị khi xe đã công bố — xem vehicles.is_published). */
export async function loadVehiclePdpSpecsPublished(
  vehicleId: string,
): Promise<PdpSpecsPreset | null> {
  try {
    const bundle = await loadVehiclePdpSpecsAdmin(vehicleId);
    if (!bundle.dbReady || !bundle.specs) return null;
    const hasRows = bundle.specs.groups.some((g) => g.rows.length > 0);
    if (!hasRows) return null;
    return bundle.specs;
  } catch {
    return null;
  }
}

/** @deprecated Dùng loadVehiclePdpSpecsAdmin / loadVehiclePdpSpecsPublished */
export async function loadVehiclePdpSpecs(
  vehicleId: string,
): Promise<PdpSpecsPreset | null> {
  const bundle = await loadVehiclePdpSpecsAdmin(vehicleId);
  return bundle.specs;
}

export type VehiclePdpSpecsWrite = PdpSpecsPreset & {
  isPublished?: boolean;
};

export async function replaceVehiclePdpSpecs(
  vehicleId: string,
  data: VehiclePdpSpecsWrite,
): Promise<void> {
  const isPublished = data.isPublished ?? false;

  await db.transaction(async (tx) => {
    const existingGroups = await tx
      .select({ id: vehicleSpecGroups.id })
      .from(vehicleSpecGroups)
      .where(eq(vehicleSpecGroups.vehicleId, vehicleId));
    const existingGroupIds = existingGroups.map((g) => g.id);
    if (existingGroupIds.length > 0) {
      await tx
        .delete(vehicleSpecRows)
        .where(inArray(vehicleSpecRows.groupId, existingGroupIds));
    }
    await tx
      .delete(vehicleSpecGroups)
      .where(eq(vehicleSpecGroups.vehicleId, vehicleId));
    await tx
      .delete(vehicleSpecNotes)
      .where(eq(vehicleSpecNotes.vehicleId, vehicleId));
    await tx
      .delete(vehiclePdpSpecsMeta)
      .where(eq(vehiclePdpSpecsMeta.vehicleId, vehicleId));

    await tx.insert(vehiclePdpSpecsMeta).values({
      vehicleId,
      sectionTitle: data.sectionTitle,
      subtitle: data.subtitle,
      isPublished,
      updatedAt: new Date(),
    });

    for (const group of [...data.groups].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    )) {
      const [insertedGroup] = await tx
        .insert(vehicleSpecGroups)
        .values({
          id: group.id,
          vehicleId,
          title: group.title,
          sortOrder: group.sortOrder,
        })
        .returning({ id: vehicleSpecGroups.id });

      const groupId = insertedGroup.id;
      for (const row of [...group.rows].sort(
        (a, b) => a.sortOrder - b.sortOrder,
      )) {
        await tx.insert(vehicleSpecRows).values({
          id: row.id,
          groupId,
          label: row.label,
          value: row.value,
          sortOrder: row.sortOrder,
        });
      }
    }

    let noteOrder = 0;
    for (const body of data.notes) {
      const trimmed = body.trim();
      if (!trimmed) continue;
      noteOrder += 1;
      await tx.insert(vehicleSpecNotes).values({
        vehicleId,
        body: trimmed,
        sortOrder: noteOrder,
      });
    }
  });
}