// CustomTextarea.tsx
import React, { useState, ChangeEvent, FocusEvent } from "react";

interface CustomTextareaProps {
  label: string;
  id: string;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
  className?: string;
}

const CustomTextarea: React.FC<CustomTextareaProps> = ({
  label,
  id,
  placeholder,
  value: propValue,
  onChange,
  onBlur,
  error = false,
  helperText = "",
  required = false,
  disabled = false,
  rows = 4,
  className = "",
}) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [internalValue, setInternalValue] = useState<string>(propValue || "");

  // Use either controlled or uncontrolled approach
  const value = propValue !== undefined ? propValue : internalValue;

  // Determine styling based on state
  const getBorderColor = (): string => {
    if (disabled) return "border-secondary-200 bg-secondary-100";
    if (error) return "border-error";
    if (isFocused) return "border-secondary-900";
    return "border-secondary-300";
  };

  const getLabelColor = (): string => {
    if (disabled) return "text-secondary-400";
    if (error) return "text-[#be123c]";
    if (isFocused) return "text-secondary-500";
    return "text-secondary-900";
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>): void => {
    const newValue = e.target.value;
    setInternalValue(newValue);

    if (onChange) {
      onChange(newValue);
    }
  };

  const handleFocus = (): void => {
    setIsFocused(true);
  };

  const handleBlur = (e: FocusEvent<HTMLTextAreaElement>): void => {
    setIsFocused(false);

    if (onBlur) {
      onBlur();
    }
  };

  return (
    <div className={`${className}`}>
      <div
        className={`relative border-[1.5px] ${getBorderColor()} rounded-lg transition-colors duration-300 p-3`}
      >
        {/* Label at the top of the textarea */}
        <label
          htmlFor={id}
          className={`block text-caption mb-1 ${getLabelColor()}`}
        >
          {label}
          {required && <span className="text-[#be123c] ml-1">*</span>}
        </label>

        {/* Textarea */}
        <textarea
          id={id}
          className="w-full bg-transparent focus:outline-none resize-none text-secondary-900"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          required={required}
          rows={rows}
          aria-required={required}
          aria-invalid={error}
        />
      </div>

      {/* Error message */}
      {helperText && (
        <div
          className={`text-caption h-4 mt-1 px-3 transition-colors duration-300 ${
            error ? "text-[#be123c]" : "text-secondary-500"
          }`}
        >
          {helperText}
        </div>
      )}
    </div>
  );
};

export default CustomTextarea;
