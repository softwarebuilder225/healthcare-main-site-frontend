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
      <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          {icon && (
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
              <Image src={icon} width={16} height={16} alt={title} />
            </div>
          )}
          <h3 className="text-[14px] font-semibold text-gray-800">{title}</h3>
        </div>
        {showEditIcon && onEditClick && (
          <button
            onClick={(e) => { e.stopPropagation(); onEditClick(); }}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title={`Edit ${title}`}
          >
            <EditOutlined style={{ fontSize: "14px" }} />
          </button>
        )}
      </div>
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
