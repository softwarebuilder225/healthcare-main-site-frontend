"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const NotFound = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to homepage after a short delay
    const redirectTimer = setTimeout(() => {
      router.replace("/l");
    }, 1500); // Add a small delay so users can see the loading state

    // Clear timeout on component unmount
    return () => clearTimeout(redirectTimer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      {/* Use the same loading spinner as in saved-sites */}
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>

      <h2 className="text-xl font-medium text-foreground mb-2">Redirecting...</h2>
      <p className="text-sm text-muted-foreground">Taking you to the sites</p>
    </div>
  );
};

export default NotFound;
