"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/Contexts/AuthContext";
import { handleGoogleOAuthCallback } from "@/app/api/auth/oauth/google/callback";

export default function OAuthGoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [hasProcessed, setHasProcessed] = useState(false);
  const { handleOAuthSuccess } = useAuth();

  // Use multiple safeguards against duplicate requests
  const requestSentRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Memoize the callback to prevent recreating on every render
  const processOAuthCallback = useCallback(async () => {
    // Prevent multiple executions
    const redirect = localStorage.getItem("login-redirect");

    if (requestSentRef.current || hasProcessed) {
      console.log("⏭️ OAuth callback already processed, skipping");
      return;
    }

    // Set processing flags immediately
    requestSentRef.current = true;
    setHasProcessed(true);

    // Create abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const code = searchParams?.get("code");
      const state = searchParams?.get("state");
      const error = searchParams?.get("error");

      // Check for OAuth errors first
      if (error) {
        router.push("/");
        return;
      }

      if (!code || !state) {
        router.push("/");
        return;
      }

      // Process the OAuth callback with abort signal
      const responseData = await handleGoogleOAuthCallback({
        code: code,
        state: state,
      });

      if (responseData.status === "success" && responseData.data) {
        console.log("✅ OAuth response successful");

        const oauthData = responseData.data;
        // Prepare OAuth data
        const oauthPayload = {
          access_token: oauthData.access_token,
          token_type: oauthData.token_type || "bearer",
          expires_at: oauthData.expires_at ? Number(oauthData.expires_at) : undefined,
          user: {
            id: oauthData.user.id,
            email: oauthData.user.email || "",
            name: oauthData.user.name || "",
            image: oauthData.user.image || null,
            is_email_verified: Boolean(oauthData.user.is_email_verified),
            has_password: oauthData.has_password,
          },
          session_token: oauthData.session_token,
          is_new_user: Boolean(oauthData.is_new_user),
          provider: oauthData.provider || "google",
          redirect_uri: oauthData.redirect_uri,
        };

        await handleOAuthSuccess(oauthPayload);

        // const userHasPassword = oauthPayload.user.has_password;

        // Small delay to ensure state updates complete
        setTimeout(() => {
          window.location.href = redirect || "/";
          // if (userHasPassword) {
          //   router.push(redirect || "/");
          // } else {
          //   window.location.href = "/settings/user-settings#change-password";
          // }
        }, 100);
      } else {
        router.push(redirect || "/");
      }
    } catch (error) {
      router.push(redirect || "/");
    } finally {
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setIsVerifying(false);
    }
  }, [searchParams, router, handleOAuthSuccess, hasProcessed]);

  useEffect(() => {
    if (!hasProcessed) {
      processOAuthCallback();
    }

    // Cleanup function
    return () => {
      // Abort any ongoing requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [processOAuthCallback, hasProcessed]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      {isVerifying && (
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <h2 className="text-xl font-medium">Logging you to Kitsa...</h2>
          <p className="text-muted-foreground">Please wait a moment</p>
        </div>
      )}
    </div>
  );
}