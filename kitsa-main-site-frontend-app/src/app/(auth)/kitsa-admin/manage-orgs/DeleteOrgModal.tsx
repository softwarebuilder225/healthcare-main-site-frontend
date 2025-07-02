import { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

// Delete Confirmation Modal Component for Organizations
export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  organizationName,
  loading
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  organizationName: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Clear messages when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setMessage("");
      setMessageType("");
    }
  }, [isOpen]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
      if (e.key === 'Enter' && !loading) {
        handleConfirm();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, loading, onClose]);

  const handleConfirm = async () => {
    try {
      // Clear any existing messages
      setMessage("");
      setMessageType("");

      // Call the parent's confirm handler
      onConfirm();
    } catch (error) {
      // Handle any immediate errors (though most will be handled by parent)
      console.error("Delete confirmation error:", error);

      let errorMessage = "An error occurred while trying to delete the organization.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = "You don't have permission to delete this organization.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    }
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": ""
    };

    return (
      <div className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]}`}>
        {message}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
    >
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 id="delete-modal-title" className="text-xl font-semibold">
            Delete Organization
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Display message if any */}
          {renderMessage()}

          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to delete this organization?
            </h3>
            <p id="delete-modal-description" className="text-sm text-gray-500 mb-4">
              You are about to delete <span className="font-semibold text-red-600">"{organizationName}"</span>.
              This action cannot be undone and will permanently remove the organization and all associated data from the system.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4" role="alert">
              <p className="text-xs text-yellow-800">
                <strong>Warning:</strong> This will also affect all users, projects, and data associated with this organization.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
            aria-label="Cancel deletion"
          />
          <Button
            title={loading ? "Deleting..." : "Delete Organization"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading}
            aria-label={`Delete organization ${organizationName}`}
            className={`bg-red-600 hover:bg-red-700 text-white transition-colors ${loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
          />
        </div>
      </div>
    </div>
  );
};