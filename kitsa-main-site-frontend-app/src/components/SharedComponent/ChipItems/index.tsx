import React, { useState } from "react";

// Add explicit type definition for the props
interface ChipItemsProps {
  items: string[];
}

const ChipItems = ({ items = [] }: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);
  const maxVisible = 20;
  // Determine which items to show based on expanded state
  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMoreItems = items.length > maxVisible;
  return (
    <div className="flex flex-wrap gap-2">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          className="bg-gray-100 text-dark-gray rounded-full px-3 py-1 text-sm"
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