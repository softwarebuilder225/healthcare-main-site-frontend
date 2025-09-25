import React, { useState } from "react";
import { CloseOutlined, EnvironmentOutlined, MailOutlined, PhoneOutlined, UserOutlined, HomeOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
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
 * Component for displaying a field with label and value
 */
const InfoField = ({
  label,
  value,
  className = "",
  icon,
}: {
  label: string;
  value: string | number | null | undefined;
  className?: string;
  icon?: React.ReactNode;
}) => (
  <div className={`${className}`}>
    <dt className="text-sm font-medium text-gray-500 mb-1">{label}</dt>
    <dd className="text-sm text-gray-900 break-words flex items-start gap-2">
      {icon && <span className="text-gray-400 flex-shrink-0">{icon}</span>}
      <span>{value || "Not provided"}</span>
    </dd>
  </div>
);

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

  // Build full address
  const fullAddress = [
    request.site_address,
    [
      request.site_city,
      request.site_state,
      request.site_zip_code,
    ].filter(Boolean).join(", "),
    request.site_country,
  ].filter(Boolean).join(", ");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gray-50">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {modalTitle}
            </h2>
            <div className="flex items-center mt-2 space-x-4">
              <span className="text-sm text-gray-600">
                Request ID:{" "}
                <span className="font-mono font-medium">{request.id}</span>
              </span>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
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
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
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
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-gray-900">
                  Contact Information
                </h3>
              </div>
              <div className="p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoField 
                    label="Contact Name" 
                    value={request.contact_name}
                    icon={<UserOutlined />}
                  />
                  <InfoField 
                    label="Contact Email" 
                    value={request.contact_email}
                    icon={<MailOutlined />}
                  />
                  <InfoField 
                    label="Contact Phone" 
                    value={request.contact_phone}
                    icon={<PhoneOutlined />}
                  />
                  <InfoField 
                    label="Role" 
                    value={request.role} 
                  />
                </dl>
              </div>
            </MainCard>

            {/* Site Information */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-gray-900">
                  Site Information
                </h3>
              </div>
              <div className="p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoField 
                    label="Site Name" 
                    value={request.site_name}
                    icon={<HomeOutlined />}
                  />
                  <InfoField 
                    label="Address" 
                    value={fullAddress}
                    className="md:col-span-2"
                    icon={<EnvironmentOutlined />}
                  />

                  {/* Coordinates - only show if available */}
                  {request.site_latitude && (
                    <InfoField
                      label="Latitude"
                      value={request.site_latitude?.toString()}
                    />
                  )}
                  {request.site_longitude && (
                    <InfoField
                      label="Longitude"
                      value={request.site_longitude?.toString()}
                    />
                  )}
                </dl>
              </div>
            </MainCard>

            {/* Additional Information */}
            {(request.tags?.length > 0 || request.notes || request.comment) && (
              <MainCard className="p-0" border={true}>
                <div className="px-6 py-4 border-b bg-gray-50 rounded-t-[20px]">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Additional Information
                  </h3>
                </div>
                <div className="p-6 space-y-6">
                  {request.comment && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500 mb-2">
                        Comment
                      </dt>
                      <dd className="text-sm text-gray-900 p-4 bg-gray-50 rounded-lg border leading-relaxed">
                        {request.comment}
                      </dd>
                    </div>
                  )}

                  {request.notes && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500 mb-2">
                        Notes
                      </dt>
                      <dd className="text-sm text-gray-900 p-4 bg-gray-50 rounded-lg border leading-relaxed">
                        {request.notes}
                      </dd>
                    </div>
                  )}

                  {request.tags && request.tags.length > 0 && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500 mb-2">
                        Tags
                      </dt>
                      <dd className="flex flex-wrap gap-2">
                        {request.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </dd>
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
              <span className="flex items-center">
                <span className="font-medium">Submitted:</span>
                <span className="ml-1">
                  {new Date(request.created_at).toLocaleDateString()}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-6 py-2 bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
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
                  className="px-6 py-2 text-red-600 border-red-300 hover:bg-red-50 bg-white"
                  title={loading ? "Processing..." : "Reject"}
                />

                {!!request.site_id ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setShowApproveModal(true);
                    }}
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600 text-white"
                    title={loading ? "Processing..." : "Approve"}
                  />
                ) : (
                  <Button
                    type="button"
                    onClick={handleCreateSite}
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 border-green-600 text-white"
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
