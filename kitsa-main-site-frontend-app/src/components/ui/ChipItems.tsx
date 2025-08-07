import React, { useState } from "react";

// Update type definition to include new color options and click handler
interface ChipItemsProps {
  items: string[];
  chipColor?: "default" | "warning" | "condition" | "sponsor" | "tag";
  size?: "small" | "medium" | "large";
  truncate?: boolean; // Add option to control text truncation
  onChipClick?: (item: string, index: number) => void; // Optional click handler
  maxVisible?: number; // Add option to control max visible items
}

const ChipItems = ({
  items = [],
  chipColor = "default",
  size = "medium",
  truncate = false, // Default to showing full text
  onChipClick, // Optional click handler
  maxVisible = 8, // Default to showing 8 items
}: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);

  // Determine which items to show based on expanded state
  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMoreItems = items.length > maxVisible;

  // Determine background color based on chipColor prop
  const getBgColor = () => {
    switch (chipColor) {
      case "warning":
        return "bg-[#FFECE5]";
      case "condition":
        return "bg-[#FFEDDC]";
      case "sponsor":
        return "bg-[#E8EFFF]";
      case "tag":
        return "bg-[#EDFFFB]";
      default:
        return "bg-[#F1F1F1]";
    }
  };

  const getTextColor = () => {
    switch (chipColor) {
      case "warning":
        return "text-[#E64A19]";
      case "condition":
        return "text-[#803E00]";
      case "sponsor":
        return "text-[#133882]";
      case "tag":
        return "text-[#3D8E8F]";
      default:
        return "text-[#3E3E3E]";
    }
  };

  // Get hover colors for clickable chips
  const getHoverBgColor = () => {
    switch (chipColor) {
      case "warning":
        return "hover:bg-[#FFD7CC]";
      case "condition":
        return "hover:bg-[#FFE0C7]";
      case "sponsor":
        return "hover:bg-[#D1E0FF]";
      default:
        return "hover:bg-[#E8E8E8]";
    }
  };

  const bgColor = getBgColor();
  const textColor = getTextColor();
  const hoverBgColor = getHoverBgColor();

  // Determine size-related styles
  const sizeStyles = {
    small: "px-[8px] py-[2.5px] text-xs",
    medium: "px-2.5 py-1.5 text-sm sm:text-sm",
    large: "px-3 py-2 text-md",
  };

  // Handle chip click
  const handleChipClick = (item: string, index: number) => {
    if (onChipClick) {
      onChipClick(item, index);
    }
  };

  // Determine if chips should be clickable
  const isClickable = !!onChipClick;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          title={item} // Keep tooltip for accessibility
          onClick={() => handleChipClick(item, index)}
          className={`${bgColor} ${textColor} rounded-[16px] ${
            sizeStyles[size]
          } 
                     flex items-center ${
                       truncate
                         ? "whitespace-nowrap overflow-hidden text-ellipsis"
                         : "break-words"
                     } 
                     ${
                       truncate
                         ? size === "small"
                           ? "max-w-[120px]"
                           : size === "medium"
                           ? "max-w-[150px]"
                           : "max-w-[180px]"
                         : ""
                     }
                     ${
                       isClickable
                         ? `${hoverBgColor} cursor-pointer transition-colors duration-150 select-none`
                         : ""
                     }`}
        >
          <span className={truncate ? "truncate" : ""}>{item}</span>
        </div>
      ))}

      {/* Show/hide button if there are more items */}
      {hasMoreItems && (
        <button
          onClick={() => setExpanded(!expanded)}
          className={`${bgColor} ${textColor} rounded-[16px] font-medium hover:opacity-80 transition-opacity
                    ${sizeStyles[size]} flex items-center`}
        >
          {expanded ? "Show Less" : `+${items.length - maxVisible} more`}
        </button>
      )}
    </div>
  );
};

export default ChipItems;
