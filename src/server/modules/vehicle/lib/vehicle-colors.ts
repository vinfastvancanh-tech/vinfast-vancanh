import type { VehicleColorVariant } from "@/features/vehicles/lib/vehicle-colors";
import type { VehicleColorPaletteEntry } from "@/features/vehicles/lib/vehicle-color-palette";
import {
  getPaletteEntry,
  inferVehicleColorKey,
} from "@/features/vehicles/lib/vehicle-color-palette";
import { slugify } from "@/server/shared/slug";

export type VehicleColorVariantInput = {
  colorKey?: string;
  imageSrc: string;
  sort: number;
  id?: string;
  label?: string;
  colorCode?: string;
};

/** Server: ghép tên xe + màu palette DB → id/label/colorCode lưu gallery. */
export function materializeColorVariants(
  vehicleName: string,
  vehicleSlug: string,
  rows: VehicleColorVariantInput[],
  palette: VehicleColorPaletteEntry[],
): VehicleColorVariant[] {
  const slug = slugify(vehicleSlug || vehicleName);
  const seen = new Set<string>();

  return rows
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .map((row, index) => {
      const colorKey =
        row.colorKey ??
        inferVehicleColorKey(palette, {
          colorKey: row.colorKey,
          colorCode: row.colorCode,
          label: row.label,
          id: row.id,
        });
      if (!colorKey) {
        throw new Error(
          `Màu thứ ${index + 1}: chọn màu từ danh sách (colorKey).`,
        );
      }
      if (seen.has(colorKey)) {
        throw new Error(`Trùng màu «${colorKey}» — mỗi màu chỉ một lần.`);
      }
      seen.add(colorKey);

      const entry = getPaletteEntry(palette, colorKey);
      if (!entry || entry.isActive === false) {
        throw new Error(`Màu không hợp lệ hoặc đã tắt: ${colorKey}`);
      }

      const id = slugify(`vinfast-${slug}-mau-${entry.key}`);
      const label = `VinFast ${vehicleName.trim()} màu ${entry.name}`;
      return {
        id,
        label,
        imageSrc: row.imageSrc.trim(),
        sort: row.sort ?? index,
        colorCode: entry.colorCode,
        colorKey: entry.key,
      };
    });
}

export function remapDefaultColorId(
  variants: VehicleColorVariant[],
  previousDefaultId?: string | null,
  previousDefaultKey?: string | null,
): string | null {
  if (variants.length === 0) return null;
  if (previousDefaultKey) {
    const byKey = variants.find((v) => v.colorKey === previousDefaultKey);
    if (byKey) return byKey.id;
  }
  if (previousDefaultId) {
    const byId = variants.find((v) => v.id === previousDefaultId);
    if (byId) return byId.id;
  }
  return variants[0]?.id ?? null;
}

export function normalizeColorVariants(
  gallery: unknown,
  fallbackHero: string | null | undefined,
  palette: VehicleColorPaletteEntry[],
): VehicleColorVariant[] {
  if (!Array.isArray(gallery) || gallery.length === 0) {
    if (fallbackHero) {
      return [
        {
          id: "mac-dinh",
          label: "Mặc định",
          imageSrc: fallbackHero,
          sort: 0,
          colorCode: "#9AA0A6",
        },
      ];
    }
    return [];
  }

  const first = gallery[0] as Record<string, unknown>;
  if (typeof first.imageSrc === "string" && typeof first.label === "string") {
    return (gallery as VehicleColorVariant[])
      .map((row) => {
        const colorKey =
          row.colorKey ??
          inferVehicleColorKey(palette, {
            colorKey: row.colorKey,
            colorCode: row.colorCode,
            label: row.label,
            id: row.id,
          });
        const entry = colorKey ? getPaletteEntry(palette, colorKey) : undefined;
        return {
          ...row,
          colorKey: colorKey ?? undefined,
          colorCode: row.colorCode ?? entry?.colorCode ?? "#9AA0A6",
        };
      })
      .slice()
      .sort((a, b) => a.sort - b.sort);
  }

  return (gallery as { src: string; alt: string; sort: number }[])
    .map((item) => {
      const label = item.alt || "Màu";
      const colorKey = inferVehicleColorKey(palette, {
        label,
        id: item.src,
      });
      const entry = colorKey ? getPaletteEntry(palette, colorKey) : undefined;
      return {
        id: slugify(item.alt || item.src),
        label,
        imageSrc: item.src,
        sort: item.sort,
        colorCode: entry?.colorCode ?? "#9AA0A6",
        colorKey: colorKey ?? undefined,
      };
    })
    .sort((a, b) => a.sort - b.sort);
}