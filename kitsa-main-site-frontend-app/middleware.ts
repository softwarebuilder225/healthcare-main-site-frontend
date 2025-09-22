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
  const redirectUrl = request.nextUrl.clone();

  // Handle SEO redirects for canonical URLs
  // Force HTTPS in production
  if (
    process.env.NODE_ENV === "production" &&
    request.headers.get("x-forwarded-proto") === "http"
  ) {
    redirectUrl.protocol = "https:";
    return NextResponse.redirect(redirectUrl, 301); // Permanent redirect
  }

  // Redirect www to non-www for canonical URLs
  if (redirectUrl.hostname.startsWith("www.")) {
    redirectUrl.hostname = redirectUrl.hostname.replace("www.", "");
    return NextResponse.redirect(redirectUrl, 301); // Permanent redirect
  }

  // Remove trailing slashes except for root
  if (pathname !== "/" && pathname.endsWith("/")) {
    redirectUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(redirectUrl, 301); // Permanent redirect
  }

  // Get real client IP for all requests
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = forwarded
    ? forwarded.split(",")[0].trim()
    : request.headers.get("x-real-ip") || request.ip;

  // Clone the request headers and add real client info for device fingerprinting
  const requestHeaders = new Headers(request.headers);

  // Set real client IP using backend-allowed headers
  if (realIp) {
    requestHeaders.set("X-Real-IP", realIp);
    requestHeaders.set("X-Client-IP", realIp);
  }

  // Forward User-Agent for device fingerprinting
  const userAgent = request.headers.get("user-agent");
  if (userAgent) {
    requestHeaders.set("User-Agent", userAgent);
  }

  // Set forwarded headers for device fingerprinting
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    requestHeaders.set("X-Forwarded-For", forwardedFor);
  }

  // Set protocol and host for device fingerprinting
  const protocol = request.nextUrl.protocol.replace(":", "");
  const host = request.nextUrl.host;
  requestHeaders.set("X-Forwarded-Proto", protocol);
  requestHeaders.set("X-Forwarded-Host", host);

  // Check if the current route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // If this isn't a protected route, continue with modified headers
  if (!isProtectedRoute) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  console.log("Middleware checking auth for protected route:", pathname);

  // Get the authentication token from the request cookies
  const accessToken = request.cookies.get("kitsa_access_token")?.value;
  const refreshToken = request.cookies.get("kitsa_refresh_token")?.value;

  // If user is already authenticated, continue with modified headers
  if (
    (accessToken && accessToken.trim() !== "") ||
    (refreshToken && refreshToken.trim() !== "")
  ) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  console.log("No auth token found, redirecting to home with requireAuth=true");

  // If no auth token is found, redirect to the home page with requireAuth parameter
  const authRedirectUrl = request.nextUrl.clone();
  authRedirectUrl.pathname = "/";
  authRedirectUrl.searchParams.set("requireAuth", "true");
  authRedirectUrl.searchParams.set("redirect", pathname);

  return NextResponse.redirect(authRedirectUrl);
}

// This is critical - config must match all protected routes and API routes
export const config = {
  matcher: [
    // SEO redirects - match all pages for canonical URL handling
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
