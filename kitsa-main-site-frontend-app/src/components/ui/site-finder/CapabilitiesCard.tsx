import React, { ReactNode } from "react";
import Image from "next/image";
import { EditOutlined } from "@ant-design/icons";

import ChipItems from "@/components/ui/ChipItems";

interface CapabilitiesCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const CapabilitiesCard: React.FC<CapabilitiesCardProps> = ({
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

  // Get capabilities data from qa data
  const phaseCapabilitiesData = qaData?.phase_capabilities;
  const additionalCapabilitiesData = qaData?.additional_capabilities;
  const essentialCapabilitiesData = qaData?.essential_capabilities;

  const hasData =
    (phaseCapabilitiesData && Object.keys(phaseCapabilitiesData).length > 0) ||
    (additionalCapabilitiesData &&
      Object.keys(additionalCapabilitiesData).length > 0) ||
    (essentialCapabilitiesData &&
      Object.keys(essentialCapabilitiesData).length > 0);

  // Don't render if all capabilities data is empty (unless showWhenEmpty is true)
  if (!showWhenEmpty && !hasData) {
    return null;
  }

  const phaseCapabilitiesRaw = phaseCapabilitiesData?.phase_capabilities;
  const additionalCapabilities =
    additionalCapabilitiesData?.additional_capabilities;
  const essentialCapabilities =
    essentialCapabilitiesData?.essential_capabilities;

  // Deduplicate phase capabilities
  const phaseCapabilities = Array.isArray(phaseCapabilitiesRaw)
    ? (Array.from(new Set(phaseCapabilitiesRaw)) as string[])
    : phaseCapabilitiesRaw;

  // Build additional capabilities array (standard first, then custom) and deduplicate
  const additionalCapabilitiesArray: string[] = [];
  if (additionalCapabilities?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(additionalCapabilities.standard)
    ) as string[];
    additionalCapabilitiesArray.push(...deduplicatedStandard);
  }
  if (additionalCapabilities?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(additionalCapabilities.custom)
    ) as string[];
    additionalCapabilitiesArray.push(...deduplicatedCustom);
  }

  // Build essential capabilities array (standard first, then custom) and deduplicate
  const essentialCapabilitiesArray: string[] = [];
  if (essentialCapabilities?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(essentialCapabilities.standard)
    ) as string[];
    essentialCapabilitiesArray.push(...deduplicatedStandard);
  }
  if (essentialCapabilities?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(essentialCapabilities.custom)
    ) as string[];
    essentialCapabilitiesArray.push(...deduplicatedCustom);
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
      {phaseCapabilities && phaseCapabilities.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Phase Capabilities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={phaseCapabilities} size="medium" />
          </div>
        </div>
      )}
      {additionalCapabilitiesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Additional Capabilities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={additionalCapabilitiesArray} size="medium" />
          </div>
        </div>
      )}
      {essentialCapabilitiesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex ">
            <div className="pl-0 sm:pl-[22px]">Essential Capabilities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <div className="flex flex-wrap">
              {essentialCapabilitiesArray.map((item, index) => (
                <div
                  className="flex text-sm text-[#3E3E3E] w-full md:w-1/2 lg:w-1/3 flex items-center gap-1 my-1"
                  key={index}
                >
                  <div
                    className="mr-[8px]"
                    style={{
                      width: "14px",
                      height: "14px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src={"/images/Sites/checkmark.svg"}
                      width={14}
                      height={14}
                      alt={title}
                    />
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CapabilitiesCard;
