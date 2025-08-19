"use client";

import { useEffect, ReactNode, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAuth } from "./AuthContext";
import { useUserPermissions } from "@/hooks/useUserPermissions";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const { isAuthenticated, openSignInModal, loading, user } = useAuth();
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);
  const permissions = useUserPermissions();

  // Check if user has access to the current route
  const hasRouteAccess = () => {
    // If user is a Kitsa user, they have access to all routes
    if (permissions.isKitsaUser) {
      return true;
    }

    // For non-Kitsa users, check if the current path is in allowed routes
    const isAllowedRoute = permissions.allowedRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );

    return isAllowedRoute;
  };

  useEffect(() => {
    // Wait for NextAuth and our AuthContext to finish initialization
    if (loading || status === "loading") {
      return;
    }

    // Check if user is authenticated through either NextAuth or our AuthContext
    const isUserAuthenticated = status === "authenticated" || isAuthenticated;

    if (!isUserAuthenticated) {
      // Store the current path for redirect after login
      const currentPath = pathname || "/";
      const encodedRedirect = encodeURIComponent(currentPath);

      // Open the sign-in modal
      openSignInModal();

      // Redirect to sign-in page with the redirect parameter
      router.push(`/?redirect=${encodedRedirect}`);
    } else {
      // User is authenticated, check route access
      if (!hasRouteAccess()) {
        // Redirect non-Kitsa users to homepage if they try to access restricted routes
        router.push("/s");
        return;
      }
    }

    setIsChecking(false);
  }, [
    isAuthenticated,
    loading,
    status,
    openSignInModal,
    router,
    pathname,
    permissions,
  ]);

  // Show loader while checking authentication
  if (loading || status === "loading" || isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Only render children if authenticated and has route access
  return isAuthenticated || status === "authenticated" ? <>{children}</> : null;
};

export default RequireAuth;
