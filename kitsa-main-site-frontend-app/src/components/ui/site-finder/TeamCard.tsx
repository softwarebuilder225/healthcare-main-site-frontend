import React, { ReactNode } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface TeamCardProps {
  teamInfo: any;
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
}

const TeamCard: React.FC<TeamCardProps> = ({
  teamInfo,
  className = "",
  onClick,
  title,
  icon,
}) => {
  const baseStyles =
    "flex flex-col gap-4 rounded-[12px] p-4 bg-white relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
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
        <div className="flex flex-row gap-2 sm:w-[70%] md:w-[60%]">
          <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] w-1/3">
            <div className="text-base font-semibold text-[#101828]">9</div>
            <div className="text-sm font-medium text-[#4A5565]">
              Team Members
            </div>
          </div>
          <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] w-1/3">
            <div className="text-base font-semibold text-[#101828]">24</div>
            <div className="text-sm font-medium text-[#4A5565]">
              Principal Investigators
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <h3 className="text-sm font-medium text-[#3E3E3E] w-full sm:w-[30%] flex">
          Languages Spoken
        </h3>
        <div className="flex-1 text-left">
          <ChipItems items={["English", "Spanish", "Hindi"]} size="small" />
        </div>
      </div>
    </div>
  );
};

export default TeamCard;
