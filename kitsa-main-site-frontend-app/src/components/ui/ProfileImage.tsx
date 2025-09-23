import React, { useState, useEffect } from 'react';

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
  className = '', 
  onClick,
  fallbackSrc = '/images/profile.png'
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
    if (src.includes('cloudfront.net') && src.includes('/authenticated/')) {
      // Route through our image proxy for authenticated CloudFront URLs
      const proxyUrl = `/api/image-proxy?url=${encodeURIComponent(src)}`;
      
      fetch(proxyUrl, {
        credentials: 'include', // Include cookies for authentication
      })
        .then(response => {
          console.log(`[ProfileImage] Proxy response:`, {
            status: response.status,
            contentType: response.headers.get('content-type'),
            contentLength: response.headers.get('content-length'),
            url: proxyUrl
          });
          
          if (response.ok) {
            return response.blob();
          }
          throw new Error(`Failed to load image: ${response.status}`);
        })
        .then(blob => {
          console.log(`[ProfileImage] Blob created:`, {
            size: blob.size,
            type: blob.type,
            originalSrc: src
          });
          
          const imageUrl = URL.createObjectURL(blob);
          console.log(`[ProfileImage] Blob URL created:`, imageUrl);
          setImageSrc(imageUrl);
        })
        .catch(error => {
          console.error('Failed to load authenticated image:', error);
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

    // Cleanup blob URLs when component unmounts or src changes
    return () => {
      if (imageSrc.startsWith('blob:')) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [src, fallbackSrc]);

  if (loading) {
    return (
      <div className={`bg-gray-200 animate-pulse ${className}`}>
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-gray-400 text-xs">Loading...</span>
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
        console.log(`[ProfileImage] Image loaded successfully:`, {
          src: imageSrc,
          naturalWidth: (e.target as HTMLImageElement).naturalWidth,
          naturalHeight: (e.target as HTMLImageElement).naturalHeight,
          originalSrc: src
        });
      }}
      onError={(e) => {
        console.error(`[ProfileImage] Image load error:`, {
          src: imageSrc,
          error: (e.target as HTMLImageElement).src,
          originalSrc: src
        });
        
        if (imageSrc !== fallbackSrc) {
          setImageSrc(fallbackSrc);
        }
      }}
    />
  );
}