"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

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

    async function verifyEmail() {
      // Set the ref immediately
      requestSentRef.current = true;
      
      try {
        const email = decodeURIComponent(searchParams.get("email") || "");
        const token = decodeURIComponent(searchParams.get("token") || "");

        if (!email || !token) {
          toast.error("Invalid verification link");
          router.push("/");
          return;
        }

        console.log("Sending verification request", { email, token }); // Debug log

        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, token }),
          // Add cache control to prevent duplicate requests
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok) {
          toast.success("Email verified successfully, You can login");
          router.push("/");

          // Set a timeout to trigger the sign-in modal after navigation
          setTimeout(() => {
            // Dispatch event to open the sign-in modal
            if (typeof window !== "undefined") {
              const event = new CustomEvent("openSignInModal");
              window.dispatchEvent(event);
            }
          }, 500); // Give the router a moment to complete
        } else {
          toast.error(data.message || "Failed to verify email");
          router.push("/");
        }
      } catch (error) {
        console.error("Verification error:", error);
        toast.error("An error occurred during verification");
        router.push("/");
      } finally {
        setIsVerifying(false);
      }
    }

    verifyEmail();
    
    // Add cleanup function
    return () => {
      // This ensures cleanup happens correctly
      console.log("Cleanup effect");
    };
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