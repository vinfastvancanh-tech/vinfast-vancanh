// Known catalogue slugs from the public 28/12/2026 vehicle list.
// Match only exact old root paths; never redirect arbitrary 404s to the catalogue.
const legacyVehicleSlugs = new Set([
  "amio","amio-s","amio-s2","evo","evo-grand","evo-grand-ii",
  "evo-grand-limited","evo-grand-lite","evo-grand-premia","evo-lite","evo-lite-neo",
  "feliz-2025","feliz-2027","feliz-ii","flazz","flazz-max","kinet","kyo",
  "rasad","sadie","vero-x","viper","zgoo",
]);
export function legacyVehiclePath(pathname: string): string | null {
  const match = /^\/([a-z0-9-]+)\/?$/.exec(pathname);
  return match && legacyVehicleSlugs.has(match[1]) ? `/xe/${match[1]}` : null;
}
