import React from "react";
import Image from "next/image";
import { EditOutlined } from "@ant-design/icons";

import ChipItems from "@/components/ui/ChipItems";

interface AboutCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const AboutCard: React.FC<AboutCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
  showWhenEmpty = false,
  onEditClick,
  showEditIcon = false,
}) => {
  const baseStyles =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get amenities and accessibility data from qa data
  const amenitiesData = qaData?.amenities;
  const accessibilityData = qaData?.accessibility;

  const hasData =
    (amenitiesData && Object.keys(amenitiesData).length > 0) ||
    (accessibilityData && Object.keys(accessibilityData).length > 0);

  // Don't render if all data is empty (unless showWhenEmpty is true)
  if (!showWhenEmpty && !hasData) {
    return null;
  }

  const amenitiesAvailable = amenitiesData?.amenities_available;
  const accessibilityFeatures = accessibilityData?.accessibility_features;
  const parkingOptions = accessibilityData?.parking_options;

  // Build amenities array (standard first, then custom) and deduplicate
  const amenitiesArray: string[] = [];
  if (amenitiesAvailable?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(amenitiesAvailable.standard)
    ) as string[];
    amenitiesArray.push(...deduplicatedStandard);
  }
  if (amenitiesAvailable?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(amenitiesAvailable.custom)
    ) as string[];
    amenitiesArray.push(...deduplicatedCustom);
  }

  // Build accessibility features array (standard first, then custom) and deduplicate
  const accessibilityFeaturesArray: string[] = [];
  if (accessibilityFeatures?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(accessibilityFeatures.standard)
    ) as string[];
    accessibilityFeaturesArray.push(...deduplicatedStandard);
  }
  if (accessibilityFeatures?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(accessibilityFeatures.custom)
    ) as string[];
    accessibilityFeaturesArray.push(...deduplicatedCustom);
  }

  // Build parking options array (standard first, then custom) and deduplicate
  const parkingOptionsArray: string[] = [];
  if (parkingOptions?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(parkingOptions.standard)
    ) as string[];
    parkingOptionsArray.push(...deduplicatedStandard);
  }
  if (parkingOptions?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(parkingOptions.custom)
    ) as string[];
    parkingOptionsArray.push(...deduplicatedCustom);
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      {showEditIcon && onEditClick && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEditClick();
          }}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title={`Edit ${title}`}
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base p-4 font-medium text-[#133882] hover:text-[#0056D2] hover:cursor-pointer w-full sm:w-[30%] flex items-center">
        {icon && (
          <div
            className="mr-[8px]"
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
      {hasData && amenitiesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Amenities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={amenitiesArray} size="medium" />
          </div>
        </div>
      )}
      {hasData && accessibilityFeaturesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Accessibility Features</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={accessibilityFeaturesArray} size="medium" />
          </div>
        </div>
      )}
      {hasData && parkingOptionsArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Parking Options</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={parkingOptionsArray} size="medium" />
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutCard;
