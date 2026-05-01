import React from "react";
import { Search } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface FilterTextFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Renders a text prefix inside the input (e.g. "#") instead of the search icon */
  prefix?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
}

const FilterTextField: React.FC<FilterTextFieldProps> = ({
  value,
  onChange,
  placeholder,
  prefix,
  onKeyDown,
  className,
}) => {
  return (
    <div className={twMerge("relative group flex items-center", className)}>
      {prefix ? (
        <span className="absolute left-2.5 text-xs font-semibold text-muted-foreground/60 select-none pointer-events-none">
          {prefix}
        </span>
      ) : (
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-200 pointer-events-none" />
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        onKeyDown={onKeyDown}
        className={twMerge(
          "w-full h-10 bg-background border border-border/80 rounded-xl",
          "text-[13px] text-foreground placeholder:text-muted-foreground/60",
          "transition-[border-color,box-shadow] duration-200 ease-out",
          "hover:border-foreground/40",
          "focus:outline-none focus:border-primary/60 focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.12)]",
          prefix ? "pl-7 pr-3" : "pl-8 pr-3"
        )}
      />
    </div>
  );
};

export default FilterTextField;
