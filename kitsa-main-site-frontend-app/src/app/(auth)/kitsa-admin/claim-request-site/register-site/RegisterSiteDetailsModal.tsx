import React, { useState } from "react";
import {
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";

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
  onCreateSite: (data: any) => Promise<void>;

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
    <dt className="text-sm font-medium text-muted-foreground mb-1">{label}</dt>
    <dd className="text-sm text-foreground break-words flex items-start gap-2">
      {icon && <span className="text-muted-foreground flex-shrink-0">{icon}</span>}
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
      await onCreateSite({});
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

  if (!request) return null;

  // Determine if approve/reject buttons should be shown
  const showApproveReject =
    !viewOnly && request.status !== "approved" && request.status !== "rejected";

  // Build full address
  const fullAddress = [
    request.site_address,
    [request.site_city, request.site_state, request.site_zip_code]
      .filter(Boolean)
      .join(", "),
    request.site_country,
  ]
    .filter(Boolean)
    .join(", ");

  const customHeader = (
    <div className="flex items-center justify-between w-full">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Site Registration Request Details
        </h2>
        <div className="flex items-center mt-2 space-x-4">
          <span className="text-sm text-muted-foreground">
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
                : "bg-muted text-foreground"
            }`}
          >
            {request.status?.replace("_", " ").toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="xl"
      customHeader={customHeader}
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-sm text-muted-foreground">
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
              title="Close"
              variant="tertiary"
              size="large"
            />
            {showApproveReject && (
              <>
                <Button
                  type="button"
                  onClick={() => setShowRejectModal(true)}
                  disabled={loading}
                  className="text-red-600 border-red-300 hover:bg-red-50 bg-card"
                  title={loading ? "Processing..." : "Reject"}
                />
                {!!request.site_id ? (
                  <Button
                    type="button"
                    onClick={() => setShowApproveModal(true)}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 border-green-600 text-white"
                    title={loading ? "Processing..." : "Approve"}
                  />
                ) : (
                  <Button
                    type="button"
                    onClick={handleCreateSite}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 border-green-600 text-white"
                    title={loading ? "Creating site..." : "Create Site"}
                  />
                )}
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="p-6">
        {/* Display message */}
        {message && (
          <div className="mb-4">
            <InlineMessage
              type={messageType || "info"}
              message={message}
              onClose={clearMessage}
            />
          </div>
        )}

          <div className="space-y-6">
            {/* Contact Information */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-background rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-foreground">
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
                  <InfoField label="Role" value={request.role} />
                </dl>
              </div>
            </MainCard>

            {/* Site Information */}
            <MainCard className="p-0" border={true}>
              <div className="px-6 py-4 border-b bg-background rounded-t-[20px]">
                <h3 className="text-lg font-semibold text-foreground">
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
                <div className="px-6 py-4 border-b bg-background rounded-t-[20px]">
                  <h3 className="text-lg font-semibold text-foreground">
                    Additional Information
                  </h3>
                </div>
                <div className="p-6 space-y-6">
                  {request.comment && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground mb-2">
                        Comment
                      </dt>
                      <dd className="text-sm text-foreground p-4 bg-background rounded-lg border leading-relaxed">
                        {request.comment}
                      </dd>
                    </div>
                  )}

                  {request.notes && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground mb-2">
                        Notes
                      </dt>
                      <dd className="text-sm text-foreground p-4 bg-background rounded-lg border leading-relaxed">
                        {request.notes}
                      </dd>
                    </div>
                  )}

                  {request.tags && request.tags.length > 0 && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground mb-2">
                        Tags
                      </dt>
                      <dd className="flex flex-wrap gap-2">
                        {request.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-kitsa-navy border border-primary/20"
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
    </Modal>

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
    </>
  );
}
