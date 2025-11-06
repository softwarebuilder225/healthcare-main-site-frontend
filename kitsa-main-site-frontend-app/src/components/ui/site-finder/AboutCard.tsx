import React from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface AboutCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
}

const AboutCard: React.FC<AboutCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
}) => {
  const baseStyles =
    "flex flex-col gap-4 pb-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get amenities and accessibility data from qa data
  const amenitiesData = qaData?.amenities;
  const accessibilityData = qaData?.accessibility;

  // Don't render if all data is empty
  if (
    (!amenitiesData || Object.keys(amenitiesData).length === 0) &&
    (!accessibilityData || Object.keys(accessibilityData).length === 0)
  ) {
    return null;
  }

  const amenitiesAvailable = amenitiesData?.amenities_available;
  const accessibilityFeatures = accessibilityData?.accessibility_features;
  const parkingOptions = accessibilityData?.parking_options;

  // Build amenities array (standard first, then custom)
  const amenitiesArray = [];
  if (amenitiesAvailable?.standard) {
    amenitiesArray.push(...amenitiesAvailable.standard);
  }
  if (amenitiesAvailable?.custom) {
    amenitiesArray.push(...amenitiesAvailable.custom);
  }

  // Build accessibility features array (standard first, then custom)
  const accessibilityFeaturesArray = [];
  if (accessibilityFeatures?.standard) {
    accessibilityFeaturesArray.push(...accessibilityFeatures.standard);
  }
  if (accessibilityFeatures?.custom) {
    accessibilityFeaturesArray.push(...accessibilityFeatures.custom);
  }

  // Build parking options array (standard first, then custom)
  const parkingOptionsArray = [];
  if (parkingOptions?.standard) {
    parkingOptionsArray.push(...parkingOptions.standard);
  }
  if (parkingOptions?.custom) {
    parkingOptionsArray.push(...parkingOptions.custom);
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="flex text-base p-4 font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[30%] flex items-center">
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
      {amenitiesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Amenities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={amenitiesArray} size="medium" />
          </div>
        </div>
      )}
      {accessibilityFeaturesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Accessibility Features</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={accessibilityFeaturesArray} size="medium" />
          </div>
        </div>
      )}
      {parkingOptionsArray.length > 0 && (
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
