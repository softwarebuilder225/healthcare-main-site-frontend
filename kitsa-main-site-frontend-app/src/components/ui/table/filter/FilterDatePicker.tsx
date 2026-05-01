import React from "react";
import { twMerge } from "tailwind-merge";
import DateTimePicker from "@/components/ui/DateTimePicker";

interface FilterDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  minDate?: string;
  maxDate?: string;
  dateOnly?: boolean;
  className?: string;
  /** Unique key to force remount when value resets */
  cacheKey?: string;
}

const FilterDatePicker: React.FC<FilterDatePickerProps> = ({
  value,
  onChange,
  minDate,
  maxDate,
  dateOnly = true,
  className,
  cacheKey,
}) => {
  return (
    <div className={twMerge("w-full", className)}>
      <DateTimePicker
        key={cacheKey ?? `date-${value || "empty"}`}
        value={value}
        minDate={minDate}
        maxDate={maxDate}
        dateOnly={dateOnly}
        onChange={onChange}
      />
    </div>
  );
};

interface FilterDateTimeRangeProps {
  value: { start_date_time?: string; end_date_time?: string } | null;
  onChange: (value: { start_date_time: string; end_date_time: string }) => void;
  minDate?: string;
  maxDate?: string;
  className?: string;
}

export const FilterDateTimeRange: React.FC<FilterDateTimeRangeProps> = ({
  value,
  onChange,
  minDate,
  maxDate,
  className,
}) => {
  const startVal = value?.start_date_time || "";
  const endVal = value?.end_date_time || "";

  return (
    <div className={twMerge("flex flex-col gap-2", className)}>
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
          Start
        </label>
        <DateTimePicker
          key={`start-${startVal || "empty"}`}
          value={startVal}
          minDate={minDate}
          maxDate={maxDate}
          onChange={(newVal) =>
            onChange({ start_date_time: newVal, end_date_time: endVal })
          }
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
          End
        </label>
        <DateTimePicker
          key={`end-${endVal || "empty"}`}
          value={endVal}
          minDate={startVal || minDate || ""}
          maxDate={maxDate}
          onChange={(newVal) =>
            onChange({ start_date_time: startVal, end_date_time: newVal })
          }
        />
      </div>
    </div>
  );
};

export default FilterDatePicker;
