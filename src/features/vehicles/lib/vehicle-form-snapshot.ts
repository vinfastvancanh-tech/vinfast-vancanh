import {
  resolveDefaultColorId,
  type VehicleColorVariant,
} from "@/features/vehicles/lib/vehicle-colors";

export type VehicleFormSnapshot = {
  name: string;
  category: string;
  priceWithBattery: string;
  priceRentBattery: string;
  colorVariants: VehicleColorVariant[];
  defaultColorId: string | null;
  heroImageSrc: string;
  vinfastSourceUrl: string;
  specNote: string;
  isPublished: boolean;
  sortOrder: number;
  catalogOnlyPriceLabel: boolean;
};

export function createVehicleFormSnapshot(input: {
  name: string;
  category: string;
  priceWithBattery: string;
  priceRentBattery?: string | null;
  colorVariants: VehicleColorVariant[];
  defaultColorId?: string | null;
  heroImageSrc?: string | null;
  vinfastSourceUrl?: string | null;
  specNote?: string | null;
  isPublished: boolean;
  sortOrder: number;
  catalogOnlyPriceLabel: boolean;
}): VehicleFormSnapshot {
  const colorVariants = input.colorVariants.map((v) => ({
    id: v.id,
    label: v.label.trim(),
    imageSrc: v.imageSrc.trim(),
    sort: v.sort,
    colorCode: v.colorCode,
    colorKey: v.colorKey,
  }));
  return {
    name: input.name.trim(),
    category: input.category,
    priceWithBattery: input.priceWithBattery.trim(),
    priceRentBattery: (input.priceRentBattery ?? "").trim(),
    colorVariants,
    defaultColorId: resolveDefaultColorId(
      colorVariants,
      input.defaultColorId,
    ),
    heroImageSrc: (input.heroImageSrc ?? "").trim(),
    vinfastSourceUrl: (input.vinfastSourceUrl ?? "").trim(),
    specNote: (input.specNote ?? "").trim(),
    isPublished: input.isPublished,
    sortOrder: input.sortOrder,
    catalogOnlyPriceLabel: input.catalogOnlyPriceLabel,
  };
}

export function vehicleSnapshotsEqual(
  a: VehicleFormSnapshot,
  b: VehicleFormSnapshot,
) {
  return JSON.stringify(a) === JSON.stringify(b);
}