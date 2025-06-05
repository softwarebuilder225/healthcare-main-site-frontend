import React, { useState, useRef, useEffect } from "react";

type TagsProps = {
  tags?: string[];
  limit?: number;
  variant?: "primary" | "secondary" | "tertiary";
  chipSize?: "small" | "medium" | "large";
};

const chipSizeClasses = {
  small: "text-xs px-2 py-0.5",
  medium: "text-sm px-3 py-1",
  large: "text-base px-4 py-1.5",
};

const variantClasses = {
  primary: "bg-gray-100 text-gray-600 border-none",
  secondary: "bg-teal-50 text-teal-700 border-none",
  tertiary: "bg-white text-gray-600 border border-gray-300",
};

const borderRadius = "rounded-full";

const Tags: React.FC<TagsProps> = ({
  tags = [],
  limit = 2,
  variant = "primary",
  chipSize = "small",
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const visibleTags = tags.slice(0, limit);
  const remainingTags = tags.slice(limit);
  const hasMoreTags = tags.length > limit;

  // Close popover on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        anchorEl &&
        !anchorEl.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    }
    if (popoverOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [popoverOpen, anchorEl]);

  return (
    <div className="flex flex-wrap gap-1 w-full items-center">
      {visibleTags.map((tag, idx) => (
        <span
          key={idx}
          className={`
            ${chipSizeClasses[chipSize]}
            ${variantClasses[variant]}
            ${borderRadius}
            inline-block
            whitespace-nowrap
            border
          `}
        >
          {tag}
        </span>
      ))}
      {hasMoreTags && (
        <>
          <div
            ref={setAnchorEl}
            tabIndex={0}
            className={`
              ${chipSizeClasses[chipSize]}
              bg-white text-gray-600 border border-gray-400 cursor-pointer ${borderRadius}
              inline-block select-none
            `}
            onClick={() => setPopoverOpen((open) => !open)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ")
                setPopoverOpen((open) => !open);
            }}
            aria-haspopup="true"
            aria-expanded={popoverOpen}
          >
            +{remainingTags.length}
          </div>
          {popoverOpen && (
            <div
              ref={popoverRef}
              className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-2 max-h-60 overflow-auto"
              style={{
                left: anchorEl?.getBoundingClientRect().left ?? 0,
                top:
                  (anchorEl?.getBoundingClientRect().bottom ?? 0) +
                  window.scrollY,
              }}
            >
              <div className="flex flex-col gap-1">
                {remainingTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className={`
                      ${chipSizeClasses[chipSize]}
                      ${variantClasses[variant]}
                      ${borderRadius}
                      inline-block
                      whitespace-nowrap
                      border
                    `}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Tags;
