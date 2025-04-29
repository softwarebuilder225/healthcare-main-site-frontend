import React, { useState, useEffect } from "react";

// Add explicit type definition for the props
interface ChipItemsProps {
  items: string[];
  chipColor?: "default" | "warning"; // Added color option
}

const ChipItems = ({ items = [], chipColor = "default" }: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Different max visible counts based on screen size
  const mobileMaxVisible = 5;
  const desktopMaxVisible = 10;

  // Get the appropriate maxVisible based on screen size
  const maxVisible = isMobile ? mobileMaxVisible : desktopMaxVisible;

  // Determine which items to show based on expanded state
  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMoreItems = items.length > maxVisible;

  // Determine background color based on chipColor prop
  const bgColor = chipColor === "warning" ? "bg-[#FFECE5]" : "bg-[#F5F5F5]";
  const textColor =
    chipColor === "warning" ? "text-[#E64A19]" : "text-[#757575]";

  // Check for mobile screen size on component mount and window resize
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // Common breakpoint for mobile
    };

    // Initial check
    checkIfMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkIfMobile);

    // Clean up
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  return (
    <div className="flex flex-wrap gap-2">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          className={`${bgColor} ${textColor} rounded px-[6px] sm:px-[10px] py-[3px] sm:py-[4px] text-xs sm:text-sm h-[20px] sm:h-[24px] flex items-center`}
        >
          {item}
        </div>
      ))}

      {/* Show/hide button if there are more items */}
      {hasMoreItems && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="bg-blue-100 text-blue-600 rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-medium hover:bg-blue-200 transition-colors"
        >
          {expanded ? "Show Less" : `+${items.length - maxVisible} More`}
        </button>
      )}
    </div>
  );
};

export default ChipItems;
