import { NextResponse, type NextRequest } from "next/server";

// Old bookmarks can reach the homepage even when they include expired login
// codes. Discard the old path and query before redirecting.
export function proxy(request: NextRequest) {
  const headers = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new NextResponse(null, { status: 410, headers });
  }

  return NextResponse.redirect(new URL("/", request.url), { status: 303, headers });
}

export const config = {
  matcher: [
    "/:section(app|design-preview|mission-admin|login|join|missions|groups|profile|people|leaderboard|admin|about|guidelines)/:path*",
    "/auth/callback/:path*",
    "/account/callback/:path*",
  ],
};
