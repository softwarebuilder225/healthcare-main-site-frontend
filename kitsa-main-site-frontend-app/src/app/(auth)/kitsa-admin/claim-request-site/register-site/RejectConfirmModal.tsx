import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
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

  const customHeader = (
    <div>
      <h2 className="text-xl font-semibold">Site Registration Rejection Confirmation</h2>
      <div className="flex items-center mt-2 space-x-4">
        <span className="text-sm text-muted-foreground">
          Request ID: <span className="font-mono">{requestId}</span>
        </span>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="xl"
      customHeader={customHeader}
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            onClick={handleClose}
            disabled={loading}
            title="Close"
            variant="tertiary"
            size="large"
          />
          <Button
            type="button"
            onClick={onReject}
            disabled={loading || !rejectionReason.trim()}
            className="bg-red-600 hover:bg-red-700 border-red-600"
            title={loading ? "Processing..." : "Reject"}
          />
        </div>
      }
    >
      <div className="p-6">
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
    </Modal>
  );
}