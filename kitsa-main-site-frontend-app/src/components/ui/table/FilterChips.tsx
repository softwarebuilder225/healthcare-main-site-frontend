import React from "react";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { FilterField } from "@/types";

type ButtonProps = {
  icon?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  variant?: "primary" | "secondary" | "tertiary";
};

type FilterChipsProps = {
  filters: FilterField[];
  buttons?: ButtonProps[];
  onApply: () => void;
  onReset: () => void;
  onRemoveFilter: (key: string) => void;
};

export default function FilterChips({
  filters,
  buttons,
  onApply,
  onReset,
  onRemoveFilter,
}: FilterChipsProps) {
  // Only show filters with a value (or NOT checked)
  const activeFilters = filters.filter(
    (f) =>
      f.value !== "" &&
      f.value !== undefined &&
      f.value !== null &&
      !(Array.isArray(f.value) && f.value.length === 0) &&
      !(f.type === "number" && f.value === 0) &&
      !(
        Array.isArray(f.value) &&
        f.type === "range" &&
        f.value[0] === null &&
        f.value[1] === null
      ) &&
      !(f.showNot && f.value === "" && f.type === "text")
  );

  return (
    <div className="flex justify-between items-center mb-2 w-full">
      {/* Left: Filters and actions */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-gray-700">Filters added:</span>
        {activeFilters.map((f) => (
          <span
            key={f.key}
            className="flex w-fit h-[36px] ml-1 bg-[#F6F6F6] text-[#262626] text-[0.75rem] rounded-[24px] px-[15px] py-0 hover:bg-[#DDDDDD] transition-colors items-center justify-center"
          >
            {f.chipLabel}
            {f.showNot && f.not && f.value && typeof f.value === "string"
              ? " (NOT)"
              : ""}
            {/*********************************************** for string type ************************************************/}
            {f.value && typeof f.value === "string" ? `: ${f.value}` : ""}
            {/*********************************************** for select type ************************************************/}
            {f.value && f.type === "select" ? `: ${f.value}` : ""}
            {/*********************************************** for autocomplete type ************************************************/}
            {f.value &&
            f.type === "autocomplete" &&
            Array.isArray(f.value) &&
            f.value.length > 0
              ? `: ${f.value.map((v) => v.label).join(", ")}`
              : ""}
            {/*********************************************** for range type ************************************************/}
            {f.value &&
            f.type === "range" &&
            Array.isArray(f.value) &&
            f.value.length > 0 &&
            f.value[0] !== null &&
            f.value[1] !== null
              ? `: (${f.value[0]} - ${f.value[1]})`
              : ""}
            {/*********************************************** for checkbox type ************************************************/}
            {f.value &&
            f.type === "checkbox" &&
            Array.isArray(f.value) &&
            f.value.length > 0
              ? `: ${f.options
                  ?.filter((o) => f.value.includes(o.value))
                  .map((o) => o.label)
                  .join(", ")}`
              : ""}
            {/*********************************************** for number type ************************************************/}
            {f.type === "number" && f.value > 0 ? `: ${f.value}` : ""}

            <button
              className="ml-2 text-gray-400 hover:text-red-500 focus:outline-none"
              onClick={() => onRemoveFilter(f.key)}
              type="button"
              aria-label="Remove filter"
            >
              <CloseOutlined style={{ fontSize: "10px" }} />
            </button>
          </span>
        ))}
        <button
          className="text-primary font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
          onClick={onApply}
          type="button"
        >
          Apply Filters
        </button>
        <button
          className="text-primary font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
          onClick={onReset}
          type="button"
        >
          Reset Filters
        </button>
      </div>
      {/* Right: Buttons */}
      <div className="flex items-center gap-2">
        {buttons &&
          buttons.map((button) => (
            <Button
              key={button.title}
              variant={button.variant}
              title={button.title || ""}
              onClick={button.onClick}
              startIcon={button.icon}
            />
          ))}
      </div>
    </div>
  );
}
