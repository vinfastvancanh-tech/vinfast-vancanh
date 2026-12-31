import { isVerifiedShowroomAddress } from "@/features/seo/lib/dealer-postal-address";

/** Verified Google Maps place link for the current single showroom.
 * The CMS query was checked to resolve the same place. The query also renders
 * a working embedded map; a /maps/place/ URL with output=embed does not.
 */
export const VERIFIED_SHOWROOM_MAP_URL =
  "https://www.google.com/maps/place/Vinfast+V%C3%A2n+Canh/@21.0348508,105.737097,17z/data=!3m1!4b1!4m6!3m5!1s0x313455001c667641:0xab61b20a253752e3!8m2!3d21.0348508!4d105.737097!16s%2Fg%2F11zx_6x10s";
export const VERIFIED_SHOWROOM_MAP_QUERY =
  "https://www.google.com/maps/search/?api=1&query=Vinfast%20V%C3%A2n%20Canh%2C%20S%C6%A1n%20%C4%90%E1%BB%93ng%2C%20H%C3%A0%20N%E1%BB%99i";

/** Only replace the exact, verified current link and address. A CMS edit to
 * another location/link is authoritative and must not be overridden.
 */
export function verifiedShowroomMapTargets(
  addressLine: string | undefined,
  mapsUrl: string | undefined,
): { link: string; embedSource: string } | undefined {
  if (!isVerifiedShowroomAddress(addressLine)) return undefined;
  const candidate = mapsUrl?.trim();
  if (candidate !== VERIFIED_SHOWROOM_MAP_QUERY &&
      candidate !== VERIFIED_SHOWROOM_MAP_URL) return undefined;
  return {
    link: VERIFIED_SHOWROOM_MAP_URL,
    embedSource: VERIFIED_SHOWROOM_MAP_QUERY,
  };
}
