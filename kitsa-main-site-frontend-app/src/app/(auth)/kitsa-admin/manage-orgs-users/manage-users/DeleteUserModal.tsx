import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";

// Delete Confirmation Modal Component
export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  userName,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  userName: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Clear message when modal opens
  useEffect(() => {
    if (isOpen) {
      setMessage(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm();
      // If successful, the modal will be closed by the parent component
      // and success message will be shown on the main page
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove user",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            Remove the user from Organization
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
          {message && (
            <div className="mb-4">
              <InlineMessage
                type={message.type}
                message={message.text}
                onClose={() => setMessage(null)}
              />
            </div>
          )}

          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to remove this user from the organization?
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              You are about to remove{" "}
              <span className="font-semibold">"{userName}"</span>. This action
              cannot be undone and will remove the user from the organization.
            </p>
            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Removing user from the organization, please wait...
              </div>
            )}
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
          />
          <Button
            title={loading ? "Removing..." : "Remove User"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white"
          />
        </div>
      </div>
    </div>
  );
};
