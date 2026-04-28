"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const ResetPasswordPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string>("");
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    // Extract email and token from URL parameters
    const email = searchParams?.get("email");
    const token = searchParams?.get("token");

    if (!email || !token) {
      setError(
        "Invalid or expired password reset link. Please request a new one."
      );
      setIsValid(false);
    } else {
      setIsValid(true);

      // Proceed with normal flow
      router.push("/");
      setTimeout(() => {
        const openResetPasswordModal = new CustomEvent(
          "openResetPasswordModal",
          {
            detail: {
              token,
              email,
            },
          }
        );
        window.dispatchEvent(openResetPasswordModal);
      }, 100);
    }
  }, [router, searchParams]);

  if (isValid === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="max-w-md w-full text-center space-y-6">
          {/* Error Message */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Invalid Reset Link
            </h2>
            <p className="text-muted-foreground mb-6">{error}</p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={() => router.push("/")}
              className="w-full bg-primary hover:bg-primary text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Go to Home
            </button>
            <button
              onClick={() => {
                router.push("/");
                setTimeout(() => {
                  const openForgotPasswordModal = new CustomEvent(
                    "openForgotPasswordModal"
                  );
                  window.dispatchEvent(openForgotPasswordModal);
                }, 100);
              }}
              className="w-full border border-border hover:bg-background text-foreground font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Request New Reset Link
            </button>
          </div>
        </div>
      </div>
    );
  }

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
