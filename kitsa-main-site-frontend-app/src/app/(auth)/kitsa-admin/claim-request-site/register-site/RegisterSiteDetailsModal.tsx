import React, { useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { RegisterSiteRequest } from "@/types/managed_sites/site_register";
import { OrganizationInfo } from "@/types/org";
import ApproveRequestModal from "./ApprovalConfirmModal";
import RejectRequestModal from "./RejectConfirmModal";

export interface SiteRegistrationDetailsModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** The site registration request data to display */
  request: RegisterSiteRequest | null;

  /** organizations available */
  organizations: OrganizationInfo[];

  /** Handler called when user creates a site on the request */
  onCreateSite: (requestId: number) => Promise<void>;

  /** Handler called when user approves the request */
  onApprove: (
    requestId: number,
    orgId: number,
    siteId: number
  ) => Promise<void>;

  /** Handler called when user rejects the request */
  onReject: (requestId: number, rejectionReason: string) => Promise<void>;

  /** Whether approve/reject actions are loading */
  loading?: boolean;

  /** Hide approve/reject buttons (for viewing only) */
  viewOnly?: boolean;
}

/**
 * Modal component for displaying site registration request details
 * with approve/reject functionality
 */
export default function RegisterSiteDetailsModal({
  isOpen,
  onClose,
  request,
  organizations,
  onCreateSite,
  onApprove,
  onReject,
  loading = false,
  viewOnly = false,
}: SiteRegistrationDetailsModalProps) {
  // Message state for action feedback
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");
  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  // Clear messages
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const handleCreateSite = async () => {
    if (!request) return;

    clearMessage();
    try {
      await onCreateSite(request.id);
      setMessage("Site created successfully!");
      setMessageType("success");
    } catch (error: any) {
      console.error("Error creating site:", error);
      setMessage(error?.message || "Failed to create site. Please try again.");
      setMessageType("error");
    }
  };

  const handleApprove = async () => {
    if (!request || !selectedOrgId || !request.site_id) return;

    clearMessage();
    try {
      await onApprove(request.id, selectedOrgId, request.site_id);
      setMessage("Request approved successfully!");
      setMessageType("success");
      setShowApproveModal(false);
    } catch (error) {
      console.error("Error approving request:", error);
      setMessage("Failed to approve request. Please try again.");
      setMessageType("error");
    }
  };

  const handleReject = async () => {
    if (!request) return;

    clearMessage();
    try {
      await onReject(request.id, rejectionReason);
      setMessage("Request rejected successfully!");
      setMessageType("success");
      setShowRejectModal(false);
      setRejectionReason(""); // Clear rejection reason after successful rejection
    } catch (error) {
      console.error("Error rejecting request:", error);
      setMessage("Failed to reject request. Please try again.");
      setMessageType("error");
    }
  };

  const handleClose = () => {
    clearMessage();
    onClose();
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "",
    };

    return (
      <div
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-8">{message}</div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (!isOpen || !request) return null;

  const modalTitle = "Site Registration Request Details";

  // Determine if approve/reject buttons should be shown
  const showApproveReject =
    !viewOnly && request.status !== "approved" && request.status !== "rejected";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">{modalTitle}</h2>
            <div className="flex items-center mt-2 space-x-4">
              <span className="text-sm text-gray-600">
                Request ID: <span className="font-mono">{request.id}</span>
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  request.status === "approved"
                    ? "bg-green-100 text-green-800"
                    : request.status === "rejected"
                    ? "bg-red-100 text-red-800"
                    : request.status === "in_review"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {request.status?.replace("_", " ").toUpperCase()}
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
          {/* Display message */}
          {renderMessage()}

          <div className="space-y-6">
            {/* Contact Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Contact Information
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-1">
                  <TextField
                    label="Contact Name"
                    fullWidth
                    readOnly
                    value={request.contact_name || ""}
                    className="bg-gray-50"
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Contact Email"
                    fullWidth
                    readOnly
                    value={request.contact_email || ""}
                    className="bg-gray-50"
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Contact Phone"
                    fullWidth
                    readOnly
                    value={request.contact_phone || "Not provided"}
                    className="bg-gray-50"
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Role"
                    fullWidth
                    readOnly
                    value={request.role || "Not specified"}
                    className="bg-gray-50"
                  />
                </div>
              </div>
            </MainCard>

            {/* Site Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Site Information</div>

              <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-1">
                    <TextField
                      label="Site Name"
                      fullWidth
                      readOnly
                      value={request.site_name || ""}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Address"
                      fullWidth
                      readOnly
                      value={request.site_address || ""}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="City"
                      fullWidth
                      readOnly
                      value={request.site_city || ""}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="State"
                      fullWidth
                      readOnly
                      value={request.site_state || ""}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Zip Code"
                      fullWidth
                      readOnly
                      value={request.site_zip_code || ""}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Country"
                      fullWidth
                      readOnly
                      value={request.site_country || ""}
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                {/* Coordinates */}
                {(request.site_latitude || request.site_longitude) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-1">
                      <TextField
                        label="Latitude"
                        fullWidth
                        readOnly
                        value={request.site_latitude?.toString() || ""}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="col-span-1">
                      <TextField
                        label="Longitude"
                        fullWidth
                        readOnly
                        value={request.site_longitude?.toString() || ""}
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                )}
              </div>
            </MainCard>

            {/* Additional Information */}
            {(request.tags?.length > 0 || request.notes || request.comment) && (
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">
                  Additional Information
                </div>

                <div className="space-y-4">
                  {request.comment && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Comment
                      </label>
                      <div className="p-3 bg-gray-50 rounded-md border text-sm text-gray-700">
                        {request.comment}
                      </div>
                    </div>
                  )}

                  {request.notes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes
                      </label>
                      <div className="p-3 bg-gray-50 rounded-md border text-sm text-gray-700">
                        {request.notes}
                      </div>
                    </div>
                  )}

                  {request.tags && request.tags.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {request.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </MainCard>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <div className="text-sm text-gray-500">
            {request.created_at && (
              <span>
                Submitted: {new Date(request.created_at).toLocaleDateString()}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-6 py-2"
              title="Close"
            />

            {showApproveReject && (
              <>
                <Button
                  type="button"
                  onClick={() => {
                    setShowRejectModal(true);
                  }}
                  disabled={loading}
                  className="px-6 py-2 text-red-600 border-red-300 hover:bg-red-50"
                  title={loading ? "Processing..." : "Reject"}
                />

                {!!request.site_id ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setShowApproveModal(true);
                    }}
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600"
                    title={loading ? "Processing..." : "Approve"}
                  />
                ) : (
                  <Button
                    type="button"
                    onClick={handleCreateSite}
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600"
                    title={loading ? "Creating site..." : "Create Site"}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <ApproveRequestModal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        requestId={request.id}
        organizations={organizations}
        onApprove={handleApprove}
        loading={loading}
        selectedOrgId={selectedOrgId}
        setSelectedOrgId={setSelectedOrgId}
      />
      <RejectRequestModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        requestId={request.id}
        onReject={handleReject}
        loading={loading}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
      />
    </div>
  );
}
