import React, { ReactNode } from "react";
import Image from "next/image";
import { EditOutlined } from "@ant-design/icons";
import { Zap } from "lucide-react";

import ChipItems from "@/components/ui/ChipItems";

interface CapabilitiesCardProps {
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
  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  const phaseCapabilitiesData = qaData?.phase_capabilities;
  const additionalCapabilitiesData = qaData?.additional_capabilities;
  const essentialCapabilitiesData = qaData?.essential_capabilities;

  const hasData =
    (phaseCapabilitiesData && Object.keys(phaseCapabilitiesData).length > 0) ||
    (additionalCapabilitiesData && Object.keys(additionalCapabilitiesData).length > 0) ||
    (essentialCapabilitiesData && Object.keys(essentialCapabilitiesData).length > 0);

  if (!showWhenEmpty && !hasData) return null;

  const phaseCapabilitiesRaw = phaseCapabilitiesData?.phase_capabilities;
  const additionalCapabilities = additionalCapabilitiesData?.additional_capabilities;
  const essentialCapabilities = essentialCapabilitiesData?.essential_capabilities;

  const phaseCapabilities = Array.isArray(phaseCapabilitiesRaw)
    ? (Array.from(new Set(phaseCapabilitiesRaw)) as string[])
    : phaseCapabilitiesRaw;

  const additionalCapabilitiesArray: string[] = [];
  if (additionalCapabilities?.standard)
    additionalCapabilitiesArray.push(...(Array.from(new Set(additionalCapabilities.standard)) as string[]));
  if (additionalCapabilities?.custom)
    additionalCapabilitiesArray.push(...(Array.from(new Set(additionalCapabilities.custom)) as string[]));

  const essentialCapabilitiesArray: string[] = [];
  if (essentialCapabilities?.standard)
    essentialCapabilitiesArray.push(...(Array.from(new Set(essentialCapabilities.standard)) as string[]));
  if (essentialCapabilities?.custom)
    essentialCapabilitiesArray.push(...(Array.from(new Set(essentialCapabilities.custom)) as string[]));

  const sections = [
    { key: "phase", label: "Phase Capabilities", items: phaseCapabilities?.length ? phaseCapabilities : [] },
    { key: "additional", label: "Additional Capabilities", items: additionalCapabilitiesArray },
    { key: "essential", label: "Essential Capabilities", items: essentialCapabilitiesArray, isChecklist: true },
  ].filter((s) => s.items.length > 0);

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
        {sections.length > 0 ? (
          <>
            {sections.map((section, idx) => (
              <div key={section.key}>
                {idx > 0 && <Divider />}
                <SectionLabel text={section.label} />
                {section.isChecklist ? (
                  <div className="flex flex-wrap">
                    {section.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-foreground w-full md:w-1/2 lg:w-1/3 mb-1.5">
                        <Image src="/images/Sites/checkmark.svg" width={14} height={14} alt="" />
                        {item}
                      </div>
                    ))}
                  </div>
                ) : (
                  <ChipItems items={section.items} size="small" />
                )}
              </div>
            ))}
          </>
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <Zap className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No capabilities added yet</p>
            <p className="text-xs text-muted-foreground">Add phase, additional, and essential capabilities.</p>
            {showEditIcon && onEditClick && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEditClick(); }}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add capabilities
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CapabilitiesCard;
