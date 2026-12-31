/** Hostname domain chính (khách) — từ SEO_CANONICAL_URL hoặc APP_URL. */
export function getPublicSiteHostname(): string | null {
  const raw =
    process.env.SEO_CANONICAL_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

/** Hostname admin riêng, vd. `admin.vinfastvancanh.vn` */
export function getAdminSiteHostname(): string | null {
  const raw = process.env.ADMIN_PUBLIC_HOST?.trim();
  if (!raw) return null;
  return raw.replace(/^https?:\/\//, "").split("/")[0] ?? null;
}

export function isLocalDevHost(host: string): boolean {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".local")
  );
}

export function hostSplitEnabled(): boolean {
  return Boolean(getPublicSiteHostname() && getAdminSiteHostname());
}