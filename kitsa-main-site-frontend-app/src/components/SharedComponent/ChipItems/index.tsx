import React, { useState } from "react";

// Add explicit type definition for the props
interface ChipItemsProps {
  items: string[];
  chipColor?: "default" | "warning"; // Added color option
}

const ChipItems = ({ items = [], chipColor = "default" }: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);
  const maxVisible = 10;
  // Determine which items to show based on expanded state
  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMoreItems = items.length > maxVisible;

  // Determine background color based on chipColor prop
  const bgColor = chipColor === "warning" ? "bg-[#FFECE5]" : "bg-[#F5F5F5]";
  const textColor = chipColor === "warning" ? "text-[#E64A19]" : "text-[#757575]"

  return (
    <div className="flex flex-wrap gap-2">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          className={`${bgColor} ${textColor} rounded px-[10px] py-[4px] h-[24px] flex items-center`}
        >
          {item}
        </div>
      ))}
      {/* Show/hide button if there are more items */}
      {hasMoreItems && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="bg-blue-100 text-blue-600 rounded-full px-3 py-1 text-sm font-medium hover:bg-blue-200 transition-colors"
        >
          {expanded ? "Show Less" : `+${items.length - maxVisible} More`}
        </button>
      )}
    </div>
  );
};

export default ChipItems;
