"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSiteQRRedirect } from "@/app/api/profiles/common/qr_code";
import Spin from "@/components/ui/Spin";

export default function SiteQRRedirectPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleRedirect = async () => {
      if (!id) {
        setError("Invalid QR code ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await getSiteQRRedirect({
          kitsa_id: String(id),
        });

        console.log(response);

        if (response.redirect_url) {
          // Redirect to the profile page
          window.location.href = response.redirect_url;
        } else {
          setError("No redirect URL found");
          setLoading(false);
        }
      } catch (err: any) {
        console.error("QR redirect error:", err);
        setError(err?.message || "Failed to redirect. Please try again.");
        setLoading(false);
      }
    };

    handleRedirect();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Spin size="large" />
        <p className="mt-4 text-muted-foreground">Redirecting...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Redirect Failed
          </h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return null;
}
