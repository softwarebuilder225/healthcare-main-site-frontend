import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { OrganizationInfo } from "@/types/org";

export interface ApproveRequestModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** The site registration request data to display */
  requestId: number;

  /** organizations available */
  organizations: OrganizationInfo[];

  /** selected OrgId */
  selectedOrgId: number | null;

  /** handler org selection */
  setSelectedOrgId: (orgId: number) => void;

  /** Handler called when user approves the request */
  onApprove: () => Promise<void>;

  /** Whether approve/reject actions are loading */
  loading?: boolean;
}

/**
 * Modal component for displaying site registration request details
 * with approve/reject functionality
 */
export default function ApproveRequestModal({
  isOpen,
  onClose,
  requestId,
  organizations,
  selectedOrgId,
  setSelectedOrgId,
  onApprove,
  loading = false,
}: ApproveRequestModalProps) {
  const handleClose = () => {
    onClose();
  };

  const customHeader = (
    <div>
      <h2 className="text-xl font-semibold">Site Registration Approval Confirmation</h2>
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
            onClick={onApprove}
            disabled={loading || !selectedOrgId}
            className="bg-green-600 hover:bg-green-700 border-green-600"
            title={loading ? "Processing..." : "Approve"}
          />
        </div>
      }
    >
      <div className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Select Organization
            </label>
            <select
              value={selectedOrgId || ""}
              onChange={(e) => setSelectedOrgId(Number(e.target.value))}
              className="w-full border rounded p-2 bg-background"
              disabled={loading}
            >
              <option value="" disabled>
                Select an organization
              </option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
            <p>
              If you can't find the organization, please create a new one{" "}
              <a
                href="/kitsa-admin/manage-orgs-users/manage-orgs"
                target="_blank"
              >
                here
              </a>
            </p>
          </div>
        </div>
    </Modal>
  );
}
