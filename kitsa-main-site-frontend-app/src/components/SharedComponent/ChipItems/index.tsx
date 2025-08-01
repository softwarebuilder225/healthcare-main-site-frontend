import React, { useState, useEffect, useRef } from "react";

// Update type definition to include new color options and click handler
interface ChipItemsProps {
  items: string[];
  chipColor?: "default" | "warning" | "condition" | "sponsor";
  size?: "small" | "medium" | "large";
  truncate?: boolean; // Add option to control text truncation
  onChipClick?: (item: string, index: number) => void; // Optional click handler
}

const ChipItems = ({
  items = [],
  chipColor = "default",
  size = "medium",
  truncate = false, // Default to showing full text
  onChipClick, // Optional click handler
}: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Different max visible counts based on container width
  const getVisibleCount = () => {
    if (containerWidth < 400) return 3;
    if (containerWidth < 600) return 5;
    if (containerWidth < 900) return 8;
    return 10;
  };

  // Get the appropriate maxVisible based on container width
  const maxVisible = getVisibleCount();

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
      default:
        return "bg-[#F5F5F5]";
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
      default:
        return "text-[#757575]";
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
    small: "px-2 py-1 text-sm",
    medium: "px-2.5 py-1.5 text-sm sm:text-sm",
    large: "px-3 py-2 text-md",
  };

  // Handle chip click
  const handleChipClick = (item: string, index: number) => {
    if (onChipClick) {
      onChipClick(item, index);
    }
  };

  // Check for viewport changes
  useEffect(() => {
    const checkViewport = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    // Initial check
    checkViewport();

    // Set up ResizeObserver for more accurate container width tracking
    const resizeObserver = new ResizeObserver(() => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Add window resize listener for general device changes
    window.addEventListener("resize", checkViewport);

    // Clean up
    return () => {
      window.removeEventListener("resize", checkViewport);
      resizeObserver.disconnect();
    };
  }, []);

  // Determine if chips should be clickable
  const isClickable = !!onChipClick;

  return (
    <div ref={containerRef} className="flex flex-wrap gap-1.5">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          title={item} // Keep tooltip for accessibility
          onClick={() => handleChipClick(item, index)}
          className={`${bgColor} ${textColor} rounded-[16px] ${sizeStyles[size]
            } 
                     flex items-center ${truncate
              ? "whitespace-nowrap overflow-hidden text-ellipsis"
              : "break-words"
            } 
                     ${truncate
              ? size === "small"
                ? "max-w-[120px]"
                : size === "medium"
                  ? "max-w-[150px]"
                  : "max-w-[180px]"
              : ""
            }
                     ${isClickable ? `${hoverBgColor} cursor-pointer transition-colors duration-150 select-none` : ""}`}
        >
          <span className={truncate ? "truncate" : ""}>{item}</span>
        </div>
      ))}

      {/* Show/hide button if there are more items */}
      {hasMoreItems && (
        <button
          onClick={() => setExpanded(!expanded)}
          className={`bg-blue-100 text-blue-600 rounded-[4px] font-medium hover:bg-blue-200 transition-colors
                    ${size === "small"
              ? "px-1.5 py-0.5 text-xs"
              : size === "medium"
                ? "px-2 py-1 text-xs sm:text-sm"
                : "px-3 py-1.5 text-sm"
            }`}
        >
          {expanded ? "Show Less" : `+${items.length - maxVisible}`}
        </button>
      )}
    </div>
  );
};

export default ChipItems;