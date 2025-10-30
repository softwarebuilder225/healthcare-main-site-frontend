import React, { useState, useEffect } from "react";

import Spin from "@/components/ui/Spin";

interface ProfileImageProps {
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
  fallbackSrc?: string;
}

export default function ProfileImage({
  src,
  alt,
  className = "",
  onClick,
  fallbackSrc = "/images/profile.png",
}: ProfileImageProps) {
  const [imageSrc, setImageSrc] = useState<string>(fallbackSrc);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!src) {
      setImageSrc(fallbackSrc);
      setLoading(false);
      return;
    }

    // Check if this is a CloudFront authenticated URL
    if (
      src.includes("cloudfront.net") &&
      (src.includes("/authenticated/") || src.includes("/public/"))
    ) {
      // Route through our image proxy for authenticated CloudFront URLs
      const proxyUrl = `/api/image-proxy?url=${encodeURIComponent(src)}`;

      fetch(proxyUrl, {
        credentials: "include", // Include cookies for authentication
      })
        .then((response) => {
          const contentType = response.headers.get("content-type");
          const contentLength = response.headers.get("content-length");
          const contentEncoding = response.headers.get("content-encoding");

          console.log(`[ProfileImage] Proxy response:`, {
            status: response.status,
            contentType,
            contentLength,
            contentEncoding,
            isCompressed: !!contentEncoding,
            url: proxyUrl,
            headers: Object.fromEntries(response.headers.entries()),
          });

          if (response.ok) {
            return response.blob();
          }
          throw new Error(`Failed to load image: ${response.status}`);
        })
        .then((blob) => {
          console.log(`[ProfileImage] Blob created:`, {
            size: blob.size,
            type: blob.type,
            isValidSize: blob.size > 0,
            originalSrc: src,
          });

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

            console.log(`[ProfileImage] Data URL created:`, {
              length: dataUrl.length,
              type: blob.type,
              isValidDataUrl,
              preview: dataUrl.substring(0, 50) + "...",
              base64Preview: dataUrl.includes(",")
                ? dataUrl.split(",")[1].substring(0, 20) + "..."
                : "no-base64",
            });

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
      setImageSrc(src);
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
        console.log(`[ProfileImage] Image loaded successfully:`, {
          src: imageSrc,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          fileSize: imageSrc.startsWith("data:")
            ? Math.round(imageSrc.length * 0.75)
            : "unknown",
          srcType: imageSrc.startsWith("data:")
            ? "data-url"
            : imageSrc.startsWith("blob:")
            ? "blob-url"
            : "direct-url",
          originalSrc: src,
        });
      }}
      onError={(e) => {
        const img = e.target as HTMLImageElement;
        console.error(`[ProfileImage] Image load error:`, {
          src: imageSrc,
          srcType: imageSrc.startsWith("data:")
            ? "data-url"
            : imageSrc.startsWith("blob:")
            ? "blob-url"
            : "direct-url",
          srcLength: imageSrc.length,
          error: img.src,
          originalSrc: src,
          isDataUrlCorrupted:
            imageSrc.startsWith("data:") && !imageSrc.includes(","),
        });

        if (imageSrc !== fallbackSrc) {
          console.log("[ProfileImage] Falling back to default image");
          setImageSrc(fallbackSrc);
        }
      }}
    />
  );
}
