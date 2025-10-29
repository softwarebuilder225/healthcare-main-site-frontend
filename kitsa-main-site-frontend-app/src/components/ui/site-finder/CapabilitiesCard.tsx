import React, { ReactNode } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface CapabilitiesCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
}

const CapabilitiesCard: React.FC<CapabilitiesCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
}) => {
  const baseStyles =
    "flex flex-col gap-4 pb-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get capabilities data from qa data
  const phaseCapabilitiesData = qaData?.phase_capabilities;
  const additionalCapabilitiesData = qaData?.additional_capabilities;
  const essentialCapabilitiesData = qaData?.essential_capabilities;

  // Don't render if all capabilities data is empty
  if (
    (!phaseCapabilitiesData ||
      Object.keys(phaseCapabilitiesData).length === 0) &&
    (!additionalCapabilitiesData ||
      Object.keys(additionalCapabilitiesData).length === 0) &&
    (!essentialCapabilitiesData ||
      Object.keys(essentialCapabilitiesData).length === 0)
  ) {
    return null;
  }

  const phaseCapabilities = phaseCapabilitiesData?.phase_capabilities;
  const additionalCapabilities =
    additionalCapabilitiesData?.additional_capabilities;
  const essentialCapabilities =
    essentialCapabilitiesData?.essential_capabilities;

  // Build additional capabilities array (standard first, then custom)
  const additionalCapabilitiesArray = [];
  if (additionalCapabilities?.standard) {
    additionalCapabilitiesArray.push(...additionalCapabilities.standard);
  }
  if (additionalCapabilities?.custom) {
    additionalCapabilitiesArray.push(...additionalCapabilities.custom);
  }

  // Build essential capabilities array (standard first, then custom)
  const essentialCapabilitiesArray = [];
  if (essentialCapabilities?.standard) {
    essentialCapabilitiesArray.push(...essentialCapabilities.standard);
  }
  if (essentialCapabilities?.custom) {
    essentialCapabilitiesArray.push(...essentialCapabilities.custom);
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
