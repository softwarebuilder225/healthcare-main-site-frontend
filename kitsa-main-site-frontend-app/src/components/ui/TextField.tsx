import React, { forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type TextFieldVariant = "primary" | "secondary" | "outlined";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: TextFieldVariant;
  className?: string;
  label?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      variant = "primary",
      className = "",
      label,
      error = false,
      helperText,
      fullWidth = false,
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
      "block w-full px-3 py-2 shadow-sm placeholder-gray-400 placeholder:text-sm focus:outline-none";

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
          <label className="block text-sm text-link-50 mb-1">{label}</label>
        )}
        <input ref={ref} className={inputClasses} {...otherProps} />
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
