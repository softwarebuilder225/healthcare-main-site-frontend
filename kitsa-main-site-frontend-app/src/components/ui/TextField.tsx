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
  icon?: React.ReactNode;
  onIconClick?: () => void;
  showArrow?: boolean;
  scrollable?: boolean;
  backgroundColor?: string;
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
      icon,
      onIconClick,
      showArrow = true,
      scrollable = false,
      backgroundColor = "white",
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

    // Add the normalization helper at the top
    const normalizeNewlines = (text: string): string => {
      return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    };

    // Track current text length
    const [currentLength, setCurrentLength] = useState(() => {
      const initialValue = value || defaultValue || "";
      return normalizeNewlines(String(initialValue)).length;
    });

    // Update length when controlled value changes OR when the actual input value changes
    useEffect(() => {
      if (value !== undefined) {
        setCurrentLength(normalizeNewlines(String(value)).length);
      } else if (internalRef.current) {
        setCurrentLength(normalizeNewlines(internalRef.current.value).length);
      }
    }, [value]);

    // Check for value changes on mount and updates (for react-hook-form compatibility)
    useEffect(() => {
      const checkInputValue = () => {
        if (internalRef.current && value === undefined) {
          const actualLength = normalizeNewlines(
            internalRef.current.value
          ).length;
          setCurrentLength(actualLength);
        }
      };

      // Check immediately
      checkInputValue();

      // Also check after a short delay to catch react-hook-form updates
      const timeoutId = setTimeout(checkInputValue, 0);

      return () => clearTimeout(timeoutId);
    });

    // Auto-resize textarea on mount and when value changes
    useEffect(() => {
      if (multiple && !scrollable && internalRef.current) {
        const textarea = internalRef.current as HTMLTextAreaElement;
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }, [multiple, scrollable, value]);

    // Handle input changes
    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      const newLength = normalizeNewlines(e.target.value).length;
      setCurrentLength(newLength);

      // Auto-resize textarea: simple approach - just set height to scrollHeight
      if (multiple && !scrollable && e.target instanceof HTMLTextAreaElement) {
        e.target.style.height = "auto";
        e.target.style.height = `${e.target.scrollHeight}px`;
      }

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
    const effectiveMaxLength = maxLength || (multiple ? 10000 : 255);

    // Define variant-based styles
    const variantStyles = {
      primary:
        "rounded-lg border-2 border-border bg-card text-foreground hover:border-foreground/30 focus:border-primary focus:ring-4 focus:ring-ring/15 transition-colors",
      secondary:
        "rounded-lg bg-[#f3f4f6] border-2 border-border text-foreground hover:border-foreground/30 focus:border-primary focus:ring-4 focus:ring-ring/15 transition-colors",
      outlined:
        "rounded-lg border-2 border-border bg-card text-foreground hover:border-foreground/30 focus:border-primary focus:ring-4 focus:ring-ring/15 transition-colors",
    };

    // Base input styles - adjusted padding for counter and icon
    const baseStyles = (() => {
      let padding = "px-3.5 py-2";

      if (effectiveMaxLength && showCounter) {
        padding += " pr-16";
      }

      if (icon && onIconClick) {
        padding += " pr-12";
      }

      return `block w-full ${padding} text-[15px] font-normal text-foreground placeholder:font-normal placeholder:text-muted-foreground/70 focus:outline-none`;
    })();

    // Error styles
    const errorStyles = error
      ? "border-destructive focus:border-destructive focus:ring-destructive/15"
      : "";

    // Full width style
    const widthStyle = fullWidth ? "w-full" : "";

    // Arrow styles for number inputs
    const arrowStyles = (() => {
      if (!showArrow && !multiple) {
        // Only apply to single-line inputs (not textareas)
        const inputProps =
          otherProps as React.InputHTMLAttributes<HTMLInputElement>;
        if (inputProps.type === "number") {
          return "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";
        }
      }
      return "";
    })();

    // Add overflow-hidden for textarea to prevent scrollbars when auto-resizing
    const overflowStyle = multiple
      ? scrollable
        ? "overflow-y-auto resize-none"
        : "overflow-hidden resize-none"
      : "";

    // Combine all classes
    const inputClasses = twMerge(
      baseStyles,
      variantStyles[variant],
      errorStyles,
      widthStyle,
      arrowStyles,
      overflowStyle,
      className
    );

    // Counter text color based on length
    const getCounterColor = () => {
      if (!effectiveMaxLength) return "text-muted-foreground";
      const percentage = (currentLength / effectiveMaxLength) * 100;
      if (percentage >= 100) return "text-red-600";
      if (percentage >= 80) return "text-orange-500";
      return "text-muted-foreground";
    };

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <div className="flex items-center mb-1 h-6">
            <label className="block text-sm font-semibold text-foreground">{label}</label>
            {required && (
              <span className="text-red-500 ml-1" aria-label="required">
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
              style={{ backgroundColor }}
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
              style={{ backgroundColor }}
              maxLength={effectiveMaxLength}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              {...(otherProps as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {/* Icon Button */}
          {icon && onIconClick && (
            <button
              type="button"
              onClick={onIconClick}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none focus:text-foreground transition-colors"
              aria-label="Toggle icon action"
              tabIndex={-1}
            >
              {icon}
            </button>
          )}

          {/* Character Counter */}
          {effectiveMaxLength && showCounter && (
            <div
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 text-xs ${getCounterColor()} pointer-events-none`}
              style={{ right: icon && onIconClick ? "3rem" : "0.75rem" }}
            >
              {currentLength}/{effectiveMaxLength}
            </div>
          )}
        </div>
        {helperText && (
          <p
            className={`mt-1 text-sm ${
              error ? "text-destructive" : "text-muted-foreground"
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
