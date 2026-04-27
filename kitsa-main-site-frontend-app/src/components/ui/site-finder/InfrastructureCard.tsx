import React, { ReactNode } from "react";
import Image from "next/image";
import { EditOutlined } from "@ant-design/icons";

import ChipItems from "@/components/ui/ChipItems";

interface InfrastructureCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const InfrastructureCard: React.FC<InfrastructureCardProps> = ({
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

  // Get infrastructure data from qa data
  const infraStats = qaData?.infra_statistics;
  const imagingEquipmentData = qaData?.imaging_equipment;
  const labCapabilitiesData = qaData?.laboratory_capabilities;

  const hasData =
    (infraStats && Object.keys(infraStats).length > 0) ||
    (imagingEquipmentData && Object.keys(imagingEquipmentData).length > 0) ||
    (labCapabilitiesData && Object.keys(labCapabilitiesData).length > 0);

  // Don't render if all infrastructure data is empty (unless showWhenEmpty is true)
  if (!showWhenEmpty && !hasData) {
    return null;
  }

  const examRooms = infraStats?.exam_rooms;
  const infusionChairs = infraStats?.infusion_chairs;
  const researchSpaceSqft = infraStats?.research_space_sqft;
  const totalBeds = infraStats?.total_beds;

  // Count how many infrastructure stats we have
  const infraStatsCount = [
    examRooms,
    infusionChairs,
    researchSpaceSqft,
    totalBeds,
  ].filter(Boolean).length;

  // Get imaging equipment data and deduplicate
  const imagingEquipment = imagingEquipmentData?.imaging_equipment_standard;
  const imagingEquipmentArray: string[] = [];
  if (imagingEquipment?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(imagingEquipment.standard)
    ) as string[];
    imagingEquipmentArray.push(...deduplicatedStandard);
  }
  if (imagingEquipment?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(imagingEquipment.custom)
    ) as string[];
    imagingEquipmentArray.push(...deduplicatedCustom);
  }

  // Get laboratory capabilities data and deduplicate
  const labCapabilities = labCapabilitiesData?.lab_capabilities;
  const labCapabilitiesArray: string[] = [];
  if (labCapabilities?.standard) {
    const deduplicatedStandard = Array.from(
      new Set(labCapabilities.standard)
    ) as string[];
    labCapabilitiesArray.push(...deduplicatedStandard);
  }
  if (labCapabilities?.custom) {
    const deduplicatedCustom = Array.from(
      new Set(labCapabilities.custom)
    ) as string[];
    labCapabilitiesArray.push(...deduplicatedCustom);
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
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-wrap gap-2 sm:w-[75%]">
          {hasData && (
            <>
              {examRooms && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[120px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {examRooms}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Exam Rooms
                  </div>
                </div>
              )}
              {infusionChairs && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[120px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {infusionChairs}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Infusion Chairs
                  </div>
                </div>
              )}
              {researchSpaceSqft && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[140px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {researchSpaceSqft.toLocaleString()} sq ft
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Research Space
                  </div>
                </div>
              )}
              {totalBeds && (
                <div className="p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] flex-shrink-0 min-w-[120px]">
                  <div className="text-base font-semibold text-[#101828]">
                    {totalBeds}
                  </div>
                  <div className="text-sm font-medium text-[#4A5565]">
                    Total Beds
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {hasData && imagingEquipmentArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Imaging Equipment</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={imagingEquipmentArray} size="medium" />
          </div>
        </div>
      )}
      {hasData && labCapabilitiesArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Laboratory Capabilities</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0 ">
            <ChipItems items={labCapabilitiesArray} size="medium" />
          </div>
        </div>
      )}
    </div>
  );
};

export default InfrastructureCard;
