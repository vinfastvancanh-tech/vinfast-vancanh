import { NextResponse } from "next/server";

/** CDN + browser cache for marketing BFF (aligned with page revalidate=60). */
export const MARKETING_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=300";

export function marketingJsonResponse(
  data: unknown,
  init?: ResponseInit,
): NextResponse {
  const headers = new Headers(init?.headers);
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", MARKETING_CACHE_CONTROL);
  }
  return NextResponse.json(data, { ...init, headers });
}