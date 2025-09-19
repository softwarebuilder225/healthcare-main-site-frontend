import React, { ReactNode } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface OverviewCardProps {
  overviewInfo: any;
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  overviewInfo,
  className = "",
  onClick,
  title,
  icon,
}) => {
  const baseStyles =
    "flex flex-col gap-4 rounded-[12px] bg-[#F9FAFC] p-4 relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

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
      <div className="flex rounded-[12px] p-4 bg-white text-[#344545] text-sm">
        CRP has proudly served the Philadelphia community as a dedicated
        Clinical Research site for over 25 years. Our diverse team reflects the
        community and participants we serve, fostering a culture of inclusion.
        With a fully electronic trial system, we reduce administrative burden so
        our focus stays on patient engagement and protocol adherence.
        Participants remain at the heart of everything we do. Many of our staff
        have been with us for over 15 years, and their experience and teamwork
        drive innovative solutions for the complex needs of clinical trials.
      </div>
    </div>
  );
};

export default OverviewCard;
