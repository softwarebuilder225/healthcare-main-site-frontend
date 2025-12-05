"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Icon } from "@iconify/react";
import ProfileImage from "@/components/ui/ProfileImage";

interface Photo {
  medium_url?: string;
  photo_url?: string;
  photo_url_large?: string;
  title?: string;
}

interface SiteImageSliderProps {
  siteName?: string;
  photos: Photo[];
  showOverlay?: boolean; // Show site name overlay at bottom
  showDots?: boolean; // Show dots indicator
  showCounter?: boolean; // Show image counter
  autoPlayInterval?: number; // Auto-play interval in ms (default: 4000)
  pauseOnHover?: boolean; // Pause auto-play on hover
  className?: string;
  height?: string; // Custom height (e.g., "h-[250px]")
  useFullHeight?: boolean; // Use full height of container
}

export const SiteImageSlider: React.FC<SiteImageSliderProps> = ({
  siteName,
  photos,
  showOverlay = false,
  showDots = false,
  showCounter = false,
  autoPlayInterval = 4000,
  pauseOnHover = false,
  className = "",
  height,
  useFullHeight = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === photos.length - 1
          ? 0
          : prevIndex + 1
        : 0
    );
  }, [photos.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === 0
          ? photos.length - 1
          : prevIndex - 1
        : 0
    );
  }, [photos.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying && photos && photos.length > 1) {
      intervalRef.current = setInterval(nextSlide, autoPlayInterval);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, nextSlide, photos.length, autoPlayInterval]);

  const handleMouseEnter = () => {
    if (pauseOnHover) {
      setIsAutoPlaying(false);
    }
  };

  const handleMouseLeave = () => {
    if (pauseOnHover) {
      setIsAutoPlaying(true);
    }
  };

  if (!photos || photos.length === 0) {
    const heightClass = height
      ? height
      : useFullHeight
      ? "h-full"
      : "h-[250px]";
    return (
      <div className={`relative w-full ${heightClass} ${className}`}>
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      </div>
    );
  }

  const active = photos[Math.min(currentIndex, photos.length - 1)];
  const imageUrl =
    active?.medium_url || active?.photo_url_large || active?.photo_url || "";

  // Determine height class
  const heightClass = height ? height : useFullHeight ? "h-full" : "h-[250px]";

  // Determine container class based on props
  const containerClass = useFullHeight
    ? `relative w-full h-full group ${className}`
    : `relative w-full ${heightClass} rounded-lg overflow-hidden border border-gray-200 group ${className}`;

  return (
    <div
      className={containerClass}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main Image */}
      <div className="relative w-full h-full">
        {useFullHeight ? (
          <ProfileImage
            src={imageUrl}
            alt={active?.title || siteName || "Site image"}
            fallbackSrc=""
            className="w-full h-full object-cover rounded-[8px]"
          />
        ) : (
          <ProfileImage
            src={imageUrl}
            alt={active?.title || siteName || "Site image"}
            fallbackSrc=""
            className="w-full h-full object-cover"
          />
        )}

        {/* Overlay with site name */}
        {showOverlay && siteName && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
            <h3 className="text-white font-semibold text-sm">{siteName}</h3>
          </div>
        )}

        {/* Navigation Arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
              aria-label="Previous image"
            >
              <Icon icon="tabler:chevron-left" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
              aria-label="Next image"
            >
              <Icon icon="tabler:chevron-right" className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Play/Pause Button */}
        {photos.length > 1 && (
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
            aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
          >
            <Icon
              icon={
                isAutoPlaying ? "tabler:player-pause" : "tabler:player-play"
              }
              className="w-4 h-4"
            />
          </button>
        )}
      </div>

      {/* Dots Indicator */}
      {showDots && photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentIndex
                  ? "bg-white scale-125"
                  : "bg-white/50 hover:bg-white/75"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Image Counter */}
      {showCounter && photos.length > 1 && (
        <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
          {currentIndex + 1} / {photos.length}
        </div>
      )}
    </div>
  );
};

export default SiteImageSlider;
