import React, { ReactNode } from "react";
import Image from "next/image";
import { EditOutlined } from "@ant-design/icons";

import ChipItems from "@/components/ui/ChipItems";

interface TeamCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const TeamCard: React.FC<TeamCardProps> = ({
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

  // Get team data from qa data
  const teamData = qaData?.team_expertise;
  const hasData = teamData && Object.keys(teamData).length > 0;

  // Don't render if team_expertise is empty (unless showWhenEmpty is true)
  if (!showWhenEmpty && (!teamData || Object.keys(teamData).length === 0)) {
    return null;
  }

  const totalTeam = teamData?.total_team;
  const totalPi = teamData?.total_pi;
  const totalCrc = teamData?.total_crc;
  const languagesSpoken = teamData?.languages_spoken;

  // Build languages array (standard first, then custom) and deduplicate
  const languagesArray: string[] = [];
  if (languagesSpoken?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(languagesSpoken.standard)
    ) as string[];
    languagesArray.push(...deduplicatedStandard);
  }
  if (languagesSpoken?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(languagesSpoken.custom)
    ) as string[];
    languagesArray.push(...deduplicatedCustom);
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
      <div className="flex flex-col sm:flex-row">
        <h3 className="flex text-base font-medium p-4 text-[#133882] hover:text-[#0056D2] hover:cursor-pointer w-full sm:w-[25%] flex items-center">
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
        <div className="flex flex-wrap gap-2 sm:w-[75%]">
          {hasData && (
            <>
              {totalTeam && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[120px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {totalTeam}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Team Members
                  </div>
                </div>
              )}
              {totalPi && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[140px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {totalPi}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Principal Investigators
                  </div>
                </div>
              )}
              {totalCrc && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[180px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {totalCrc}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Clinical Research Coordinator
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {languagesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row">
          <h3 className="p-4 text-sm font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Languages Spoken</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={languagesArray} size="medium" />
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamCard;
