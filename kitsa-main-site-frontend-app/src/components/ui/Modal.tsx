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
    let borderRadiusClass = "rounded-lg"; // Default

    switch (size) {
      case "sm":
        sizeClass = "max-w-sm";
        borderRadiusClass = "rounded-[12px]";
        break;
      case "md":
        sizeClass = "max-w-md";
        borderRadiusClass = "rounded-[14px]";
        break;
      case "lg":
        sizeClass = "max-w-2xl";
        borderRadiusClass = "rounded-[16px]";
        break;
      case "xl":
        sizeClass = "max-w-4xl";
        borderRadiusClass = "rounded-[20px]"; // 20px for xl
        break;
      case "2xl":
        sizeClass = "max-w-6xl";
        borderRadiusClass = "rounded-[20px]"; // 20px for 2xl
        break;
      case "3xl":
        sizeClass = "max-w-7xl";
        borderRadiusClass = "rounded-[20px]"; // 20px for 3xl
        break;
      case "4xl":
        sizeClass = "max-w-full mx-4 my-4";
        borderRadiusClass = "rounded-[20px]"; // 20px for 4xl
        break;
      case "full":
        sizeClass = "max-w-full mx-4 my-4";
        borderRadiusClass = "rounded-[20px]"; // 20px for full
        break;
      default:
        sizeClass = "max-w-md";
    }

    return `${sizeClass} ${borderRadiusClass}`;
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
          bg-white overflow-hidden w-full shadow-xl
          transform transition-all duration-200 ease-out
          flex flex-col
          ${getSizeClasses()}
          ${fullHeight || size === "full" ? "h-[calc(100vh-2rem)]" : "max-h-[90vh]"}
          ${contentClassName}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        {showHeader && (
          <div className={`flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0 ${headerClassName}`}>
            {customHeader ? (
              customHeader
            ) : (
              <>
                {title && (
                  <h2
                    id="modal-title"
                    className="text-xl font-semibold text-gray-900 flex-1"
                  >
                    {title}
                  </h2>
                )}
                {showCloseButton && (
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100 ml-4"
                    aria-label="Close modal"
                  >
                    <CloseOutlined className="text-lg" />
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Modal Content - Scrollable */}
        <div className={`flex-1 overflow-y-auto ${bodyClassName}`}>
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}