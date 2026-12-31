// Public, quantity-free shape. These are broad source color groups, not swatch IDs.
export const STOCK_COLOR_GROUPS = [
  "Đen", "Trắng", "Xám", "Hồng", "Đỏ", "Vàng", "Nâu",
  "Vàng Cát", "Xanh Rêu", "Xanh Than", "Xanh Oliu", "Tím",
] as const;

type ColorGroup = (typeof STOCK_COLOR_GROUPS)[number];
type ModelAvailability = { slug: string; availableColorGroups: ColorGroup[] };
export type PublicStockSnapshot = {
  observedAt: string;
  sourceModifiedAt: string;
  validUntil: string;
  models: ModelAvailability[];
};

const colors = new Set<string>(STOCK_COLOR_GROUPS);
const id = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const observationMaxMs = 12 * 60 * 60 * 1000;
const sourceMaxMs = 24 * 60 * 60 * 1000;
const canonicalUtc = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
function invalidOrMs(value: unknown): number {
  if (typeof value !== "string" || !canonicalUtc.test(value)) return NaN;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value ? ms : NaN;
}
const exactKeys = (obj: unknown, keys: string[]): obj is Record<string, unknown> =>
  !!obj && typeof obj === "object" && !Array.isArray(obj) &&
  Object.keys(obj).length === keys.length &&
  keys.every((key) => Object.prototype.hasOwnProperty.call(obj, key));

/** A stale, malformed, future, ambiguous or non-redacted file yields no claim.
 * Observation and global file modification are independently bounded, neither
 * proves live availability. The source spreadsheet may display a volatile date.
 */
export function parsePublicStockSnapshot(
  value: unknown, now = new Date(),
): PublicStockSnapshot | null {
  if (!Number.isFinite(now.getTime()) ||
      !exactKeys(value, ["observedAt", "sourceModifiedAt", "validUntil", "models"])) return null;
  const observedAtMs = invalidOrMs(value.observedAt);
  const modifiedAtMs = invalidOrMs(value.sourceModifiedAt);
  const validUntilMs = invalidOrMs(value.validUntil);
  if (![observedAtMs, modifiedAtMs, validUntilMs].every(Number.isFinite) ||
      modifiedAtMs > observedAtMs || observedAtMs > now.getTime() ||
      !Array.isArray(value.models) || value.models.length > 1500) return null;
  const expectedUntil = Math.min(observedAtMs + observationMaxMs, modifiedAtMs + sourceMaxMs);
  if (validUntilMs !== expectedUntil || now.getTime() >= expectedUntil) return null;
  const models: ModelAvailability[] = [];
  const seen = new Set<string>();
  for (const row of value.models) {
    if (!exactKeys(row, ["slug", "availableColorGroups"]) ||
        typeof row.slug !== "string" || row.slug.length > 128 || !id.test(row.slug) ||
        seen.has(row.slug) ||
        !Array.isArray(row.availableColorGroups) ||
        row.availableColorGroups.length === 0 ||
        row.availableColorGroups.length > STOCK_COLOR_GROUPS.length ||
        !row.availableColorGroups.every((color) => typeof color === "string" && colors.has(color)) ||
        new Set(row.availableColorGroups).size !== row.availableColorGroups.length) return null;
    seen.add(row.slug);
    models.push({
      slug: row.slug,
      availableColorGroups: [...row.availableColorGroups] as ColorGroup[],
    });
  }
  return { observedAt: new Date(observedAtMs).toISOString(),
    sourceModifiedAt: new Date(modifiedAtMs).toISOString(),
    validUntil: new Date(expectedUntil).toISOString(), models };
}

/** No match is unknown, never a declaration that a model is out of stock. */
export function matchPublicStockColors(snapshot: unknown, slug: string, now = new Date()) {
  const parsed = parsePublicStockSnapshot(snapshot, now);
  const row = parsed?.models.find((model) => model.slug === slug);
  return parsed && row ? {
    observedAt: parsed.observedAt, availableColorGroups: row.availableColorGroups,
  } : null;
}
