import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { Icon } from "@iconify/react";
import { EditOutlined } from "@ant-design/icons";
import { Activity } from "lucide-react";

import ProfileImage from "@/components/ui/ProfileImage";
import SiteImageSlider from "@/components/ui/SiteImageSlider";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude } from "@/utils";

interface OverviewCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  qaData?: any;
  sitePhotos?: any[];
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  className = "",
  onClick,
  title,
  qaData,
  sitePhotos,
  latitude,
  longitude,
  siteName,
  onEdit,
}) => {
  const baseStyles =
    "flex flex-col gap-1 rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data - check multiple possible group names
  // The site_overview field can be in different groups: basic_information, site_info, site_overview, or site_information
  // Also check for flat structure (formData from manage pages)
  const siteOverview =
    qaData?.basic_information?.site_overview ||
    qaData?.site_info?.site_overview ||
    qaData?.site_overview?.site_overview ||
    qaData?.site_information?.site_overview ||
    qaData?.site_overview; // Flat structure from manage pages

  // Check if coordinates are valid
  const hasValidCoordinates = useMemo(() => {
    return (
      latitude !== undefined &&
      longitude !== undefined &&
      isValidLatitude(latitude) &&
      isValidLongitude(longitude)
    );
  }, [latitude, longitude]);

  // Prepare slider items: photos first, then map (if coordinates exist)
  const sliderItems = useMemo(() => {
    const items: any[] = [];

    // Add photos first
    if (sitePhotos && sitePhotos.length > 0) {
      sitePhotos.forEach((photo: any) => {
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

    // Add map as last item if coordinates exist
    if (hasValidCoordinates) {
      items.push({
        type: "map",
        latitude,
        longitude,
        siteName,
      });
    }

    return items;
  }, [hasValidCoordinates, latitude, longitude, siteName, sitePhotos]);

  // In edit mode (when onEdit is provided), always show the card even if empty
  // This allows users to add overview content
  const isEditMode = !!onEdit;
  const hasContent = siteOverview || sliderItems.length > 0;

  // Check if we have any content to show (or if we're in edit mode)
  if (!hasContent && !isEditMode) {
    return null;
  }

  // Custom slider component that handles both map and photos
  const CustomSlider: React.FC<{
    items: any[];
  }> = ({ items }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const nextSlide = useCallback(() => {
      setCurrentIndex((prevIndex) =>
        items && items.length > 0
          ? prevIndex === items.length - 1
            ? 0
            : prevIndex + 1
          : 0
      );
    }, [items.length]);

    const prevSlide = useCallback(() => {
      setCurrentIndex((prevIndex) =>
        items && items.length > 0
          ? prevIndex === 0
            ? items.length - 1
            : prevIndex - 1
          : 0
      );
    }, [items.length]);

    const goToSlide = useCallback((index: number) => {
      setCurrentIndex(index);
    }, []);

    // Auto-play functionality
    useEffect(() => {
      if (isAutoPlaying && items && items.length > 1) {
        intervalRef.current = setInterval(nextSlide, 4000);
      } else if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, [isAutoPlaying, nextSlide, items.length]);

    const handleMouseEnter = () => {
      setIsAutoPlaying(false);
    };

    const handleMouseLeave = () => {
      setIsAutoPlaying(true);
    };

    if (items.length === 0) return null;

    return (
      <div
        className={`relative w-full group`}
        role="region"
        aria-roledescription="carousel"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-300 ease-in-out"
            style={{
              transform: `translate3d(-${currentIndex * 100}%, 0px, 0px)`,
            }}
          >
            {items.map((item, index) => (
              <div
                key={index}
                role="group"
                aria-roledescription="slide"
                className="min-w-0 shrink-0 grow-0 basis-full"
              >
                <div className="aspect-[16/10] rounded-xl overflow-hidden w-full">
                  {item.type === "map" ? (
                    <SiteLocationMap
                      latitude={item.latitude}
                      longitude={item.longitude}
                      siteName={item.siteName}
                      useFullHeight={true}
                      className="h-full object-cover"
                      disableZoom={true}
                      removeButtons={true}
                    />
                  ) : (
                    <ProfileImage
                      src={
                        item.medium_url ||
                        item.photo_url_large ||
                        item.photo_url ||
                        ""
                      }
                      alt={item.title || siteName || "Site image"}
                      fallbackSrc=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows - Always visible like screenshot */}
        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-200 text-gray-900 shadow-sm absolute rounded-full top-1/2 -translate-y-1/2 left-2 h-8 w-8 bg-white/80 hover:bg-white z-20"
              aria-label="Previous slide"
            >
              <Icon
                icon="lucide:arrow-left"
                className="w-4 h-4 pointer-events-none shrink-0"
              />
              <span className="sr-only">Previous slide</span>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-200 text-gray-900 shadow-sm absolute rounded-full top-1/2 -translate-y-1/2 right-2 h-8 w-8 bg-white/80 hover:bg-white z-20"
              aria-label="Next slide"
            >
              <Icon
                icon="lucide:arrow-right"
                className="w-4 h-4 pointer-events-none shrink-0"
              />
              <span className="sr-only">Next slide</span>
            </button>
          </>
        )}

        {/* Dots Indicator */}
        {items.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
            {items.map((_, index) => (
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
      </div>
    );
  };

  // If no overview text but has slider items, center the slider with 1/3 width
  if (!siteOverview && sliderItems.length > 0) {
    return (
      <div
        className={`${baseStyles} ${interactiveStyles} ${className}`}
        onClick={onClick}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] items-center hover:cursor-pointer">
            <Activity className="mr-2 w-3.5 h-3.5 flex-shrink-0" />
            {title}
          </h3>
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Edit overview"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          )}
        </div>
        {sliderItems.length > 0 && (
          <div className="flex justify-center">
            <div className="w-full md:w-1/3">
              <CustomSlider items={sliderItems} />
            </div>
          </div>
        )}
      </div>
    );
  }

  // If overview text exists, use 2/3 text + 1/3 slider layout
  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] items-center hover:cursor-pointer">
          <Activity className="mr-2 w-3.5 h-3.5 flex-shrink-0" />
          {title}
        </h3>
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit overview"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
      <div className="flex flex-col md:flex-row gap-4">
        {/* Text content - 1/2 width */}
        {siteOverview ? (
          <div className="w-full md:w-1/2">
            <div
              className="tiptap-editor"
              style={{
                fontFamily:
                  "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                lineHeight: "1.6",
                fontSize: "16px",
                color: "#1f2937",
              }}
              dangerouslySetInnerHTML={{
                __html: siteOverview || "",
              }}
            />
          </div>
        ) : isEditMode ? (
          <div className="w-full md:w-1/2">
            <div className="text-sm text-gray-500 py-4">
              Click "Edit" to add overview content.
            </div>
          </div>
        ) : null}

        {/* Slider - 1/2 width */}
        {sliderItems.length > 0 ? (
          <div className="w-full md:w-1/2">
            <CustomSlider items={sliderItems} />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default OverviewCard;
