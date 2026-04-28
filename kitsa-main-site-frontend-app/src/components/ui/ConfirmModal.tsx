import React, { ReactNode } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

export interface ConfirmModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed (cancel or backdrop click) */
  onClose: () => void;

  /** Handler called when user confirms the action */
  onConfirm: () => void | Promise<void>;

  /** Modal title */
  title?: string;

  /** Optional subtitle shown below the title */
  subtitle?: string;

  /** Optional icon shown in the header icon box */
  headerIcon?: ReactNode;

  /** Description content - can be string or React component */
  description: string | ReactNode;

  /** Text for the confirm button */
  confirmText?: string;

  confirmLoadingStartIcon?: ReactNode;
  confirmLoadingEndIcon?: ReactNode;

  /** Text for the cancel button */
  cancelText?: string;

  /** Whether the confirm action is loading */
  loading?: boolean;

  /** Whether to disable backdrop click to close */
  disableBackdropClose?: boolean;

  /** Custom CSS class for the modal */
  className?: string;

  /** Custom CSS class for the modal content */
  contentClassName?: string;
}

/**
 * Reusable confirmation modal component
 *
 * @example
 * // Basic usage
 * <ConfirmModal
 *   isOpen={showDeleteModal}
 *   onClose={() => setShowDeleteModal(false)}
 *   onConfirm={handleDelete}
 *   description="Are you sure you want to delete this item? This action cannot be undone."
 * />
 *
 * @example
 * // Custom title and buttons
 * <ConfirmModal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleSave}
 *   title="Save Changes"
 *   description="You have unsaved changes. Do you want to save them before leaving?"
 *   confirmText="Save Changes"
 *   cancelText="Discard"
 * />
 *
 * @example
 * // With React component as description
 * <ConfirmModal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleBulkDelete}
 *   title="Delete Multiple Items"
 *   description={
 *     <div>
 *       <p>You are about to delete {selectedItems.length} items:</p>
 *       <ul className="list-disc list-inside mt-2 max-h-32 overflow-y-auto">
 *         {selectedItems.map(item => (
 *           <li key={item.id} className="text-sm text-muted-foreground">{item.name}</li>
 *         ))}
 *       </ul>
 *       <p className="mt-3 font-semibold text-red-600">This action cannot be undone.</p>
 *     </div>
 *   }
 *   confirmText="Delete All"
 * />
 */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  subtitle,
  headerIcon,
  description,
  confirmText = "Confirm",
  confirmLoadingStartIcon,
  confirmLoadingEndIcon,
  cancelText = "Cancel",
  loading = false,
  disableBackdropClose = false,
  className = "",
  contentClassName = "",
}: ConfirmModalProps) {
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !disableBackdropClose && !loading) {
      onClose();
    }
  };

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch (error) {
      console.error("Confirm action failed:", error);
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  const handleEscapeKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !loading && !disableBackdropClose) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 ${className}`}
      onClick={handleBackdropClick}
      onKeyDown={handleEscapeKey}
      tabIndex={-1}
    >
      <div
        className={`bg-card rounded-lg max-w-md w-full overflow-hidden shadow-xl border border-border flex flex-col ${contentClassName}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
      >
        {/* Modal Header */}
        <div className="relative px-6 py-4 min-h-[72px] flex items-center border-b-2 border-border bg-card flex-shrink-0">
          <div className="flex items-center gap-3 w-full">
            {headerIcon && (
              <div className="h-10 w-10 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center shrink-0 text-primary">
                {headerIcon}
              </div>
            )}
            <div className="min-w-0 flex-1 pr-10">
              <h2
                id="confirm-modal-title"
                className="tracking-tight text-lg font-semibold leading-tight text-foreground"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-muted-foreground text-sm mt-1 leading-snug">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            onClick={handleCancel}
            className="absolute right-3 top-3 h-6 w-6 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus:outline-none"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined style={{ fontSize: "12px" }} />
            <span className="sr-only">Close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 bg-muted/50">
          <div
            id="confirm-modal-description"
            className="text-foreground leading-relaxed"
          >
            {typeof description === "string" ? (
              <p>{description}</p>
            ) : (
              description
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end items-center gap-2 px-6 py-4 min-h-[72px] border-t-2 border-border bg-card flex-shrink-0">
          <Button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            variant="tertiary"
            title={cancelText}
            className="rounded-full px-6"
          />
          <Button
            type="button"
            variant="secondary"
            startIcon={loading ? confirmLoadingStartIcon : null}
            endIcon={loading ? confirmLoadingEndIcon : null}
            title={confirmText}
            disabled={loading}
            onClick={handleConfirm}
            className="rounded-full px-6"
          />
        </div>
      </div>
    </div>
  );
}
