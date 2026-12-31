/** URL công khai (auth, link) — APP_URL / BETTER_AUTH_URL. */
export function getPublicAppBaseUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * URL server dùng để tự gọi /api (SSR, Server Actions).
 * Qua ngrok: luôn loopback — tránh HTML cảnh báo ngrok và tunnel vòng.
 */
export function getInternalAppBaseUrl(): string {
  const internal = process.env.INTERNAL_APP_URL?.replace(/\/$/, "");
  if (internal) return internal;
  const publicUrl = process.env.APP_URL ?? "";
  if (isNgrokHost(publicUrl)) {
    return "http://127.0.0.1:3000";
  }
  return getPublicAppBaseUrl();
}

/** @deprecated Prefer getInternalAppBaseUrl for fetch; kept as alias for internal. */
export function getAppBaseUrl(): string {
  return getInternalAppBaseUrl();
}

function isNgrokHost(url: string): boolean {
  return /ngrok-free\.dev|\.ngrok\.io|\.ngrok\.app/i.test(url);
}

/** Header bỏ trang cảnh báo ngrok khi fetch server → server qua tunnel HTTPS. */
export function internalFetchHeaders(
  extra?: Record<string, string>,
): HeadersInit {
  const headers: Record<string, string> = { ...extra };
  if (isNgrokHost(getPublicAppBaseUrl())) {
    headers["ngrok-skip-browser-warning"] = "true";
  }
  return headers;
}

export function trustedAppOrigins(): string[] {
  const origins = new Set<string>([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]);
  const adminHost = process.env.ADMIN_PUBLIC_HOST?.trim();
  if (adminHost) {
    const hostname = adminHost.replace(/^https?:\/\//, "").split("/")[0];
    if (hostname) {
      origins.add(`https://${hostname}`);
      origins.add(`http://${hostname}`);
    }
  }
  for (const raw of [
    process.env.APP_URL,
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.SEO_CANONICAL_URL,
  ]) {
    if (!raw) continue;
    try {
      const url = new URL(raw);
      origins.add(url.origin);
      if (url.hostname === "localhost") {
        origins.add(`${url.protocol}//127.0.0.1:${url.port || (url.protocol === "https:" ? "443" : "80")}`);
      }
    } catch {
      /* ignore invalid */
    }
  }
  return [...origins];
}