"use client";

import { useEffect, ReactNode, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";
import {
  isRouteAccessible,
  getActiveOrgType,
  getAccessibleApps,
} from "@/utils/appPermissions";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const { isAuthenticated, openSignInModal, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuthAndPermissions = async () => {
      // Wait for AuthContext to finish initialization
      if (loading) {
        return;
      }

      if (!isAuthenticated) {
        // Store the current path for redirect after login
        const currentPath = pathname || "/";
        const encodedRedirect = encodeURIComponent(currentPath);

        // Store redirect path in localStorage for after login
        localStorage.setItem("login-redirect", currentPath);

        // Open the sign-in modal
        openSignInModal();

        // Redirect to sign-in page with the redirect parameter
        router.push(`/?redirect=${encodedRedirect}`);
      } else {
        // User is authenticated, check route access using app-based permissions
        try {
          const orgType = getActiveOrgType();
          const accessibleApps = await getAccessibleApps();

          const activeOrganization = localStorage.getItem("active-org")
            ? JSON.parse(localStorage.getItem("active-org") || "{}")
            : null;

          if (activeOrganization?.org_uq_id === "ko-960b00de" || activeOrganization?.profile_id === "ernst-young-f0bfd0") {
            accessibleApps.push("site-agent");
          }

          const isAccessible = await isRouteAccessible(
            pathname,
            orgType,
            accessibleApps
          );

          console.log("Route access check:", { pathname, orgType, isAccessible, accessibleApps });

          if (!isAccessible) {
            console.log(
              "Route not accessible based on app permissions:",
              pathname
            );

            // Redirect to home with access denied message
            const accessDeniedUrl = new URL("/", window.location.origin);
            // accessDeniedUrl.searchParams.set("accessDenied", "true");
            // accessDeniedUrl.searchParams.set("redirect", pathname);

            router.replace(accessDeniedUrl.toString());
            return;
          }
        } catch (error) {
          console.error("Error checking route permissions:", error);
          // On error, allow access to prevent blocking users
        }
      }

      setIsChecking(false);
    };

    checkAuthAndPermissions();
  }, [isAuthenticated, loading, openSignInModal, router, pathname]);

  // Show loader while checking authentication
  if (loading || isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Only render children if authenticated
  return isAuthenticated ? <>{children}</> : null;
};

export default RequireAuth;
