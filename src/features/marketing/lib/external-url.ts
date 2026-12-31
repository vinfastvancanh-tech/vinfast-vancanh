import type { SocialLinks } from "@/features/marketing/lib/landing-site-settings";

/**
 * Chuẩn hoá URL ngoài: `youtube.com/@ch` → `https://youtube.com/@ch`.
 * Tránh href tương đối (vd. `abc` → `/abc` trên localhost).
 */
export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (/^(mailto:|tel:)/i.test(trimmed)) return trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const href = new URL(trimmed).href;
      return isPublicWebHostname(new URL(href).hostname) ? href : "";
    } catch {
      return "";
    }
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }

  const bare = trimmed.replace(/^\/+/, "");
  if (!isPublicWebHostname(bare.split("/")[0] ?? "")) {
    return "";
  }
  return `https://${bare}`;
}

/** Bỏ placeholder kiểu `abc` (không có TLD) — tránh footer link hỏng. */
function isPublicWebHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (!h || h === "localhost" || h.endsWith(".localhost")) return true;
  return h.includes(".") || h.includes(":");
}

export function normalizeSocialLinks(links: SocialLinks | undefined): SocialLinks {
  if (!links) return {};
  const out: SocialLinks = {};
  for (const [key, value] of Object.entries(links)) {
    const normalized = normalizeExternalUrl(value ?? "");
    if (normalized) {
      out[key as keyof SocialLinks] = normalized;
    }
  }
  return out;
}