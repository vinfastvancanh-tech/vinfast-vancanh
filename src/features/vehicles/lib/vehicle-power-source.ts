const SWAP_MODELS = new Set(["amio-s", "evo", "evo-lite", "feliz-ii", "flazz-max", "kinet", "kyo", "viper"]);
const DUAL_CAPABLE_MODELS = new Set(["evo-grand", "evo-grand-ii", "evo-grand-limited", "evo-grand-lite", "evo-grand-premia", "feliz-2025", "feliz-2027", "flazz", "vero-x"]);
const DUAL_MODELS = new Set(["sadie", "rasad"]);
const SINGLE_FIXED_MODELS = new Set(["amio", "amio-s2", "zgoo"]);

export function vehiclePowerSourceLabel(slug: string): string {
  if (slug === "evo-lite-neo") return "Xe dùng ắc quy 12V";
  if (SWAP_MODELS.has(slug)) return "Xe đổi pin";
  if (DUAL_CAPABLE_MODELS.has(slug)) return "Hỗ trợ lắp 2 pin";
  if (DUAL_MODELS.has(slug)) return "Xe máy điện 2 pin";
  if (SINGLE_FIXED_MODELS.has(slug)) return "Xe máy điện kèm pin";
  return "Xe máy điện VinFast";
}
export function vehicleIncludedEnergyLabel(slug: string): string {
  return slug === "evo-lite-neo" ? "Kèm ắc quy" : "Kèm pin";
}
