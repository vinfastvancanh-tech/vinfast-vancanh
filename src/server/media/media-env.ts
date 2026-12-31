function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function publicAppBaseUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Hostnames allowed for next/image (proxy `/api/media` + optional CDN URLs). */
export function getMediaImageHostnames(): string[] {
  const hosts = new Set<string>();

  for (const raw of [
    process.env.MEDIA_PUBLIC_BASE_URL,
    process.env.MEDIA_CDN_URL,
    process.env.MEDIA_EXTRA_IMAGE_ORIGINS,
  ]) {
    if (!raw?.trim()) continue;
    for (const part of raw.split(",")) {
      const token = part.trim();
      if (!token) continue;
      try {
        const host = token.includes("://")
          ? new URL(token).hostname
          : token.replace(/^\/+|\/+$/g, "");
        if (host) hosts.add(host);
      } catch {
        /* skip invalid */
      }
    }
  }

  for (const raw of [
    process.env.APP_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]) {
    if (!raw?.trim()) continue;
    try {
      hosts.add(new URL(raw).hostname);
    } catch {
      /* skip */
    }
  }

  return [...hosts];
}

export function getMediaProxyBaseUrl(): string {
  return `${trimSlash(publicAppBaseUrl())}/api/media`;
}