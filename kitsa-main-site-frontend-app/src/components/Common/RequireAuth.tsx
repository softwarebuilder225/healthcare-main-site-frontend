// src/components/Auth/RequireAuth.tsx
"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../Auth/AuthContext";

interface RequireAuthProps {
  children: ReactNode;
}

export default function RequireAuth({ children }: RequireAuthProps) {
  const { isAuthenticated, openSignInModal } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      // Open the sign-in modal when user is not authenticated
      openSignInModal();

      // Optionally, you can redirect to home page if you want
      // router.push('/');
    }
  }, [isAuthenticated, openSignInModal, router]);

  // If authenticated, render children, otherwise render null
  return isAuthenticated ? <>{children}</> : null;
}
