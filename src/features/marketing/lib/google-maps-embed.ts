import { normalizeExternalUrl } from "@/features/marketing/lib/external-url";

/** Chuyển link Maps (tìm kiếm / địa điểm / embed) sang URL iframe embed. */
export function googleMapsEmbedSrc(mapsUrl: string): string | null {
  const raw = normalizeExternalUrl(mapsUrl);
  if (!raw) return null;

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "google.com" && url.pathname.startsWith("/maps/embed")) {
      return raw;
    }

    const query =
      url.searchParams.get("query") ??
      url.searchParams.get("q") ??
      url.searchParams.get("query_place_id");

    if (query) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&hl=vi&z=16&output=embed`;
    }

    if (host.includes("google.") && url.pathname.includes("/maps/place/")) {
      const path = `${url.pathname}${url.search}`;
      return `https://www.google.com${path}${path.includes("?") ? "&" : "?"}output=embed`;
    }

    if (host === "maps.google.com" || host === "goo.gl") {
      return `${raw}${raw.includes("?") ? "&" : "?"}output=embed`;
    }
  } catch {
    return null;
  }

  return null;
}