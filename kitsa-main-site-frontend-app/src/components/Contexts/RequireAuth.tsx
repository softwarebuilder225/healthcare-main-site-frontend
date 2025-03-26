"use client";

import { useEffect, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

interface RequireAuthProps {
  children: ReactNode;
}

export default function RequireAuth({ children }: RequireAuthProps) {
  const { isAuthenticated, openSignInModal } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      console.log('RequireAuth: User not authenticated, opening sign-in modal');
      // Open the sign-in modal when user is not authenticated
      openSignInModal();
      
      // Redirect to home with the intended destination in the URL
      const url = new URL(window.location.href);
      url.pathname = '/';
      url.searchParams.set('redirect', pathname);
      router.push(url.pathname + url.search);
    }
  }, [isAuthenticated, openSignInModal, router, pathname]);

  // If authenticated, render children, otherwise render null
  return isAuthenticated ? <>{children}</> : null;
}