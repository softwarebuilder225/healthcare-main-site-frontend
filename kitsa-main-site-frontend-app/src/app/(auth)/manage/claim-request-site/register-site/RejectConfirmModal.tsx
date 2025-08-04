import React, { useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { OrganizationInfo } from "@/types/org";

export interface RejectRequestModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** The site registration request data to display */
  requestId: number;

  /** reason to reject the request */
  rejectionReason: string;

  /** handler to change the reject reason */
  setRejectionReason: (reason: string) => void;

  /** Handler called when user approves the request */
  onReject: () => Promise<void>;

  /** Whether approve/reject actions are loading */
  loading?: boolean;
}

/**
 * Modal component for displaying site registration request details
 * with approve/reject functionality
 */
export default function RejectRequestModal({
  isOpen,
  onClose,
  requestId,
  rejectionReason,
  setRejectionReason,
  onReject,
  loading = false,
}: RejectRequestModalProps) {
  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  const modalTitle = "Site Registration Rejection Confirmation";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">{modalTitle}</h2>
            <div className="flex items-center mt-2 space-x-4">
              <span className="text-sm text-gray-600">
                Request ID: <span className="font-mono">{requestId}</span>
              </span>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Reject Reason
            </label>
            <textarea
              className="w-full border rounded p-2"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
              placeholder="Enter the reason for rejection"
              disabled={loading}
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <div className="flex items-center space-x-3">
            <Button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-6 py-2"
              title="Close"
            />

            <Button
              type="button"
              onClick={onReject}
              disabled={loading || !rejectionReason.trim()}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600"
              title={loading ? "Processing..." : "Reject"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
