import React, { ReactNode } from "react";
import { EditOutlined } from "@ant-design/icons";
import { Building2 } from "lucide-react";

import ChipItems from "@/components/ui/ChipItems";

interface InfrastructureCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const SectionLabel = ({ text }: { text: string }) => (
  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
    {text}
  </p>
);

const Divider = () => <div className="border-t border-border my-3" />;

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
  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  const infraStats = qaData?.infra_statistics;
  const imagingEquipmentData = qaData?.imaging_equipment;
  const labCapabilitiesData = qaData?.laboratory_capabilities;

  const hasData =
    (infraStats && Object.keys(infraStats).length > 0) ||
    (imagingEquipmentData && Object.keys(imagingEquipmentData).length > 0) ||
    (labCapabilitiesData && Object.keys(labCapabilitiesData).length > 0);

  if (!showWhenEmpty && !hasData) return null;

  const examRooms = infraStats?.exam_rooms;
  const infusionChairs = infraStats?.infusion_chairs;
  const researchSpaceSqft = infraStats?.research_space_sqft;
  const totalBeds = infraStats?.total_beds;

  const stats = [
    { value: examRooms, label: "Exam Rooms" },
    { value: infusionChairs, label: "Infusion Chairs" },
    { value: researchSpaceSqft ? `${researchSpaceSqft.toLocaleString()} sq ft` : undefined, label: "Research Space" },
    { value: totalBeds, label: "Total Beds" },
  ].filter((s) => s.value !== undefined && s.value !== null && s.value !== "");

  const imagingEquipment = imagingEquipmentData?.imaging_equipment_standard;
  const imagingEquipmentArray: string[] = [];
  if (imagingEquipment?.standard)
    imagingEquipmentArray.push(...(Array.from(new Set(imagingEquipment.standard)) as string[]));
  if (imagingEquipment?.custom)
    imagingEquipmentArray.push(...(Array.from(new Set(imagingEquipment.custom)) as string[]));

  const labCapabilities = labCapabilitiesData?.lab_capabilities;
  const labCapabilitiesArray: string[] = [];
  if (labCapabilities?.standard)
    labCapabilitiesArray.push(...(Array.from(new Set(labCapabilities.standard)) as string[]));
  if (labCapabilities?.custom)
    labCapabilitiesArray.push(...(Array.from(new Set(labCapabilities.custom)) as string[]));

  const hasContent = stats.length > 0 || imagingEquipmentArray.length > 0 || labCapabilitiesArray.length > 0;

  return (
    <div
      className={`flex flex-col rounded-[12px] bg-card border border-solid border-border shadow-md overflow-hidden transition-shadow duration-200 hover:shadow-lg ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      {/* Header */}
      <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          {icon && (
            <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
              {icon}
            </div>
          )}
          <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        </div>
        {showEditIcon && onEditClick && (
          <button
            onClick={(e) => { e.stopPropagation(); onEditClick(); }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors"
            title={`Edit ${title}`}
          >
            <EditOutlined style={{ fontSize: "14px" }} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="px-6 py-4">
        {hasContent ? (
          <>
            {/* Stats */}
            {stats.length > 0 && (
              <div>
                <SectionLabel text="Facility Stats" />
                <div className="flex flex-wrap gap-3">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col gap-0.5 px-4 py-3 rounded-lg border border-border bg-background min-w-[110px]"
                    >
                      <span className="text-xl font-bold text-foreground">{s.value}</span>
                      <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.length > 0 && (imagingEquipmentArray.length > 0 || labCapabilitiesArray.length > 0) && <Divider />}

            {/* Imaging Equipment */}
            {imagingEquipmentArray.length > 0 && (
              <div>
                <SectionLabel text="Imaging Equipment" />
                <ChipItems items={imagingEquipmentArray} size="small" />
              </div>
            )}

            {imagingEquipmentArray.length > 0 && labCapabilitiesArray.length > 0 && <Divider />}

            {/* Lab Capabilities */}
            {labCapabilitiesArray.length > 0 && (
              <div>
                <SectionLabel text="Laboratory Capabilities" />
                <ChipItems items={labCapabilitiesArray} size="small" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <Building2 className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No infrastructure data added yet</p>
            <p className="text-xs text-muted-foreground">Add facility stats, imaging equipment, and lab capabilities.</p>
            {showEditIcon && onEditClick && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEditClick(); }}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add infrastructure
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InfrastructureCard;
