import React, { ReactNode } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface OverviewCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
}) => {
  const baseStyles =
    "flex flex-col gap-4 rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data
  const siteOverview = qaData?.basic_information?.site_overview;

  // Don't render if no site overview data
  if (!siteOverview) {
    return null;
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[30%] flex items-center">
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
      <div className="flex rounded-[12px] p-4 bg-[#F9FAFC] text-[#344545] text-base">
        {siteOverview}
      </div>
    </div>
  );
};

export default OverviewCard;
