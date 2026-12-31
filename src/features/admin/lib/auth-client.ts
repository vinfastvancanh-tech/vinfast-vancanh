import { createAuthClient } from "better-auth/react";

/** Luôn gọi /api/auth cùng origin với trang (tránh Failed to fetch khi mở qua IP/LAN hoặc NEXT_PUBLIC_APP_URL lệch). */
function resolveAuthBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.APP_URL ??
    "http://localhost:3000"
  );
}

export const authClient = createAuthClient({
  baseURL: resolveAuthBaseUrl(),
});