import React, { useState, useEffect } from "react";

import Spin from "@/components/ui/Spin";

interface ProfileImageProps {
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
  fallbackSrc?: string;
  onLoadSuccess?: () => void;
  onLoadError?: () => void;
}

export default function ProfileImage({
  src,
  alt,
  className = "",
  onClick,
  fallbackSrc = "/images/profile.png",
  onLoadSuccess,
  onLoadError,
}: ProfileImageProps) {
  const [imageSrc, setImageSrc] = useState<string>(fallbackSrc);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!src) {
      setImageSrc(fallbackSrc);
      setLoading(false);
      return;
    }

    const normalizedSrc =
      src && !/^(https?:)?\/\//.test(src) && !src.startsWith("blob:") && !src.startsWith("data:")
        ? `/${src.replace(/^\/+/, "")}`
        : src;

    // Check if this should be routed through the image proxy
    const shouldProxyImage =
      (normalizedSrc.includes("/authenticated/") ||
        normalizedSrc.includes("/public/") ||
        normalizedSrc.includes("cloudfront.net")) &&
      !normalizedSrc.startsWith("/api/proxy/image-proxy?url=") &&
      !normalizedSrc.startsWith("data:") &&
      !normalizedSrc.startsWith("blob:");

    if (shouldProxyImage) {
      // Route through our image proxy for authenticated/public URLs
      const proxyUrl = `/api/proxy/image-proxy?url=${encodeURIComponent(normalizedSrc)}`;

      fetch(proxyUrl, {
        credentials: "include", // Include cookies for authentication
      })
        .then((response) => {
          if (response.ok) {
            return response.blob();
          }
          throw new Error(`Failed to load image: ${response.status}`);
        })
        .then((blob) => {
          // Validate blob before processing
          if (blob.size === 0) {
            console.error("[ProfileImage] Blob is empty - invalid image data");
            setImageSrc(fallbackSrc);
            return;
          }

          // Convert blob to data URL instead of blob URL to avoid CSP issues
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result as string;
            const isValidDataUrl = dataUrl && dataUrl.startsWith("data:");

            if (isValidDataUrl) {
              setImageSrc(dataUrl);
            } else {
              console.error("[ProfileImage] Invalid data URL created");
              setImageSrc(fallbackSrc);
            }
          };
          reader.onerror = (e) => {
            console.error("[ProfileImage] FileReader error:", e);
            setImageSrc(fallbackSrc);
          };
          reader.readAsDataURL(blob);
        })
        .catch((error) => {
          console.error("Failed to load authenticated image:", error);
          setImageSrc(fallbackSrc);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // Use the URL directly for non-authenticated images
      setImageSrc(normalizedSrc);
      setLoading(false);
    }

    // Cleanup is not needed for data URLs (unlike blob URLs)
    return () => {
      // No cleanup needed for data URLs
    };
  }, [src, fallbackSrc]);

  if (loading) {
    return (
      <div className={`bg-gray-200 animate-pulse ${className}`}>
        <div className="w-full h-full flex items-center justify-center">
          <Spin size="small" />
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onClick={onClick}
      onLoad={(e) => {
        const img = e.target as HTMLImageElement;
        // Only call onLoadSuccess if we're not using the fallback image
        if (imageSrc !== fallbackSrc && onLoadSuccess) {
          onLoadSuccess();
        }
      }}
      onError={(e) => {
        const img = e.target as HTMLImageElement;

        if (imageSrc !== fallbackSrc) {
          console.log("[ProfileImage] Falling back to default image");
          setImageSrc(fallbackSrc);
        }
        // Call onLoadError when image fails to load
        if (onLoadError) {
          onLoadError();
        }
      }}
    />
  );
}
