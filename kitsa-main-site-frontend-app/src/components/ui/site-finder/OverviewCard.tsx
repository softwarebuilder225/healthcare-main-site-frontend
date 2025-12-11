import React, { ReactNode } from "react";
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
  const baseStyles =
    "flex flex-col gap-4 rounded-[12px] bg-white p-6 relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data - check multiple possible group names
  // The site_overview field can be in different groups: basic_information, site_info, site_overview, or site_information
  const siteOverview =
    qaData?.basic_information?.site_overview ||
    qaData?.site_info?.site_overview ||
    qaData?.site_overview?.site_overview ||
    qaData?.site_information?.site_overview;

  // Show card if there's either site overview text or photos
  const hasPhotos = sitePhotos && sitePhotos.length > 0;
  if (!siteOverview && !hasPhotos) {
    return null;
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[30%] items-center">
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
      <div className="flex rounded-[12px] py-2 text-[#344545] text-base">
        {siteOverview}
      </div>

      {/* Site Photos */}
      {sitePhotos && sitePhotos.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {sitePhotos.map((photo: any, index: number) => (
            <div
              key={photo.photo_id || index}
              className="flex-shrink-0 w-32 h-32 rounded-lg overflow-hidden"
            >
              <ProfileImage
                src={photo.medium_url || photo.thumbnail_url || ""}
                alt={photo.title || `Photo ${index + 1}`}
                fallbackSrc=""
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OverviewCard;
