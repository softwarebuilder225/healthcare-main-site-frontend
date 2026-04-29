import React from "react";
import { twMerge } from "tailwind-merge";
import { SearchOutlined, CloseOutlined } from "@ant-design/icons";

type DebouncedInputProps = {
  value: string;
  onChange: (value: string) => void;
  debounce?: number;
  placeholder?: string;
  className?: string;
  maxWidth?: string;
};

const DebouncedInput: React.FC<DebouncedInputProps> = ({
  value: initialValue,
  onChange,
  debounce = 500,
  placeholder = "Search ...",
  className = "",
  maxWidth = "200px",
  ...props
}) => {
  const [value, setValue] = React.useState(initialValue);

  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
  }, [value, debounce, onChange]);

  const handleClear = () => {
    setValue("");
    onChange("");
  };

  const baseStyles =
    "w-full h-[40px] px-4 py-2 border border-border rounded-[10px] focus:outline-none focus:border-primary transition-colors duration-200 text-[0.875rem] placeholder:text-[0.875rem] placeholder:text-muted-foreground";
  const inputClasses = twMerge(baseStyles, className);

  return (
    <div className="relative" style={{ maxWidth }}>
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
        <SearchOutlined style={{ color: "black", fontSize: 14 }} />
      </div>
      <input
        type="text"
        className={inputClasses}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{ paddingLeft: "2rem" }}
        {...props}
      />
      {value && (
        <button
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200"
          onClick={handleClear}
        >
          <CloseOutlined style={{ fontSize: 12 }} />
        </button>
      )}
    </div>
  );
};

export default DebouncedInput;
