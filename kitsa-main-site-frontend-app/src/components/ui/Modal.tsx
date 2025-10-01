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
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";

  /** Whether to show the close button in header */
  showCloseButton?: boolean;

  /** Whether to disable backdrop click to close */
  disableBackdropClose?: boolean;

  /** Whether to disable escape key to close */
  disableEscapeClose?: boolean;

  /** Custom CSS class for the modal backdrop */
  className?: string;

  /** Custom CSS class for the modal content */
  contentClassName?: string;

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
 *
 * @example
 * // Basic usage
 * <Modal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   title="My Modal"
 * >
 *   <p>Modal content goes here</p>
 * </Modal>
 *
 * @example
 * // Large modal with custom footer
 * <Modal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   title="Large Modal"
 *   size="lg"
 *   footer={
 *     <div className="flex justify-end gap-3">
 *       <Button variant="tertiary" onClick={() => setShowModal(false)}>Cancel</Button>
 *       <Button variant="primary" onClick={handleSave}>Save</Button>
 *     </div>
 *   }
 * >
 *   <div className="space-y-4">
 *     <p>Large modal content...</p>
 *   </div>
 * </Modal>
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
  disableBackdropClose = false,
  disableEscapeClose = false,
  className = "",
  contentClassName = "",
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
    switch (size) {
      case "sm":
        return "max-w-sm";
      case "md":
        return "max-w-md";
      case "lg":
        return "max-w-2xl";
      case "xl":
        return "max-w-4xl";
      case "2xl":
        return "max-w-6xl";
      case "full":
        return "max-w-full mx-4 my-4 h-[calc(100vh-2rem)]";
      default:
        return "max-w-md";
    }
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
          bg-white rounded-lg w-full overflow-hidden shadow-xl
          transform transition-all duration-200 ease-out
          ${getSizeClasses()}
          ${size === "full" ? "flex flex-col" : ""}
          ${contentClassName}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        {showHeader && (
          <div className={`flex items-center justify-between p-6 border-b border-gray-200 ${headerClassName}`}>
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

        {/* Modal Content */}
        <div className={`${size === "full" ? "flex-1 overflow-auto" : ""}`}>
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}