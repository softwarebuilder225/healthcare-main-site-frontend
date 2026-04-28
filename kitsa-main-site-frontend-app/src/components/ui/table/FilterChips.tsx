import React from "react";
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
  staticChips?: string[];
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
  staticChips = [],
  clearAdvancedFilterQuery,
  advancedFilterQuery,
  sticky = false,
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

  // Only render when there is something to show
  const hasContent =
    activeFilters.length > 0 || staticChips.length > 0 || !!advancedFilterQuery;

  if (!hasContent && !sticky) {
    return null;
  }

  return (
    <div className="mb-3">
      <div className="flex min-w-0 flex-1 items-start gap-2 pt-1.5">
        {/* Label */}
        <span className="shrink-0 pt-1 text-xs font-medium text-muted-foreground">
          Filters Applied:
        </span>

        {/* Chips + action buttons */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="group inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary ring-1 ring-primary/20 hover:bg-primary/15"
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
                className="ml-1 opacity-60 group-hover:opacity-100 transition-opacity focus:outline-none"
                onClick={() => onRemoveFilter(f.key)}
                type="button"
                aria-label="Remove filter"
              >
                <CloseOutlined style={{ fontSize: "9px" }} />
              </button>
            </span>
          ))}

          {staticChips.map((chip) => (
            <span
              key={chip}
              className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary ring-1 ring-primary/20"
            >
              {chip}
            </span>
          ))}

          {advancedFilterQuery && (
            <span className="group inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100/80">
              Advanced Filter: {advancedFilterQuery}
              <button
                className="ml-1 opacity-60 group-hover:opacity-100 transition-opacity focus:outline-none"
                onClick={() => clearAdvancedFilterQuery?.()}
                type="button"
                aria-label="Remove filter"
              >
                <CloseOutlined style={{ fontSize: "9px" }} />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={onApply}
            className="ml-1 text-xs font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => onReset()}
            className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
