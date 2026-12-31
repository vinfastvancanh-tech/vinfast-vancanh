/** Danh sách màu mặc định — seed migration + `pnpm db:seed-palette`. */
export type VehicleColorPaletteSeedRow = {
  colorKey: string;
  name: string;
  colorCode: string;
  sortOrder: number;
};

export const VEHICLE_COLOR_PALETTE_SEED: VehicleColorPaletteSeedRow[] = [
  { colorKey: "do-tuoi", name: "Đỏ Tươi", colorCode: "#E4002B", sortOrder: 1 },
  {
    colorKey: "trang-ngoc-trai",
    name: "Trắng Ngọc Trai",
    colorCode: "#E8E8E8",
    sortOrder: 2,
  },
  { colorKey: "xanh-ngoc", name: "Xanh Ngọc", colorCode: "#8FBCBB", sortOrder: 3 },
  { colorKey: "den-bong", name: "Đen Bóng", colorCode: "#1A1A1A", sortOrder: 4 },
  {
    colorKey: "xam-xi-mang",
    name: "Xám Xi Măng",
    colorCode: "#9AA0A6",
    sortOrder: 5,
  },
  { colorKey: "xanh-duong", name: "Xanh Dương", colorCode: "#1E88E5", sortOrder: 6 },
  { colorKey: "vang", name: "Vàng", colorCode: "#F5C400", sortOrder: 7 },
  { colorKey: "nau", name: "Nâu", colorCode: "#6D4C41", sortOrder: 8 },
  { colorKey: "tim", name: "Tím", colorCode: "#7B1FA2", sortOrder: 9 },
];