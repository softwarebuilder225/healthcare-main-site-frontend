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
 *           <li key={item.id} className="text-sm text-gray-600">{item.name}</li>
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
      // Let parent handle error - we just ensure loading state is consistent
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

  // Don't render if not open
  if (!isOpen) return null;

  // Determine button variant classes
  const getConfirmButtonProps = () => {
    const baseProps = {
      // loading,
      disabled: loading,
      onClick: handleConfirm,
      className: "px-6 py-2 min-w-[100px]",
    };

    // we can add more variants in the future
    return baseProps;
  };

  return (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 ${className}`}
      onClick={handleBackdropClick}
      onKeyDown={handleEscapeKey}
      tabIndex={-1}
    >
      <div
        className={`bg-white rounded-[20px] max-w-md w-full overflow-hidden shadow-xl ${contentClassName}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2
            id="confirm-modal-title"
            className="text-xl font-semibold text-gray-900"
          >
            {title}
          </h2>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div
            id="confirm-modal-description"
            className="text-gray-700 leading-relaxed"
          >
            {typeof description === "string" ? (
              <p>{description}</p>
            ) : (
              description
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <Button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            variant="tertiary"
            title={cancelText}
          />
          <Button
            type="button"
            variant="secondary"
            startIcon={loading ? confirmLoadingStartIcon : null}
            endIcon={loading ? confirmLoadingEndIcon : null}
            title={confirmText}
            {...getConfirmButtonProps()}
          />
        </div>
      </div>
    </div>
  );
}
