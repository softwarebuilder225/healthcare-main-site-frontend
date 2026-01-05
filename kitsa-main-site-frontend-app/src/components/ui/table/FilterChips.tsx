import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { format } from "date-fns";

import { FilterField } from "@/types";

// Helper function to format datetime range
const formatDateTimeRange = (startDateTime: string, endDateTime: string) => {
  try {
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);

    const startFormatted = format(start, "dd MMM yyyy hh:mm a");
    const endFormatted = format(end, "dd MMM yyyy hh:mm a");

    return `${startFormatted} - ${endFormatted}`;
  } catch (error) {
    return `${startDateTime} - ${endDateTime}`;
  }
};

type FilterChipsProps = {
  filters: FilterField[];
  onApply: () => void;
  onReset: () => void;
  onRemoveFilter: (key: string) => void;
  showMapBounds?: boolean;
  clearAdvancedFilterQuery?: () => void;
  advancedFilterQuery?: string;
  // When true, always show the label and action buttons
  // even if there are no active filters. Defaults to false.
  sticky?: boolean;
};

export default function FilterChips({
  filters,
  onApply,
  onReset,
  onRemoveFilter,
  showMapBounds = false,
  clearAdvancedFilterQuery,
  advancedFilterQuery,
  sticky = false,
}: FilterChipsProps) {
  const [mapBoundsExist, setMapBoundsExist] = useState(false);

  useEffect(() => {
    const checkMapBounds = () => {
      const exists =
        typeof window !== "undefined" &&
        localStorage.getItem("map-bounds") !== null;
      setMapBoundsExist(exists);
    };

    // Check initially
    checkMapBounds();

    // Add event listener for storage changes
    window.addEventListener("storage", checkMapBounds);
    return () => window.removeEventListener("storage", checkMapBounds);
  }, []);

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
      !(f.showNot && f.value === "" && f.type === "text") &&
      !(
        f.type === "datetimerange" &&
        !f.value.start_date_time &&
        !f.value.end_date_time
      ) &&
      !(
        f.type === "searchableautocomplete" &&
        Array.isArray(f.value) &&
        f.value.length === 0
      ) &&
      !(f.type === "date" && (!f.value || f.value === ""))
  );

  const showLabel =
    sticky ||
    activeFilters.length > 0 ||
    (showMapBounds && mapBoundsExist) ||
    Boolean(advancedFilterQuery);

  const handleRemoveMapBounds = () => {
    localStorage.removeItem("map-bounds");
    setMapBoundsExist(false);
  };

  const showButtons =
    sticky ||
    activeFilters.length > 0 ||
    (showMapBounds && mapBoundsExist) ||
    Boolean(advancedFilterQuery);

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between">
        {/* Left: label + chips */}
        <div className="flex flex-wrap items-center gap-2">
          {showLabel && (
            <span className="text-[#212121]">Filters added:</span>
          )}

          {/* Default message when sticky and no filters */}
          {sticky &&
            activeFilters.length === 0 &&
            !(showMapBounds && mapBoundsExist) &&
            !advancedFilterQuery && (
              <span className="text-[#6b7280] text-[0.8125rem] italic">
                No filters applied
              </span>
            )}
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="flex w-fit ml-1 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px] hover:bg-[#F6F6F6] transition-colors items-center justify-center"
            >
              {f.chipLabel}
              {f.showNot && f.not && f.value && typeof f.value === "string"
                ? " (NOT)"
                : ""}
              {f.showNot &&
                f.not &&
                f.value &&
                Array.isArray(f.value) &&
                f.value.length > 0
                ? " (NOT)"
                : ""}
              {/*********************************************** for string type ************************************************/}
              {/* {f.value && typeof f.value === "string" && f.type === "text"
              ? `: ${f.value}`
              : ""} */}
              {/*********************************************** for select type ************************************************/}
              {f.value && f.type === "select"
                ? `: ${f.options?.find((o) => o.value === f.value)?.label}`
                : ""}

              {/*********************************************** for autocomplete type ************************************************/}
              {f.value &&
                f.type === "autocomplete" &&
                Array.isArray(f.value) &&
                f.value.length > 0
                ? `: ${f.value.map((v) => v.label).join(", ")}`
                : ""}

              {/*********************************************** for creatableautocomplete type ************************************************/}
              {f.value &&
                f.type === "creatableautocomplete" &&
                Array.isArray(f.value) &&
                f.value.length > 0
                ? `: ${f.value.map((v) => v.label).join(", ")}`
                : ""}

              {/*********************************************** for searchableautocomplete type ************************************************/}
              {f.value &&
                f.type === "searchableautocomplete" &&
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

              {/*********************************************** for string type ************************************************/}
              {f.type === "text" && f.value && typeof f.value === "string"
                ? `: ${f.value}`
                : ""}

              {/*********************************************** for boolean type ************************************************/}
              {f.type === "boolean" && f.value === true ? `: Yes` : ""}
              {f.type === "boolean" && f.value === false ? `: No` : ""}

              {/*********************************************** for datetimerange type ************************************************/}
              {f.type === "datetimerange" &&
                f.value &&
                (f.value.start_date_time || f.value.end_date_time)
                ? `: (${(() => {
                  const start = f.value.start_date_time;
                  const end = f.value.end_date_time;

                  if (start && end) {
                    return formatDateTimeRange(start, end);
                  } else if (start) {
                    try {
                      const startFormatted = format(
                        new Date(start),
                        "dd MMM yyyy hh:mm a"
                      );
                      return `${startFormatted} - `;
                    } catch (error) {
                      return `${start} - `;
                    }
                  } else if (end) {
                    try {
                      const endFormatted = format(
                        new Date(end),
                        "dd MMM yyyy hh:mm a"
                      );
                      return ` - ${endFormatted}`;
                    } catch (error) {
                      return ` - ${end}`;
                    }
                  }
                  return "";
                })()})`
                : ""}

              {/*********************************************** for date type ************************************************/}
              {f.type === "date" && f.value && typeof f.value === "string"
                ? `: ${(() => {
                  try {
                    return format(new Date(f.value), "dd MMM yyyy");
                  } catch (error) {
                    return f.value;
                  }
                })()}`
                : ""}

              <button
                className="ml-2 text-gray-400 hover:text-red-500 focus:outline-none"
                onClick={() => onRemoveFilter(f.key)}
                type="button"
                aria-label="Remove filter"
              >
                <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
              </button>
            </span>
          ))}

          {/* Show map bounds chip if exists */}
          {showMapBounds && mapBoundsExist && (
            <span className="flex w-fit bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px] hover:bg-[#F6F6F6] transition-colors items-center justify-center">
              Map Bounds
            </span>
          )}
          {advancedFilterQuery && (
            <span className="flex w-fit bg-[#ffa500] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[8px] hover:bg-[#ffa500] transition-colors items-center justify-center">
              Advanced Filter: {advancedFilterQuery}
              <button
                className="ml-2 text-gray-400 hover:text-red-500 focus:outline-none"
                onClick={() => clearAdvancedFilterQuery?.()}
                type="button"
                aria-label="Remove filter"
              >
                <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
              </button>
            </span>
          )}
        </div>

        {/* Right: action buttons */}
        {showButtons && (
          <div className="flex items-center gap-2">
            {sticky ? (
              <>
                <button
                  className={
                    sticky
                      ? "text-[#6b7280] font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#212121] transition-colors"
                      : "text-link-50 font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
                  }
                  onClick={() => {
                    onReset();
                  }}
                  type="button"
                >
                  Clear
                </button>
                <button
                  className={
                    sticky
                      ? "bg-[#E96C2E] text-white font-medium text-[0.8125rem] px-4 py-2 rounded-full hover:bg-[#d85f26] transition-colors"
                      : "text-[#1677FF] font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
                  }
                  onClick={onApply}
                  type="button"
                >
                  Apply
                </button>
              </>
            ) : (
              <>
                <button
                  className={
                    sticky
                      ? "bg-[#E96C2E] text-white font-medium text-[0.8125rem] px-4 py-2 rounded-full hover:bg-[#d85f26] transition-colors"
                      : "text-[#1677FF] font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
                  }
                  onClick={onApply}
                  type="button"
                >
                  Apply
                </button>
                <button
                  className={
                    sticky
                      ? "text-[#6b7280] font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#212121] transition-colors"
                      : "text-link-50 font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
                  }
                  onClick={() => {
                    onReset();
                  }}
                  type="button"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
