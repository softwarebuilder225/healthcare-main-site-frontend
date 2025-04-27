"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { useAuth } from "@/components/Contexts/AuthContext";

export default function OAuthGoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const { handleOAuthSuccess } = useAuth();
  const requestSentRef = useRef(false);

  useEffect(() => {
    // Skip if request was already sent
    if (requestSentRef.current) {
      return;
    }

    async function OAuthCallback() {
      // Set the ref immediately to prevent duplicate requests
      requestSentRef.current = true;

      try {
        const code = searchParams.get("code");
        const state = searchParams.get("state");

        if (!code || !state) {
          toast.error("Invalid oauth callback link");
          router.push("/");
          return;
        }

        // Updated to use GET request with URL parameters instead of POST with body
        const callbackUrl = `/api/auth/oauth/google/callback?code=${encodeURIComponent(
          code
        )}&state=${encodeURIComponent(state)}`;

        const response = await fetch(callbackUrl, {
          method: "GET",
          headers: {
            accept: "application/json",
          },
          // Add cache control to prevent duplicate requests
          cache: "no-store",
        });

        const responseData = await response.json();

        if (response.ok && responseData.status === "success") {
          // Extract the OAuth data from the response
          const oauthData = responseData.data;

          // Process the OAuth data using the AuthContext
          const success = handleOAuthSuccess({
            access_token: oauthData.access_token,
            token_type: oauthData.token_type,
            expires_at: oauthData.expires_at,
            user: {
              id: oauthData.user.id,
              email: oauthData.user.email,
              name: oauthData.user.name,
              image: oauthData.user.image,
              is_email_verified: oauthData.user.is_email_verified,
            },
            session_token: oauthData.session_token,
            is_new_user: oauthData.is_new_user,
            provider: oauthData.provider,
            redirect_uri: oauthData.redirect_uri,
          });

          if (success) {
            router.push("/");
            toast.success("Successfully authenticated with Google");
          } else {
            router.push("/");
            toast.error("Failed to process authentication data");
          }
        } else {
          router.push("/");
          toast.error(responseData.message || "OAuth Callback Failed");
        }
      } catch (error) {
        console.error("OAuth Callback Error:", error);
        router.push("/");
        toast.error("An error occurred during OAuth Callback");
      } finally {
        setIsVerifying(false);
      }
    }
    
    OAuthCallback();
    
    // Add cleanup function
    return () => {
      // This ensures cleanup happens correctly
      console.log("Cleanup OAuth callback effect");
    };
  }, [searchParams, router, handleOAuthSuccess]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      {isVerifying && (
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <h2 className="text-xl font-medium">Processing OAuth Callback...</h2>
          <p className="text-muted-foreground">Please wait a moment</p>
        </div>
      )}
    </div>
  );
}