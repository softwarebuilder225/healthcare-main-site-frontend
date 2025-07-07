"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyEmail } from "@/app/api/auth/verify-email";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const requestSentRef = useRef(false);

  useEffect(() => {
    // Using ref to track if request was sent across re-renders
    if (requestSentRef.current) {
      return; // Early return if request was already sent
    }

    async function verifyEmailFn() {
      // Set the ref immediately
      requestSentRef.current = true;

      try {
        const email = decodeURIComponent(searchParams.get("email") || "");
        const token = decodeURIComponent(searchParams.get("token") || "");

        if (!email || !token) {
          router.push("/");
          return;
        }

        const response = await verifyEmail({ email, token });

        if (response.success) {
          router.push("/");

          // Set a timeout to trigger the sign-in modal after navigation
          setTimeout(() => {
            // Dispatch event to open the sign-in modal with verification message
            if (typeof window !== "undefined") {
              const event = new CustomEvent("openSignInModal", {
                detail: {
                  message: response.message || "Email verified successfully! Please sign in to continue.",
                  messageType: "success"
                }
              });
              window.dispatchEvent(event);
            }
          }, 500); // Give the router a moment to complete
        } else {
          router.push("/");
        }
      } catch (error) {
        console.error("Verification error:", error);

        // Navigate to home and show error message in sign-in modal
        router.push("/");

        setTimeout(() => {
          if (typeof window !== "undefined") {
            const event = new CustomEvent("openSignInModal", {
              detail: {
                message: "Email verification failed. Please try again or contact support.",
                messageType: "error"
              }
            });
            window.dispatchEvent(event);
          }
        }, 500);
      } finally {
        setIsVerifying(false);
      }
    }

    verifyEmailFn();
  }, [searchParams, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      {isVerifying && (
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <h2 className="text-xl font-medium">Verifying your email...</h2>
          <p className="text-muted-foreground">Please wait a moment</p>
        </div>
      )}
    </div>
  );
}