import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { Icon } from "@iconify/react";
import { EditOutlined } from "@ant-design/icons";
import { LayoutList } from "lucide-react";

import ProfileCard from "@/components/ui/user-profile/ProfileCard";
import ProfileImage from "@/components/ui/ProfileImage";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude } from "@/utils";

const CustomSlider: React.FC<{
  items: any[];
  siteName?: string;
}> = ({ items, siteName }) => {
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

  if (items.length === 0) return null;

  return (
    <div
      className="relative w-full group"
      role="region"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translate3d(-${currentIndex * 100}%, 0px, 0px)` }}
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
                    src={item.medium_url || item.photo_url_large || item.photo_url || ""}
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

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="inline-flex items-center justify-center border border-border text-foreground shadow-sm absolute rounded-full top-1/2 -translate-y-1/2 left-2 h-8 w-8 bg-card/80 hover:bg-card z-20 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3395FF]"
            aria-label="Previous slide"
          >
            <Icon icon="lucide:arrow-left" className="w-4 h-4 pointer-events-none shrink-0" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="inline-flex items-center justify-center border border-border text-foreground shadow-sm absolute rounded-full top-1/2 -translate-y-1/2 right-2 h-8 w-8 bg-card/80 hover:bg-card z-20 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3395FF]"
            aria-label="Next slide"
          >
            <Icon icon="lucide:arrow-right" className="w-4 h-4 pointer-events-none shrink-0" />
          </button>
        </>
      )}

      {items.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${index === currentIndex ? "bg-card scale-125" : "bg-card/50 hover:bg-card/75"
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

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
  const orgOverview =
    qaData?.basic_information?.org_overview || qaData?.org_overview;

  const hasValidCoordinates = useMemo(() => {
    return (
      latitude !== undefined &&
      longitude !== undefined &&
      isValidLatitude(latitude) &&
      isValidLongitude(longitude)
    );
  }, [latitude, longitude]);

  const sliderItems = useMemo(() => {
    const items: any[] = [];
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
    if (hasValidCoordinates) {
      items.push({ type: "map", latitude, longitude, siteName });
    }
    return items;
  }, [hasValidCoordinates, latitude, longitude, siteName, sitePhotos]);

  const isEditMode = !!onEdit;
  const hasContent = orgOverview || sliderItems.length > 0;

  if (!hasContent && !isEditMode) return null;

  return (
    <ProfileCard
      className={`relative ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {/* Section header */}
      <div className="px-4 pt-5 pb-3 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
            <LayoutList className="w-4 h-4 text-primary" />
          </div>
          <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        </div>
        {onEdit && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="p-1.5 text-muted-foreground hover:text-muted-foreground hover:bg-muted rounded-lg transition-colors"
            title="Edit overview"
            aria-label="Edit overview"
          >
            <EditOutlined style={{ fontSize: "14px" }} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-6 py-4" onClick={onClick}>
        {orgOverview || sliderItems.length > 0 ? (
          <div className="flex flex-col md:flex-row gap-5 mt-3">
            {orgOverview ? (
              <div className="w-full md:w-1/2">
                <div
                  className="tiptap-editor text-[14px] leading-relaxed text-[#374151]"
                  dangerouslySetInnerHTML={{ __html: orgOverview }}
                />
              </div>
            ) : isEditMode ? (
              <div className="w-full md:w-1/2 flex flex-col gap-1 py-1">
                <p className="text-[14px] text-[#374151]">No overview added yet.</p>
                <p className="text-[13px] text-[#9ca3af]">
                  Describe your organization — its focus areas, therapeutic expertise, and what makes it a strong research partner.
                </p>
              </div>
            ) : null}

            {sliderItems.length > 0 ? (
              <div className={`w-full ${orgOverview || isEditMode ? "md:w-1/2" : "md:w-1/3 mx-auto"}`}>
                <CustomSlider items={sliderItems} siteName={siteName} />
              </div>
            ) : null}
          </div>
        ) : isEditMode ? (
          <div className="flex flex-col gap-1 mt-3 py-1">
            <p className="text-[14px] text-[#374151]">No overview added yet.</p>
            <p className="text-[13px] text-[#9ca3af]">
              Describe your organization — its focus areas, therapeutic expertise, and what makes it a strong research partner.
            </p>
          </div>
        ) : null}
      </div>
    </ProfileCard>
  );
};

export default OverviewCard;
