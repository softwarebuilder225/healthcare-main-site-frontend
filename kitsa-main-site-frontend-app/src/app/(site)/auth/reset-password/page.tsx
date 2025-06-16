"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

const ResetPasswordPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Extract email and token from URL parameters
    const email = searchParams?.get("email");
    const token = searchParams?.get("token");

    if (!email || !token) {
      toast.error("Invalid password reset link");
      router.push("/");
      return;
    }

    // Redirect to home page with a flag to open the reset password modal
    router.push("/");
    // After navigation completes, wait a moment for the header component to mount
    setTimeout(() => {
      // Create and dispatch custom event WITH THE TOKEN AND EMAIL
      const openResetPasswordModal = new CustomEvent("openResetPasswordModal", {
        detail: {
          token,
          email
        }
      });

      window.dispatchEvent(openResetPasswordModal);
    }, 100); // Small delay to ensure the header component is mounted
  }, [router, searchParams]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <h2 className="text-xl font-medium">Verifying your email...</h2>
        <p className="text-muted-foreground">Please wait a moment</p>
      </div>
    </div>
  );
};

export default ResetPasswordPage;