/** Entry bảng màu — nguồn DB `vehicle_color_palette`. */
export type VehicleColorPaletteEntry = {
  id?: string;
  key: string;
  name: string;
  colorCode: string;
  sortOrder?: number;
  isActive?: boolean;
};

/** Suy ra colorKey từ dữ liệu cũ (seed / label dài). */
export function inferVehicleColorKey(
  palette: VehicleColorPaletteEntry[],
  input: {
    colorKey?: string | null;
    colorCode?: string | null;
    label?: string;
    id?: string;
  },
): string | null {
  const byKey = new Map(palette.map((e) => [e.key, e]));
  if (input.colorKey && byKey.has(input.colorKey)) return input.colorKey;
  if (input.colorCode) {
    const hit = palette.find(
      (p) => p.colorCode.toLowerCase() === input.colorCode!.toLowerCase(),
    );
    if (hit) return hit.key;
  }
  const haystack = `${input.label ?? ""} ${input.id ?? ""}`.toLowerCase();
  for (const p of palette) {
    const needle = p.name.toLowerCase();
    if (haystack.includes(needle.replace(/\s+/g, " "))) return p.key;
    if (haystack.includes(p.key.replace(/-/g, " "))) return p.key;
    if (haystack.includes(p.key)) return p.key;
  }
  return null;
}

export function getPaletteEntry(
  palette: VehicleColorPaletteEntry[],
  colorKey: string,
): VehicleColorPaletteEntry | undefined {
  return palette.find((p) => p.key === colorKey);
}