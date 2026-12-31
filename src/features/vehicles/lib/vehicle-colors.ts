export type VehicleColorVariant = {
  id: string;
  label: string;
  imageSrc: string;
  sort: number;
  /** Mã màu chấm swatch PDP — từ bảng palette khi lưu catalog. */
  colorCode: string;
  /** Key palette (`do-tuoi`, `xam-xi-mang`, …) — admin chọn, server materialize. */
  colorKey?: string;
};

/** Mặc định hợp lệ trong gallery; nếu id cũ (đổi tên màu) thì lấy màu đầu. */
export function resolveDefaultColorId(
  variants: VehicleColorVariant[],
  defaultColorId?: string | null,
): string | null {
  if (variants.length === 0) return null;
  if (defaultColorId && variants.some((v) => v.id === defaultColorId)) {
    return defaultColorId;
  }
  return variants[0]?.id ?? null;
}

/** PDP pill: "VinFast Amio S màu Đỏ Tươi" → "Đỏ Tươi". */
export function shortColorLabel(label: string): string {
  const match = label.match(/màu\s+(.+)$/iu);
  if (match?.[1]) return match[1].trim();
  const em = label.split("—").pop()?.trim();
  if (em) return em;
  return label;
}

export function pickHeroImage(
  variants: VehicleColorVariant[],
  defaultColorId?: string | null,
): string | null {
  if (variants.length === 0) return null;
  const id = resolveDefaultColorId(variants, defaultColorId);
  if (id) {
    const found = variants.find((v) => v.id === id);
    if (found) return found.imageSrc;
  }
  return variants[0]?.imageSrc ?? null;
}