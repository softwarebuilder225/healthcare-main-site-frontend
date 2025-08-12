import React, { forwardRef, useState, useEffect } from "react";
import { twMerge } from "tailwind-merge";

type TextFieldVariant = "primary" | "secondary" | "outlined";

interface BaseTextFieldProps {
  variant?: TextFieldVariant;
  className?: string;
  label?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  multiple?: boolean;
  rows?: number;
  maxLength?: number;
  showCounter?: boolean;
}

interface InputTextFieldProps
  extends BaseTextFieldProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  multiple?: false;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

interface TextareaTextFieldProps
  extends BaseTextFieldProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  multiple: true;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

type TextFieldProps = InputTextFieldProps | TextareaTextFieldProps;

const TextField = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  TextFieldProps
>(
  (
    {
      variant = "primary",
      className = "",
      label,
      error = false,
      helperText,
      fullWidth = false,
      multiple = false,
      required = false,
      rows = 1,
      maxLength,
      showCounter = false,
      value,
      defaultValue,
      onChange,
      ...otherProps
    },
    ref
  ) => {
    // Create internal ref to access the actual input/textarea element
    const internalRef = React.useRef<
      HTMLInputElement | HTMLTextAreaElement | null
    >(null);

    // Combine external ref with internal ref
    const combinedRef = React.useCallback(
      (node: HTMLInputElement | HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );

    // Track current text length
    const [currentLength, setCurrentLength] = useState(() => {
      const initialValue = value || defaultValue || "";
      return String(initialValue).length;
    });

    // Update length when controlled value changes OR when the actual input value changes
    useEffect(() => {
      if (value !== undefined) {
        setCurrentLength(String(value).length);
      } else if (internalRef.current) {
        // For uncontrolled components or react-hook-form, get the actual input value
        setCurrentLength(internalRef.current.value.length);
      }
    }, [value]);

    // Check for value changes on mount and updates (for react-hook-form compatibility)
    useEffect(() => {
      const checkInputValue = () => {
        if (internalRef.current && value === undefined) {
          const actualLength = internalRef.current.value.length;
          setCurrentLength(actualLength);
        }
      };

      // Check immediately
      checkInputValue();

      // Also check after a short delay to catch react-hook-form updates
      const timeoutId = setTimeout(checkInputValue, 0);

      return () => clearTimeout(timeoutId);
    });

    // Handle input changes
    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      const newLength = e.target.value.length;
      setCurrentLength(newLength);

      if (onChange) {
        if (multiple) {
          (onChange as (e: React.ChangeEvent<HTMLTextAreaElement>) => void)(
            e as React.ChangeEvent<HTMLTextAreaElement>
          );
        } else {
          (onChange as (e: React.ChangeEvent<HTMLInputElement>) => void)(
            e as React.ChangeEvent<HTMLInputElement>
          );
        }
      }
    };

    // Apply default character limits: 255 for single-line, 512 for multi-line
    const effectiveMaxLength = maxLength || (multiple ? 512 : 255);

    // Define variant-based styles
    const variantStyles = {
      primary:
        "rounded-[10px] border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
      secondary:
        "rounded-[10px] bg-[#F4F4F5] border border-[#DDDDDD] hover:border-[#DDDDDD] focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
      outlined:
        "rounded-[10px] border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
    };

    // Base input styles - adjusted padding for counter
    const baseStyles =
      effectiveMaxLength && showCounter
        ? "block w-full px-3 py-2 pr-16 text-sm shadow-sm placeholder-gray-400 placeholder:text-sm focus:outline-none"
        : "block w-full px-3 py-2 text-sm shadow-sm placeholder-gray-400 placeholder:text-sm focus:outline-none";

    // Error styles
    const errorStyles = error
      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
      : "";

    // Full width style
    const widthStyle = fullWidth ? "w-full" : "";

    // Combine all classes
    const inputClasses = twMerge(
      baseStyles,
      variantStyles[variant],
      errorStyles,
      widthStyle,
      className
    );

    // Counter text color based on length
    const getCounterColor = () => {
      if (!effectiveMaxLength) return "text-gray-500";
      const percentage = (currentLength / effectiveMaxLength) * 100;
      if (percentage >= 100) return "text-red-600";
      if (percentage >= 80) return "text-orange-500";
      return "text-gray-500";
    };

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <div className="flex items-center mb-1 h-6">
            <label className="block text-sm text-link-100">{label}</label>
            {required && (
              <span className="text-red-600 ml-1" aria-label="required">
                *
              </span>
            )}
          </div>
        )}
        <div className="relative">
          {multiple ? (
            <textarea
              ref={combinedRef as React.Ref<HTMLTextAreaElement>}
              className={inputClasses}
              rows={rows}
              maxLength={effectiveMaxLength}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              {...(otherProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={combinedRef as React.Ref<HTMLInputElement>}
              className={inputClasses}
              maxLength={effectiveMaxLength}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              {...(otherProps as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}
          {effectiveMaxLength && showCounter && (
            <div
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 text-xs ${getCounterColor()} pointer-events-none`}
            >
              {currentLength}/{effectiveMaxLength}
            </div>
          )}
        </div>
        {helperText && (
          <p
            className={`mt-1 text-sm ${
              error ? "text-red-600" : "text-gray-500"
            }`}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

TextField.displayName = "TextField";

export default TextField;
