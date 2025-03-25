// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Get auth token from cookies
  const authToken = request.cookies.get("auth-token")?.value;
  const path = request.nextUrl.pathname;

  // All paths under the (auth) route group should be protected
  // This covers /sites, /sponsors, /dashboard, etc.
  if (path.startsWith("/(auth)")) {
    if (!authToken) {
      // Redirect to home with query param to open sign-in modal
      const redirectUrl = new URL("/", request.url);
      redirectUrl.searchParams.set("requireAuth", "true");
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/(auth)/:path*"],
};
