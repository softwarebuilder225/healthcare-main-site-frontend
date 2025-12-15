import React, { ReactNode, useState, useCallback } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";
import ProfileImage from "@/components/ui/ProfileImage";

interface OverviewCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
  sitePhotos?: any[];
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
  sitePhotos,
}) => {
  // Track which photos have successfully loaded
  const [loadedPhotos, setLoadedPhotos] = useState<Set<number>>(new Set());
  const [failedPhotos, setFailedPhotos] = useState<Set<number>>(new Set());

  const baseStyles =
    "flex flex-col gap-1 rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data - check multiple possible group names
  // The site_overview field can be in different groups: basic_information, site_info, site_overview, or site_information
  const siteOverview =
    qaData?.basic_information?.site_overview ||
    qaData?.site_info?.site_overview ||
    qaData?.site_overview?.site_overview ||
    qaData?.site_information?.site_overview;

  // Callback when a photo loads successfully
  const handlePhotoLoadSuccess = useCallback((index: number) => {
    setLoadedPhotos((prev) => {
      const newSet = new Set(prev);
      newSet.add(index);
      return newSet;
    });
  }, []);

  // Callback when a photo fails to load
  const handlePhotoLoadError = useCallback((index: number) => {
    setFailedPhotos((prev) => {
      const newSet = new Set(prev);
      newSet.add(index);
      return newSet;
    });
  }, []);

  // Check if we should show the photos section
  // Only show if at least one photo has successfully loaded
  const hasSuccessfullyLoadedPhotos = loadedPhotos.size > 0;

  // Check if there are photos from API
  const hasPhotosFromAPI = sitePhotos && sitePhotos.length > 0;

  // Check if all photos have finished loading (either success or failure)
  // This helps us decide if we should hide the card when no photos loaded
  const allPhotosProcessed = hasPhotosFromAPI
    ? loadedPhotos.size + failedPhotos.size >= sitePhotos.length
    : true; // If no photos from API, consider it "processed"

  console.log("hasSuccessfullyLoadedPhotos", hasSuccessfullyLoadedPhotos);
  console.log("hasPhotosFromAPI", hasPhotosFromAPI);
  console.log("allPhotosProcessed", allPhotosProcessed);
  console.log("siteOverview", siteOverview);
  // Hide the entire card if:
  // - No overview text AND
  // - (No photos from API OR all photos failed to load)
  if (!siteOverview) {
    if (!hasPhotosFromAPI) {
      // No photos from API and no overview → hide card
      return null;
    }
    if (allPhotosProcessed && !hasSuccessfullyLoadedPhotos) {
      // All photos processed but none loaded successfully and no overview → hide card
      return null;
    }
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[30%] items-center mb-4 hover:cursor-pointer">
        {icon && (
          <div
            className="mr-2"
            style={{
              width: "14px",
              height: "14px",
              flexShrink: 0,
            }}
          >
            <Image src={icon} width={14} height={14} alt={title} />
          </div>
        )}
        {title}
      </h3>
      {siteOverview && (
        <div className="flex rounded-[12px] text-[#344545] text-base">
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
      )}

      {/* Site Photos - Render all photos to track load status, but only show successfully loaded ones */}
      {sitePhotos && sitePhotos.length > 0 && (
        <div
          className={`flex gap-2 overflow-x-auto pb-2 ${
            hasSuccessfullyLoadedPhotos ? "" : "hidden"
          }`}
        >
          {sitePhotos.map((photo: any, index: number) => {
            // Only show photos that have successfully loaded
            const hasLoaded = loadedPhotos.has(index);

            return (
              <div
                key={photo.photo_id || index}
                className={`flex-shrink-0 w-32 h-32 rounded-lg overflow-hidden ${
                  hasLoaded ? "" : "hidden"
                }`}
              >
                <ProfileImage
                  src={photo.medium_url || photo.thumbnail_url || ""}
                  alt={photo.title || `Photo ${index + 1}`}
                  fallbackSrc="/images/profile.png"
                  className="w-full h-full object-cover"
                  onLoadSuccess={() => handlePhotoLoadSuccess(index)}
                  onLoadError={() => handlePhotoLoadError(index)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OverviewCard;
