/**
 * Verified physical showroom address; the postcode belongs to xã Sơn Đồng,
 * Hanoi under Decision 2334/QĐ-BKHCN (24 August 2025, Annex I, no. 104).
 * Only enrich the exact known CMS address. A changed location must not inherit
 * this showroom's postcode until independently verified.
 */
const CURRENT_SHOWROOM = "58-60 đường 422b, xã sơn đồng, hà nội";
const VERIFIED_SUFFIXES = new Set([
  "",
  " (đối diện chợ vân canh)",
  " (vân canh, hoài đức cũ; đối diện chợ vân canh)",
]);

function normalizedAddress(value: string): string {
  return value.normalize("NFC").trim().toLocaleLowerCase("vi-VN")
    .replace(/[–—−]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, " ");
}

export function isVerifiedShowroomAddress(addressLine: string | undefined): boolean {
  if (!addressLine?.trim()) return false;
  const normalized = normalizedAddress(addressLine);
  return normalized.startsWith(CURRENT_SHOWROOM) &&
    VERIFIED_SUFFIXES.has(normalized.slice(CURRENT_SHOWROOM.length));
}

export function buildDealerPostalAddress(addressLine: string | undefined) {
  const line = addressLine?.trim();
  if (!line) return undefined;

  // Preserve any future or ambiguous CMS address verbatim. Do not guess.
  return isVerifiedShowroomAddress(line)
    ? {
        "@type": "PostalAddress",
        streetAddress: "58–60 đường 422B, xã Sơn Đồng",
        addressLocality: "Hà Nội",
        postalCode: "13224",
        addressCountry: "VN",
      }
    : {
        "@type": "PostalAddress",
        streetAddress: line,
        addressCountry: "VN",
      };
}
