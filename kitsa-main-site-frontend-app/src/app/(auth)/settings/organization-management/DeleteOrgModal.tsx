
// ==================================================
// Updated DeleteOrgModal.tsx - Complete with inline messaging
// ==================================================

import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";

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
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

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
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error?.message || 'Failed to delete organization'
      });
    }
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
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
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
          {/* Message display */}
          {message && (
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          )}

          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to delete this organization?
            </h3>
            <p id="delete-modal-description" className="text-sm text-gray-500 mb-4">
              You are about to delete <span className="font-semibold">"{organizationName}"</span>.
              This action cannot be undone and will permanently remove the organization and all associated data from the system.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4" role="alert">
              <p className="text-xs text-yellow-800">
                <strong>Warning:</strong> This will also affect all users, projects, and data associated with this organization.
              </p>
            </div>
            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Deleting organization, please wait...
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
            aria-label="Cancel deletion"
          />
          <Button
            title={loading ? "Deleting..." : "Delete Organization"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading}
            aria-label={`Delete organization ${organizationName}`}
            className={`bg-red-600 hover:bg-red-700 text-white ${loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
          />
        </div>
      </div>
    </div>
  );
};