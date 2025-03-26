import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Array of routes that require authentication
const PROTECTED_ROUTES = [
  '/saved-sites',
  '/account-settings',
  // Add other protected routes here
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the current route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );
  
  // If this isn't a protected route, skip middleware
  if (!isProtectedRoute) {
    return NextResponse.next();
  }
  
  console.log('Middleware checking auth for protected route:', pathname);
  
  // Get the authentication token from the request cookies
  const authToken = request.cookies.get('auth-token')?.value;
  
  // If user is already authenticated, let them access the protected route
  if (authToken && authToken.trim() !== '') {
    return NextResponse.next();
  }
  
  console.log('No auth token found, redirecting to home with requireAuth=true');
  
  // If no auth token is found, redirect to the home page with requireAuth parameter
  const url = request.nextUrl.clone();
  url.pathname = '/';
  url.searchParams.set('requireAuth', 'true');
  url.searchParams.set('redirect', pathname);
  
  return NextResponse.redirect(url);
}

// This is critical - config must match all protected routes
export const config = {
  matcher: [
    '/saved-sites',
    '/saved-sites/:path*',
    '/account-settings',
    '/account-settings/:path*',
    // Add other protected routes here with and without trailing paths
  ],
};