"use client";

import React, { useState, useEffect } from "react";

interface CloudFrontImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  debug?: boolean;
}

const CloudFrontImage: React.FC<CloudFrontImageProps> = ({
  src,
  alt,
  fallbackSrc,
  debug = false,
  onLoad,
  onError,
  ...imgProps
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasError, setHasError] = useState(false);
  const [loadAttempts, setLoadAttempts] = useState(0);

  const log = (message: string, data?: any) => {
    if (debug) {
      console.log(`[CloudFrontImage] ${message}`, data || "");
    }
  };

  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    log(`✅ Image loaded successfully:`, currentSrc);
    setHasError(false);
    onLoad?.(event);
  };

  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const currentAttempt = loadAttempts + 1;
    setLoadAttempts(currentAttempt);

    log(`❌ Image load error (attempt ${currentAttempt}):`, {
      currentSrc,
      error: (event.target as HTMLImageElement)?.src,
    });

    // Strategy 1: Try fallback image if provided and not already using it
    if (fallbackSrc && currentSrc !== fallbackSrc && currentAttempt === 1) {
      log(`🔄 Trying fallback image:`, fallbackSrc);
      setCurrentSrc(fallbackSrc);
      return;
    }

    // All strategies exhausted
    log(`💀 All load strategies exhausted for:`, src);
    setHasError(true);
    onError?.(event);
  };

  // Reset state when src changes
  useEffect(() => {
    log(`🔄 Source changed:`, { from: currentSrc, to: src });
    setCurrentSrc(src);
    setHasError(false);
    setLoadAttempts(0);
  }, [src]);

  // Error state with helpful debugging info
  if (hasError) {
    return (
      <div
        className="flex items-center justify-center bg-muted border-2 border-dashed border-border text-muted-foreground p-4"
        {...imgProps}
      >
        <div className="text-center">
          <svg
            className="mx-auto h-8 w-8 text-muted-foreground mb-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2z"
            />
          </svg>
          <p className="text-xs">Image failed to load</p>
          {debug && (
            <div className="text-xs text-red-500 mt-1 space-y-1">
              <p>Attempts: {loadAttempts}</p>
              <p className="break-all">URL: {currentSrc.substring(0, 50)}...</p>
              <p className="text-primary">
                💡 Check browser Network tab for details
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // DIRECT CloudFront access - no proxy needed!
  return (
    <img
      {...imgProps}
      src={currentSrc}
      alt={alt}
      onLoad={handleLoad}
      onError={handleError}
      // CRITICAL: Enable credentials for authenticated CloudFront requests
      crossOrigin="use-credentials"
      // Help browsers understand this is authenticated content
      referrerPolicy="same-origin"
    />
  );
};

export default CloudFrontImage;
