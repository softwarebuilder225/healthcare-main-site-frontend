import React, { useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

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

  if (!isOpen) return null;

  const modalTitle = "Site Registration Approval Confirmation";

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
              Select Organization
            </label>
            <select
              value={selectedOrgId || ""}
              onChange={(e) => setSelectedOrgId(Number(e.target.value))}
              className="w-full border rounded p-2 bg-gray-50"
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
              onClick={onApprove}
              disabled={loading || !selectedOrgId}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600"
              title={loading ? "Processing..." : "Approve"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
