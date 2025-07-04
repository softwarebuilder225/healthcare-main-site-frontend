import React, { forwardRef } from "react";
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
}

interface InputTextFieldProps
  extends BaseTextFieldProps,
  React.InputHTMLAttributes<HTMLInputElement> {
  multiple?: false;
}

interface TextareaTextFieldProps
  extends BaseTextFieldProps,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  multiple: true;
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
      ...otherProps
    },
    ref
  ) => {
    // Define variant-based styles
    const variantStyles = {
      primary:
        "rounded-[10px] border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
      secondary:
        "rounded-[10px] bg-[#F4F4F5] border border-[#DDDDDD] hover:border-[#DDDDDD] focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
      outlined:
        "rounded-[10px] border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500",
    };

    // Base input styles
    const baseStyles =
      "block w-full px-3 py-2 text-sm shadow-sm placeholder-gray-400 placeholder:text-sm focus:outline-none";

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

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <div className="flex mb-1">
            <label className="block text-sm text-link-100">{label}</label>
            {required && (
              <span className="text-red-600 ml-1" aria-label="required">
                *
              </span>
            )}
          </div>
        )}
        {multiple ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={inputClasses}
            rows={rows}
            {...(otherProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            ref={ref as React.Ref<HTMLInputElement>}
            className={inputClasses}
            {...(otherProps as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
        {helperText && (
          <p
            className={`mt-1 text-sm ${error ? "text-red-600" : "text-gray-500"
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
