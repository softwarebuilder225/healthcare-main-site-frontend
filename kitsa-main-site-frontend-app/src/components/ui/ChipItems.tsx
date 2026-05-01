import React, { useState } from "react";
import { colorTokens, type ChipColor } from "@/components/ui/Chip";

// Legacy chipColor preset → new ChipColor
const legacyColorMap: Record<string, ChipColor> = {
  default:   "neutral",
  warning:   "orange",
  condition: "amber",
  sponsor:   "blue",
  tag:       "cyan",
  primary:   "primary",
};

interface ChipItemsProps {
  items: string[];
  /** Legacy color preset (kept for backward compat) */
  chipColor?: "default" | "warning" | "condition" | "sponsor" | "tag" | "primary";
  /** New explicit color — overrides chipColor */
  color?: ChipColor;
  /** "subtle" (default) uses lighter tint; "solid" uses darker bg; "ring" adds ring-inset */
  colorStyle?: "subtle" | "solid" | "ring";
  /** Show a dot indicator before each label */
  dot?: boolean;
  size?: "small" | "medium" | "large";
  truncate?: boolean;
  onChipClick?: (item: string, index: number) => void;
  maxVisible?: number;
  showCloseIcon?: boolean;
  /** Optional visual preset for exact UI matching */
  preset?: "default" | "sponsorPill" | "conditionPill";
  className?: string;
}

const sizeStyles: Record<string, string> = {
  small:  "px-2 py-0.5 text-xs",
  medium: "px-2.5 py-1 text-xs",
  large:  "px-3 py-1.5 text-sm",
};

const truncateMaxW: Record<string, string> = {
  small:  "max-w-[120px]",
  medium: "max-w-[150px]",
  large:  "max-w-[180px]",
};

const ChipItems = ({
  items = [],
  chipColor = "default",
  color,
  colorStyle = "subtle",
  dot = false,
  size = "medium",
  truncate = false,
  onChipClick,
  maxVisible = 8,
  showCloseIcon = false,
  preset = "default",
  className = "",
}: ChipItemsProps) => {
  const [expanded, setExpanded] = useState(false);

  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMoreItems = items.length > maxVisible;

  const resolvedColor: ChipColor = color ?? legacyColorMap[chipColor] ?? "neutral";
  const tokens = colorTokens[resolvedColor];

  const colorClass =
    colorStyle === "solid" ? tokens.solid
    : colorStyle === "ring"  ? `${tokens.ring} ring-1 ring-inset`
    : tokens.subtle;

  // Exact style requested for sponsor pills (e.g., "Pfizer")
  const presetClass =
    preset === "sponsorPill"
      ? "border-0 bg-[hsl(210_90%_95%)] text-[hsl(215_70%_40%)] hover:bg-[hsl(210_90%_95%)] font-medium text-[10px] px-2 py-0.5 rounded-full"
      : preset === "conditionPill"
        ? "border-0 bg-[hsl(28_100%_94%)] text-[hsl(22_75%_42%)] hover:bg-[hsl(28_100%_94%)] font-medium text-[10px] px-2 py-0.5 rounded-full"
        : "";

  const isClickable = !!onChipClick;

  const handleChipClick = (item: string, index: number) => {
    onChipClick?.(item, index);
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {visibleItems.map((item, index) => (
        <div
          key={index}
          title={item}
          onClick={() => handleChipClick(item, index)}
          className={[
            "inline-flex items-center gap-1.5 rounded-full font-medium",
            preset === "default" ? sizeStyles[size] : "",
            preset === "default" ? colorClass : "",
            presetClass,
            truncate
              ? `whitespace-nowrap overflow-hidden text-ellipsis ${truncateMaxW[size]}`
              : "break-words",
            isClickable || showCloseIcon
              ? "cursor-pointer transition-colors duration-150 select-none hover:opacity-80"
              : "",
            className,
          ].filter(Boolean).join(" ")}
        >
          {dot && (
            <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${tokens.dot}`} />
          )}
          <span className={truncate ? "truncate" : ""}>{item}</span>
          {showCloseIcon && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleChipClick(item, index);
              }}
              className="ml-0.5 hover:bg-black/10 rounded-full p-0.5 transition-colors"
              aria-label={`Remove ${item}`}
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      ))}

      {hasMoreItems && (
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className={`inline-flex items-center gap-1.5 rounded-full font-medium hover:opacity-80 transition-opacity ${preset === "default" ? `${sizeStyles[size]} ${colorClass}` : presetClass}`}
        >
          {expanded ? "Show Less" : `+${items.length - maxVisible} more`}
        </button>
      )}
    </div>
  );
};

export default ChipItems;
