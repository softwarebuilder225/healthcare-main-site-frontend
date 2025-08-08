import React from "react";
import { twMerge } from "tailwind-merge";

type ButtonSize = "large" | "default" | "medium" | "small";
type ButtonVariant = "primary" | "secondary" | "tertiary" | "quaternary";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  title: string;
  size?: ButtonSize;
  noleftborder?: boolean;
  norightborder?: boolean;
  className?: string;
  endIcon?: React.ReactNode;
  startIcon?: React.ReactNode;
  noGap?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  title,
  size = "default",
  noleftborder = false,
  norightborder = false,
  className = "",
  endIcon,
  startIcon,
  noGap = false,
  ...props
}) => {
  // Base styles for all buttons
  const baseStyles = "border border-solid rounded-[26px] cursor-pointer";

  // Size styles
  const sizeClasses = {
    large: "px-[22px] py-[8px] text-[0.925rem]",
    default: "px-[20px] py-[7px] text-[0.875rem]",
    medium: "px-[18px] py-[6px] text-[0.825rem]",
    small: "px-[10px] py-[3px] text-[0.825rem]",
  };

  // Border radius based on noleftborder and norightborder
  const borderRadiusClasses = [
    noleftborder ? "rounded-l-none" : "",
    norightborder ? "rounded-r-none" : "",
  ].join(" ");

  // Variant styles (colors)
  const variantClasses = {
    primary: "border-[#007BFF] text-[#007BFF] bg-white hover:bg-[#007BFF14]",
    secondary:
      "text-white bg-[#007BFF] hover:bg-[#1677ff] shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)]",
    tertiary: "border-[#DDDDDD] text-[#757575] bg-white hover:bg-[#75757514]",
    quaternary:
      "h-8 text-secondary-900 bg-white hover:bg-secondary-50 active:bg-secondary-100 border-[1px] border-gray-300 rounded-full shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] transition-all duration-500 ease-in-out px-3.5 text-xs",
  };

  // Add disabled styles
  const disabledClasses = props.disabled ? "opacity-70 cursor-not-allowed" : "";

  // Combine all classes
  const buttonClasses = twMerge(
    baseStyles,
    sizeClasses[size],
    variantClasses[variant as ButtonVariant],
    borderRadiusClasses,
    disabledClasses,
    className
  );

  return (
    <button className={buttonClasses} {...props}>
      <div
        className={`flex items-center justify-center${noGap ? "" : " gap-2"}`}
      >
        {startIcon && (
          <span className="flex items-center justify-center">{startIcon}</span>
        )}
        <span className="relative">{title}</span>
        {endIcon && (
          <span className="flex items-center justify-center">{endIcon}</span>
        )}
      </div>
    </button>
  );
};

export default Button;
