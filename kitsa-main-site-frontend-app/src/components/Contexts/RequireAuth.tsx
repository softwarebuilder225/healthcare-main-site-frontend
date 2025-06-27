"use client";

import { useEffect, ReactNode, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAuth } from "./AuthContext";
import PageLoader from "../Common/PageLoader";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const { isAuthenticated, openSignInModal, loading, user } = useAuth();
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Wait for NextAuth and our AuthContext to finish initialization
    if (loading || status === "loading") {
      return;
    }

    // Check if user is authenticated through either NextAuth or our AuthContext
    const isUserAuthenticated = status === "authenticated" || isAuthenticated;

    if (!isUserAuthenticated) {
      console.log("RequireAuth: User not authenticated, opening sign-in modal");

      // Store the current path for redirect after login
      const currentPath = pathname || '/';
      const encodedRedirect = encodeURIComponent(currentPath);

      // Open the sign-in modal
      openSignInModal();

      // Redirect to sign-in page with the redirect parameter
      router.push(`/?redirect=${encodedRedirect}`);
    } else {
      console.log("RequireAuth: User is authenticated");
    }

    setIsChecking(false);
  }, [isAuthenticated, loading, status, openSignInModal, router, pathname]);

  // Show loader while checking authentication
  if (loading || status === "loading" || isChecking) {
    return <PageLoader />;
  }

  // Only render children if authenticated
  return isAuthenticated || status === "authenticated" ? <>{children}</> : null;
};

export default RequireAuth;
