import React from "react";
import { EditOutlined } from "@ant-design/icons";
import { Activity } from "lucide-react";

interface OverviewCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  qaData?: any;
  onEdit?: () => void;
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  className = "",
  onClick,
  title,
  qaData,
  onEdit,
}) => {
  const baseStyles =
    "flex flex-col gap-1 rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD] shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data - check multiple possible group names
  // The site_overview field can be in different groups: basic_information, site_info, site_overview, or site_information
  // Also check for flat structure (formData from manage pages)
  const siteOverview =
    qaData?.basic_information?.site_overview ||
    qaData?.site_info?.site_overview ||
    qaData?.site_overview?.site_overview ||
    qaData?.site_information?.site_overview ||
    qaData?.site_overview; // Flat structure from manage pages

  // In edit mode (when onEdit is provided), always show the card even if empty
  // This allows users to add overview content
  const isEditMode = !!onEdit;
  const hasContent = !!siteOverview;

  // Check if we have any content to show (or if we're in edit mode)
  if (!hasContent && !isEditMode) {
    return null;
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex text-base font-medium text-[#133882] hover:text-[#0056D2] items-center hover:cursor-pointer">
          <Activity className="mr-2 w-3.5 h-3.5 flex-shrink-0" />
          {title}
        </h3>
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit overview"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
      {/* Overview text content */}
      <div className="w-full">
        {hasContent ? (
          <div
            className="tiptap-editor"
            style={{
              fontFamily:
                "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
              lineHeight: "1.6",
              fontSize: "16px",
              color: "#1f2937",
            }}
            dangerouslySetInnerHTML={{
              __html: siteOverview || "",
            }}
          />
        ) : (
          <div className="text-sm text-gray-500 py-4">
            Click "Edit" to add overview content.
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewCard;
