"use client";
import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { Icon } from "@iconify/react";
import { EditOutlined } from "@ant-design/icons";
import ProfileImage from "@/components/ui/ProfileImage";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude } from "@/utils";

interface PhotosProps {
  photos?: any[];
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
  className?: string;
}

const Photos: React.FC<PhotosProps> = ({
  photos = [],
  latitude,
  longitude,
  siteName,
  onEdit,
  className = "",
}) => {
  // Check if coordinates are valid
  const hasValidCoordinates = useMemo(() => {
    return (
      latitude !== undefined &&
      longitude !== undefined &&
      isValidLatitude(latitude) &&
      isValidLongitude(longitude)
    );
  }, [latitude, longitude]);

  // Prepare slider items: map first (always visible), then photos
  const sliderItems = useMemo(() => {
    const items: any[] = [];

    // Photos follow the map
    if (photos && photos.length > 0) {
      photos.forEach((photo: any) => {
        items.push({
          type: "photo",
          medium_url: photo.medium_url,
          photo_url: photo.photo_url,
          photo_url_large: photo.photo_url_large,
          thumbnail_url: photo.thumbnail_url,
          title: photo.title,
        });
      });
    }

    // Map is always the first/default slide if coordinates exist
    if (hasValidCoordinates) {
      items.push({
        type: "map",
        latitude,
        longitude,
        siteName,
      });
    }

    return items;
  }, [hasValidCoordinates, latitude, longitude, siteName, photos]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Reset to first slide (map) whenever the item list changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [sliderItems.length]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      sliderItems && sliderItems.length > 0
        ? prevIndex === sliderItems.length - 1
          ? 0
          : prevIndex + 1
        : 0
    );
  }, [sliderItems.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      sliderItems && sliderItems.length > 0
        ? prevIndex === 0
          ? sliderItems.length - 1
          : prevIndex - 1
        : 0
    );
  }, [sliderItems.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying && sliderItems && sliderItems.length > 1) {
      intervalRef.current = setInterval(nextSlide, 4000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, nextSlide, sliderItems.length]);

  const handleMouseEnter = () => {
    setIsAutoPlaying(false);
  };

  const handleMouseLeave = () => {
    setIsAutoPlaying(true);
  };

  // Check if current slide is a photo (not map)
  const currentItem = sliderItems[currentIndex];
  const isPhotoSlide = currentItem?.type === "photo";

  // If no items, show empty state
  if (!sliderItems || sliderItems.length === 0) {
    return (
      <div className={`w-full h-[250px] relative ${className}`}>
        <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
          <p className="text-muted-foreground text-sm">No photos or map available</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-[250px] relative group ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Edit Icon - Show on all slides when onEdit is provided */}
      {onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-0 right-0 p-1 text-muted-foreground hover:text-muted-foreground transition-colors z-20 bg-card/80 rounded-md"
          title="Edit photos"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}

      {/* Slider Container */}
      <div className="relative w-full h-full rounded-lg overflow-hidden border border-border">
        {/* Slides */}
        <div className="relative w-full h-full">
          {sliderItems.map((item, index) => (
            <div
              key={index}
              className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
                index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              {item.type === "photo" ? (
                <ProfileImage
                  src={
                    item.photo_url_large ||
                    item.medium_url ||
                    item.photo_url ||
                    ""
                  }
                  alt={item.title || siteName || "Site image"}
                  fallbackSrc=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <SiteLocationMap
                  latitude={item.latitude}
                  longitude={item.longitude}
                  siteName={item.siteName}
                  useFullHeight={true}
                  className="absolute inset-0 h-full w-full"
                  disableZoom={true}
                  removeButtons={true}
                />
              )}
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        {sliderItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card text-foreground rounded-full p-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-200 shadow-lg z-20"
              aria-label="Previous slide"
            >
              <Icon icon="tabler:chevron-left" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card text-foreground rounded-full p-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-200 shadow-lg z-20"
              aria-label="Next slide"
            >
              <Icon icon="tabler:chevron-right" className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Dots Indicator */}
        {sliderItems.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
            {sliderItems.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                  index === currentIndex
                    ? "bg-card scale-125"
                    : "bg-card/50 hover:bg-card/75"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Image Counter */}
        {sliderItems.length > 1 && (
          <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded z-20">
            {currentIndex + 1} / {sliderItems.length}
          </div>
        )}
      </div>
    </div>
  );
};

export default Photos;
