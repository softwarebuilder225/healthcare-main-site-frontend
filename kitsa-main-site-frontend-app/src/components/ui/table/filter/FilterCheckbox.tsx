import React from "react";
import { twMerge } from "tailwind-merge";

interface FilterCheckboxOption {
  label: string;
  value: any;
}

interface FilterCheckboxProps {
  options: FilterCheckboxOption[];
  value: any[];
  onChange: (value: any[]) => void;
  horizontal?: boolean;
  className?: string;
}

const FilterCheckbox: React.FC<FilterCheckboxProps> = ({
  options,
  value,
  onChange,
  horizontal = false,
  className,
}) => {
  const isChecked = (optVal: any) =>
    Array.isArray(value) && value.includes(optVal);

  const toggle = (optVal: any) => {
    const current = Array.isArray(value) ? value : [];
    if (current.includes(optVal)) {
      onChange(current.filter((v) => v !== optVal));
    } else {
      onChange([...current, optVal]);
    }
  };

  return (
    <div
      className={twMerge(
        "flex gap-2",
        horizontal ? "flex-wrap flex-row" : "flex-col",
        className
      )}
    >
      {options.map((opt) => (
        <label
          key={opt.value}
          className="flex items-center gap-2 cursor-pointer group select-none"
          onClick={() => toggle(opt.value)}
        >
          <span
            className={twMerge(
              "flex-shrink-0 h-4 w-4 rounded-[4px] border transition-all duration-150",
              "flex items-center justify-center",
              isChecked(opt.value)
                ? "bg-primary border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.12)]"
                : "bg-background border-border/80 group-hover:border-foreground/40"
            )}
          >
            {isChecked(opt.value) && (
              <svg
                viewBox="0 0 10 8"
                fill="none"
                className="h-2.5 w-2.5"
                stroke="white"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 4l2.5 2.5L9 1" />
              </svg>
            )}
          </span>
          <span className="text-[13px] text-foreground leading-none">
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  );
};

export default FilterCheckbox;
