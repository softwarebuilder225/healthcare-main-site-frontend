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
      <div className="flex flex-col sm:flex-row">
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
