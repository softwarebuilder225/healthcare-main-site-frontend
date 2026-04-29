import React from "react";
import { twMerge } from "tailwind-merge";

// ─── Types ───────────────────────────────────────────────────────────────────

type ButtonVariant =
  // Filled — solid primary background (legacy: "secondary", new: "default")
  | "default" | "secondary"
  // Outlined — primary border only (legacy: "primary", new: "outline-primary")
  | "primary" | "outline-primary"
  // Subtle border — muted (legacy: "tertiary", new: "outline")
  | "tertiary" | "outline"
  // Neutral card style (legacy only)
  | "quaternary"
  // New-only variants
  | "destructive"
  | "ghost"
  | "link"
  | "accent"
  | "success"
  | "gradient"
  | "outline-accent";

type ButtonSize =
  // Standard  (legacy: "default", new: "md")
  | "default"
  // Small      (legacy: "small", new: "sm")
  | "small" | "sm"
  // Medium     (legacy only)
  | "medium"
  // Large      (legacy: "large", new: "lg")
  | "large" | "lg"
  // New-only sizes
  | "xl"
  | "icon";

// ─── Class maps ──────────────────────────────────────────────────────────────

const BASE =
  "inline-flex items-center justify-center border border-solid rounded-[26px] cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

// Shared style strings so aliases always stay in sync
const FILLED_PRIMARY   = "border-transparent text-white bg-primary hover:bg-primary/85 shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] active:scale-[0.98]";
const OUTLINED_PRIMARY = "border-primary text-primary bg-card hover:bg-primary/5";
const SUBTLE_OUTLINE   = "border-border text-muted-foreground bg-card hover:bg-muted/50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // Filled (legacy "secondary" = new "default")
  secondary:         FILLED_PRIMARY,
  default:           FILLED_PRIMARY,
  // Outlined primary (legacy "primary" = new "outline-primary")
  primary:           OUTLINED_PRIMARY,
  "outline-primary": OUTLINED_PRIMARY,
  // Subtle outline (legacy "tertiary" = new "outline")
  tertiary:          SUBTLE_OUTLINE,
  outline:           SUBTLE_OUTLINE,
  // Neutral card (legacy only)
  quaternary:        "border-border text-foreground bg-card hover:bg-muted active:bg-muted shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)]",
  // New-only
  destructive:       "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
  ghost:             "border-transparent hover:bg-secondary hover:text-secondary-foreground",
  link:              "border-transparent text-primary underline-offset-4 hover:underline",
  accent:            "border-transparent bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm hover:shadow-md active:scale-[0.98]",
  success:           "border-transparent bg-success text-success-foreground hover:bg-success/90 shadow-sm hover:shadow-md active:scale-[0.98]",
  gradient:          "border-transparent bg-gradient-to-r from-primary to-accent text-primary-foreground hover:brightness-95 shadow-md hover:shadow-lg active:scale-[0.98]",
  "outline-accent":  "border-2 border-accent text-accent bg-transparent hover:bg-accent hover:text-accent-foreground",
};

// Shared size strings so aliases always stay in sync
const SIZE_SM  = "h-9 px-4 text-sm";
const SIZE_MD  = "px-[20px] py-[7px] text-[0.875rem]";
const SIZE_LG  = "h-11 px-8 text-base";

const SIZE_CLASSES: Record<ButtonSize, string> = {
  // Standard
  default: SIZE_MD,
  // Small (legacy "small" = new "sm")
  small:   SIZE_SM,
  sm:      SIZE_SM,
  // Medium (legacy only — between small and default)
  medium:  "px-[15px] py-[5px] text-[0.825rem]",
  // Large (legacy "large" = new "lg")
  large:   SIZE_LG,
  lg:      SIZE_LG,
  // New-only
  xl:      "h-12 px-10 text-base font-semibold",
  icon:    "h-10 w-10 p-0 border-transparent",
};

// ─── Props ───────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  title?: string;
  noleftborder?: boolean;
  norightborder?: boolean;
  className?: string;
  endIcon?: React.ReactNode;
  startIcon?: React.ReactNode;
  noGap?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "default",
  title,
  noleftborder = false,
  norightborder = false,
  className = "",
  endIcon,
  startIcon,
  noGap = false,
  children,
  ...props
}) => {
  const buttonClasses = twMerge(
    BASE,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    noleftborder ? "rounded-l-none" : "",
    norightborder ? "rounded-r-none" : "",
    className,
  );

  return (
    <button className={buttonClasses} {...props}>
      {title !== undefined ? (
        <div className={`flex items-center justify-center${noGap ? "" : " gap-2"}`}>
          {startIcon && <span className="flex items-center justify-center">{startIcon}</span>}
          <span className="relative">{title}</span>
          {endIcon && <span className="flex items-center justify-center">{endIcon}</span>}
        </div>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
export { Button };
export type { ButtonProps, ButtonVariant, ButtonSize };
