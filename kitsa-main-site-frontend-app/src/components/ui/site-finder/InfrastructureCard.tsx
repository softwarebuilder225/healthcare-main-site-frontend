import React, { ReactNode } from "react";
import Image from "next/image";

import ChipItems from "@/components/ui/ChipItems";

interface InfrastructureCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: string;
  qaData?: any;
}

const InfrastructureCard: React.FC<InfrastructureCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
}) => {
  const baseStyles =
    "flex flex-col gap-4 pb-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD]";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get infrastructure data from qa data
  const infraStats = qaData?.infra_statistics;
  const imagingEquipmentData = qaData?.imaging_equipment;
  const labCapabilitiesData = qaData?.laboratory_capabilities;

  // Don't render if all infrastructure data is empty
  if (
    (!infraStats || Object.keys(infraStats).length === 0) &&
    (!imagingEquipmentData || Object.keys(imagingEquipmentData).length === 0) &&
    (!labCapabilitiesData || Object.keys(labCapabilitiesData).length === 0)
  ) {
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

  // Determine width class based on number of items
  const widthClass = infraStatsCount < 4 ? "w-1/3" : "w-1/4";

  // Get imaging equipment data
  const imagingEquipment = imagingEquipmentData?.imaging_equipment_standard;
  const imagingEquipmentArray = [];
  if (imagingEquipment?.standard) {
    imagingEquipmentArray.push(...imagingEquipment.standard);
  }
  if (imagingEquipment?.custom) {
    imagingEquipmentArray.push(...imagingEquipment.custom);
  }

  // Get laboratory capabilities data
  const labCapabilities = labCapabilitiesData?.lab_capabilities;
  const labCapabilitiesArray = [];
  if (labCapabilities?.standard) {
    labCapabilitiesArray.push(...labCapabilities.standard);
  }
  if (labCapabilities?.custom) {
    labCapabilitiesArray.push(...labCapabilities.custom);
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <h3 className="flex text-base p-4 font-medium text-[#133882] hover:text-[#0056D2] w-full sm:w-[25%] flex items-center">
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
        <div className="flex flex-row gap-2 sm:w-[75%]">
          {examRooms && (
            <div
              className={`p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] ${widthClass}`}
            >
              <div className="text-base font-semibold text-[#101828]">
                {examRooms}
              </div>
              <div className="text-sm font-medium text-[#4A5565]">
                Exam Rooms
              </div>
            </div>
          )}
          {infusionChairs && (
            <div
              className={`p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] ${widthClass}`}
            >
              <div className="text-base font-semibold text-[#101828]">
                {infusionChairs}
              </div>
              <div className="text-sm font-medium text-[#4A5565]">
                Infusion Chairs
              </div>
            </div>
          )}
          {researchSpaceSqft && (
            <div
              className={`p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] ${widthClass}`}
            >
              <div className="text-base font-semibold text-[#101828]">
                {researchSpaceSqft.toLocaleString()} sq ft
              </div>
              <div className="text-sm font-medium text-[#4A5565]">
                Research Space
              </div>
            </div>
          )}
          {totalBeds && (
            <div
              className={`p-2 rounded-lg flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] ${widthClass}`}
            >
              <div className="text-base font-semibold text-[#101828]">
                {totalBeds}
              </div>
              <div className="text-sm font-medium text-[#4A5565]">
                Total Beds
              </div>
            </div>
          )}
        </div>
      </div>
      {imagingEquipmentArray.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <h3 className="text-sm px-4 font-medium text-[#3E3E3E] w-full sm:w-[25%] flex">
            <div className="pl-0 sm:pl-[22px]">Imaging Equipment</div>
          </h3>
          <div className="flex items-center flex-1 text-left px-4 sm:px-0">
            <ChipItems items={imagingEquipmentArray} size="medium" />
          </div>
        </div>
      )}
      {labCapabilitiesArray.length > 0 && (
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
