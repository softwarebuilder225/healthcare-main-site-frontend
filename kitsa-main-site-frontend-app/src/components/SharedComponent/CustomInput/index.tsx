import React, { useState, ChangeEvent, FocusEvent } from "react";

interface CustomInputProps {
  label: string;
  id: string;
  placeholder: string;
  type?: string;
  error?: boolean;
  helperText?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  maxLength?: number; // Added maxLength prop
}

const CustomInput: React.FC<CustomInputProps> = ({
  label,
  id,
  placeholder,
  type = "text",
  error = false,
  helperText = "",
  value: propValue,
  onChange,
  onBlur,
  required = false,
  disabled = false,
  className = "",
  maxLength, // Added maxLength prop
}) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [internalValue, setInternalValue] = useState<string>(propValue || "");

  // Use either controlled or uncontrolled approach
  const value = propValue !== undefined ? propValue : internalValue;

  // Determine styling based on state
  const getBorderColor = (): string => {
    if (disabled) return "border-secondary-200 bg-secondary-50";
    if (error) return "border-error";
    if (isFocused) return "border-secondary-900";
    return "border-secondary-300";
  };

  const getLabelColor = (): string => {
    if (disabled) return "text-secondary-400";
    if (error) return "text-[#be123c]";
    if (isFocused) return "text-secondary-500";
    return "text-secondary-500";
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newValue = e.target.value;
    setInternalValue(newValue);

    if (onChange) {
      onChange(newValue);
    }
  };

  const handleFocus = (): void => {
    setIsFocused(true);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>): void => {
    setIsFocused(false);

    // Call the onBlur prop if provided
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <div className={`${className}`}>
      <div
        className={`relative border-[1.5px] ${getBorderColor()} rounded-lg h-14 transition-colors duration-300`}
      >
        <div className="h-full relative flex flex-col justify-center px-3">
          {/* Label with improved animation and vertical centering */}
          <span
            className={`absolute transition-all duration-300 ease-in-out pointer-events-none left-3 ${
              isFocused || value
                ? "transform -translate-y-5 text-caption"
                : "transform translate-y-0 text-label"
            } ${getLabelColor()}`}
            style={{
              top: isFocused || value ? "18px" : "50%",
              marginTop: isFocused || value ? "4px" : "-0.5em",
            }}
          >
            {!isFocused && !value ? placeholder : label}
            {required && <span className="text-[#be123c] ml-1">*</span>}
          </span>

          {/* Input field */}
          <input
            className="w-full bg-transparent focus:outline-none transition-opacity duration-300 ease-in-out text-secondary-900"
            id={id}
            type={type}
            placeholder=""
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            required={required}
            aria-required={required}
            aria-invalid={error}
            maxLength={maxLength} // Added maxLength attribute
            style={{
              opacity: value || isFocused ? 1 : 0,
              marginTop: isFocused || value ? "8px" : "0",
              height: "24px",
            }}
          />
        </div>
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

export default CustomInput;
