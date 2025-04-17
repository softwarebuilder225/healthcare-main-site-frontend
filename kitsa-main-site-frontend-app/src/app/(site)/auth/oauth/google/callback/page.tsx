"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { useAuth } from "@/components/Contexts/AuthContext";

export default function OAuthGoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const { handleOAuthSuccess } = useAuth();

  useEffect(() => {
    async function OAuthCallback() {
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
            toast.success("Successfully authenticated with Google");
            router.push("/");
          } else {
            // If the AuthContext handler returned false, show an error
            toast.error("Failed to process authentication data");
            router.push("/");
          }
        } else {
          toast.error(responseData.message || "OAuth Callback Failed");
          router.push("/");
        }
      } catch (error) {
        console.error("OAuth Callback Error:", error);
        toast.error("An error occurred during OAuth Callback");
        router.push("/");
      } finally {
        setIsVerifying(false);
      }
    }
    OAuthCallback();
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
