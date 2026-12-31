export const VEHICLE_CATEGORIES = [
  "Phổ thông",
  "Trung cấp",
  "Cao cấp",
] as const;

export type VehicleCategory = (typeof VEHICLE_CATEGORIES)[number];