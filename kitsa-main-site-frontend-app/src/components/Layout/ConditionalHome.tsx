// src/components/Home/ConditionalHome.tsx
"use client";

import { useAuth } from "@/components/Auth/AuthContext";
import { useEffect, useState } from "react";
import Home from "@/app/(site)/Home";
import AuthHomePage from "../../app/(auth)/home";

export default function ConditionalHome() {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Short delay to ensure auth state is loaded
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Render different components based on authentication status
  return isAuthenticated ? <AuthHomePage /> : <Home />;
}
