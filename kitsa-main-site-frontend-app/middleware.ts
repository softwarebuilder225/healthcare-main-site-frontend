import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Array of routes that require authentication
const PROTECTED_ROUTES = [
  "/saved-sites",
  "/account-settings",
  "/my-volunteers",
  "/my-protocols",
  "/manage-sites",
  "/site-agent",
  "/trial-finder",
  "/prescreening",
  "/protocol-agent",
  "/kitsa-admin",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the current route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // If this isn't a protected route, skip middleware
  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  console.log("Middleware checking auth for protected route:", pathname);

  // Get the authentication token from the request cookies
  const accessToken = request.cookies.get("kitsa_access_token")?.value;
  const refreshToken = request.cookies.get("kitsa_refresh_token")?.value;

  // If user is already authenticated, let them access the protected route
  if (
    (accessToken && accessToken.trim() !== "") ||
    (refreshToken && refreshToken.trim() !== "")
  ) {
    return NextResponse.next();
  }

  console.log("No auth token found, redirecting to home with requireAuth=true");

  // If no auth token is found, redirect to the home page with requireAuth parameter
  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.searchParams.set("requireAuth", "true");
  url.searchParams.set("redirect", pathname);

  return NextResponse.redirect(url);
}

// This is critical - config must match all protected routes
export const config = {
  matcher: [
    "/saved-sites",
    "/saved-sites/:path*",
    "/account-settings",
    "/account-settings/:path*",
    "/my-volunteers",
    "/my-volunteers/:path*",
    "/my-protocols",
    "/my-protocols/:path*",
    "/manage-sites",
    "/manage-sites/:path*",
    "/site-agent",
    "/site-agent/:path*",
    "/trial-finder",
    "/trial-finder/:path*",
    "/prescreening",
    "/prescreening/:path*",
    "/protocol-agent",
    "/protocol-agent/:path*",
    "/kitsa-admin",
    "/kitsa-admin/:path*",
    // Add other protected routes here with and without trailing paths
  ],
};
