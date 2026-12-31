import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { legacyVehiclePath } from "@/features/marketing/lib/legacy-vehicle-links";
import {
  getAdminSiteHostname,
  getPublicSiteHostname,
  hostSplitEnabled,
  isLocalDevHost,
} from "@/features/marketing/lib/site-hosts";

function httpsOrigin(host: string): string {
  return `https://${host}`;
}

export function middleware(request: NextRequest) {
  const hostHeader = request.headers.get("host") ?? "";
  const host = hostHeader.split(":")[0].toLowerCase();
  // The reverse proxy still needs a DNS record and valid HTTPS certificate for www.
  const dealerHost = host === "vinfastvancanh.vn" || host === "www.vinfastvancanh.vn";
  const legacy = dealerHost ? legacyVehiclePath(request.nextUrl.pathname) : null;
  if (host === "www.vinfastvancanh.vn" || legacy) {
    const dest = new URL("https://vinfastvancanh.vn");
    dest.pathname = legacy ?? request.nextUrl.pathname;
    dest.search = request.nextUrl.search;
    return NextResponse.redirect(dest, 308);
  }
  if (!hostSplitEnabled()) {
    return NextResponse.next();
  }
  const publicHost = getPublicSiteHostname()!;
  const adminHost = getAdminSiteHostname()!;

  if (isLocalDevHost(host)) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;

  if (host === publicHost) {
    if (pathname.startsWith("/admin") || pathname === "/login") {
      const dest = new URL(pathname + search, httpsOrigin(adminHost));
      return NextResponse.redirect(dest, 307);
    }
    return NextResponse.next();
  }

  if (host === adminHost) {
    if (
      pathname.startsWith("/admin") ||
      pathname === "/login" ||
      pathname.startsWith("/api")
    ) {
      return NextResponse.next();
    }
    const dest = new URL(pathname + search, httpsOrigin(publicHost));
    return NextResponse.redirect(dest, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|assets/).*)",
  ],
};