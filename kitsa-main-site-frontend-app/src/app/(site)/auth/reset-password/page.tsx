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

      // Auto redirect after showing error for 3 seconds
      setTimeout(() => {
        router.push("/");
      }, 3000);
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
          {/* Error Icon */}
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>

          {/* Error Message */}
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Invalid Reset Link
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={() => router.push("/")}
              className="w-full bg-primary hover:bg-primary-600 text-white font-medium py-3 px-4 rounded-lg transition-colors"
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
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Request New Reset Link
            </button>
          </div>

          {/* Auto redirect notice */}
          <p className="text-sm text-gray-500">
            Redirecting to home page in a few seconds...
          </p>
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
