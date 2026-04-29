import React, { ReactNode, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";

export interface ModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** Modal title */
  title?: string;

  /** Modal content */
  children: ReactNode;

  /** Modal size */
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";

  /** Whether the modal should use full viewport height */
  fullHeight?: boolean;

  /** Whether to show the close button in header */
  showCloseButton?: boolean;

  /** Whether to disable backdrop click to close */
  disableBackdropClose?: boolean;

  /** Whether to disable escape key to close */
  disableEscapeClose?: boolean;

  /** Custom CSS class for the modal backdrop */
  className?: string;

  /** Custom CSS class for the modal panel (outer wrapper) */
  contentClassName?: string;

  /** Custom CSS class for the modal body (inner scrollable div) */
  bodyClassName?: string;

  /** Custom CSS class for the modal header */
  headerClassName?: string;

  /** Custom footer content */
  footer?: ReactNode;

  /** Whether to show the header */
  showHeader?: boolean;

  /** Custom header content (overrides title) */
  customHeader?: ReactNode;

  /** Subtitle/description shown below the title in the header */
  subtitle?: string;

  /** Icon shown in the header icon box (ReactNode) */
  headerIcon?: ReactNode;
}

/**
 * Reusable modal component built with Tailwind CSS
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  fullHeight = false,
  showCloseButton = true,
  disableBackdropClose = false,
  disableEscapeClose = false,
  className = "",
  contentClassName = "",
  bodyClassName = "",
  headerClassName = "",
  footer,
  showHeader = true,
  customHeader,
  subtitle,
  headerIcon,
}: ModalProps) {

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !disableEscapeClose && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      // Restore body scroll
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose, disableEscapeClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !disableBackdropClose) {
      onClose();
    }
  };

  // Get modal size classes
  const getSizeClasses = () => {
    let sizeClass;

    switch (size) {
      case "sm":
        sizeClass = "max-w-sm";
        break;
      case "md":
        sizeClass = "max-w-md";
        break;
      case "lg":
        sizeClass = "max-w-2xl";
        break;
      case "xl":
        sizeClass = "max-w-4xl";
        break;
      case "2xl":
        sizeClass = "max-w-6xl";
        break;
      case "3xl":
        sizeClass = "max-w-7xl";
        break;
      case "4xl":
        sizeClass = "max-w-full mx-4 my-4";
        break;
      case "full":
        sizeClass = "max-w-full mx-4 my-4";
        break;
      default:
        sizeClass = "max-w-md";
    }

    return `${sizeClass} rounded-lg`;
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 ${className}`}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div
        className={`
          bg-card overflow-hidden w-full border border-border shadow-lg
          transform transition-all duration-200 ease-out
          flex flex-col relative
          ${getSizeClasses()}
          ${fullHeight || size === "full" ? "h-[calc(100vh-2rem)]" : "max-h-[90vh]"}
          ${contentClassName}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        {showHeader && (
          <div className={`relative px-6 py-4 min-h-[72px] flex items-center border-b-2 border-border bg-card flex-shrink-0 ${headerClassName}`}>
            {customHeader ? (
              customHeader
            ) : (
              <div className="flex items-center gap-3 w-full">
                {headerIcon && (
                  <div className="h-10 w-10 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center shrink-0 text-primary">
                    {headerIcon}
                  </div>
                )}
                <div className="min-w-0 flex-1 pr-10">
                  {title && (
                    <h2
                      id="modal-title"
                      className="tracking-tight text-lg font-semibold leading-tight text-foreground"
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-muted-foreground text-sm mt-1 leading-snug">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="absolute right-3 top-3 h-6 w-6 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus:outline-none"
                aria-label="Close modal"
              >
                <CloseOutlined style={{ fontSize: "12px" }} />
                <span className="sr-only">Close</span>
              </button>
            )}
          </div>
        )}

        {/* Modal Content - Scrollable */}
        <div className={`flex-1 overflow-y-auto bg-muted/50 ${bodyClassName}`}>
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end items-center gap-2 px-6 py-4 min-h-[72px] border-t-2 border-border bg-card flex-shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}