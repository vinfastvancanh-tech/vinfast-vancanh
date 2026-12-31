// Normalize only the dealership's own absolute URLs; leave third-party links intact.
export function normalizeDealerLink(href: string): string;
export function normalizeDealerLink(href: string | undefined): string | undefined;
export function normalizeDealerLink(href: string | undefined) {
  if (!href || !/^https?:\/\//i.test(href)) return href;
  try {
    const url = new URL(href);
    if (
      url.username || url.password || url.port ||
      !["vinfastvancanh.vn", "www.vinfastvancanh.vn"].includes(url.hostname)
    ) return href;
    return `https://vinfastvancanh.vn${url.pathname}${url.search}${url.hash}`;
  } catch {
    return href;
  }
}

// Only the verified dealer host and unambiguous same-origin relative links
// are editorial internal links. Do not mistake protocol-relative, credentialed,
// lookalike, non-HTTP(S) or backslash URLs for internal targets.
export function isDealerInternalLink(href: string | undefined): boolean {
  if (!href) return false;
  const value = href.trim();
  if (!value || /[\\\u0000-\u001f\u007f]/.test(value) || value.startsWith("//")) {
    return false;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
    return false;
  }
  try {
    const url = new URL(value, "https://vinfastvancanh.vn");
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username && !url.password && !url.port &&
      ["vinfastvancanh.vn", "www.vinfastvancanh.vn"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

// Remove the editor's default nofollow from editorial internal links only.
// Retain all existing external attributes, and do not promote paid/UGC links.
export function normalizeArticleLinkRel(
  href: string | undefined,
  rel: string | undefined,
): string | undefined {
  if (!rel || !isDealerInternalLink(href)) return rel;
  const tokens = rel.trim().split(/\s+/);
  if (tokens.some((token) => /^(sponsored|ugc)$/i.test(token))) return rel;
  if (!tokens.some((token) => /^nofollow$/i.test(token))) return rel;
  return tokens.filter((token) => !/^nofollow$/i.test(token)).join(" ");
}

type ArticleVehicle = { name: string; slug: string };

function normalizeModelText(text: string) {
  return text
    .normalize("NFC")
    .toLocaleLowerCase("vi")
    .replace(/\s+/g, " ")
    .trim();
}

function isWordChar(char: string | undefined) {
  return !!char && /[a-z0-9\u00c0-\u024f\u1e00-\u1eff]/i.test(char);
}

// Avoid degrading an explicit variant mention to a shorter family name, even
// when that specific variant is unpublished or missing from the catalogue.
const modelSuffix = /^(?:\s+|\s*[-–]\s*)(?:grand|lite|max|premia|limited|plus|pro|neo|ii|iii|iv|20\d{2})(?![a-z0-9])/i;

export function findArticleVehicles<T extends ArticleVehicle>(
  title: string,
  vehicles: readonly T[],
): T[] {
  const normalizedTitle = normalizeModelText(title);
  const candidates = vehicles
    .filter((v) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(v.slug))
    .map((vehicle) => ({
      vehicle,
      name: normalizeModelText(vehicle.name).replace(/^vinfast\s+/, ""),
    }))
    .filter(({ name }) => !!name)
    .sort((a, b) => b.name.length - a.name.length);
  const matches: { start: number; end: number; vehicle: T }[] = [];

  for (const { name, vehicle } of candidates) {
    let start = normalizedTitle.indexOf(name);
    while (start >= 0) {
      const end = start + name.length;
      const overlapping = matches.some((m) => start < m.end && end > m.start);
      if (
        !isWordChar(normalizedTitle[start - 1]) &&
        !isWordChar(normalizedTitle[end]) &&
        !modelSuffix.test(normalizedTitle.slice(end)) &&
        !overlapping
      ) {
        matches.push({ start, end, vehicle });
      }
      start = normalizedTitle.indexOf(name, end);
    }
  }

  // Avoid duplicates; keep the sequence used in the article heading.
  const seen = new Set<string>();
  return matches
    .sort((a, b) => a.start - b.start)
    .map(({ vehicle }) => vehicle)
    .filter((vehicle) => {
      if (seen.has(vehicle.slug)) return false;
      seen.add(vehicle.slug);
      return true;
    });
}
