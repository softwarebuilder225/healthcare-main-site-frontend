import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

export const ViewRequestModal = ({
  isOpen,
  onClose,
  onApprove,
  onReject,
  site,
  approveLoading,
  rejectLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onApprove: () => Promise<void>;
  onReject: (reason: string) => Promise<void>;
  site: any;
  approveLoading: boolean;
  rejectLoading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRejectionReason("");
      setShowRejectForm(false);
    }
  }, [isOpen]);

  const handleApprove = async () => {
    setMessage(null);
    try {
      await onApprove();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to approve request",
      });
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setMessage({
        type: "error",
        text: "Please provide a rejection reason",
      });
      return;
    }

    setMessage(null);
    try {
      await onReject(rejectionReason.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to reject request",
      });
    }
  };

  const renderComparisonContent = () => {
    if (!site) return null;

    const { operation_type } = site;

    switch (operation_type) {
      case "rename":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Current Name</h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{site.current_name || "N/A"}</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">New Name</h4>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-700">
                  {site.rename_info?.name || "N/A"}
                </p>
              </div>
            </div>
          </div>
        );

      case "coordinates":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                Current Coordinates
              </h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700">
                  Latitude: {site.current_latitude || "N/A"}
                </p>
                <p className="text-gray-700">
                  Longitude: {site.current_longitude || "N/A"}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                New Coordinates
              </h4>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-700">
                  Latitude: {site.coordinates_info?.latitude || "N/A"}
                </p>
                <p className="text-blue-700">
                  Longitude: {site.coordinates_info?.longitude || "N/A"}
                </p>
              </div>
            </div>
          </div>
        );

      case "location":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                Current Location
              </h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700">
                  {site?.current_address || ""}{" "}
                  {[site?.current_city, site?.current_state, site?.current_zip]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {site?.current_country || ""}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">New Location</h4>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-gray-700">
                  {site?.location_info?.current_address || ""}{" "}
                  {[
                    site?.location_info?.city,
                    site?.location_info?.state,
                    site?.location_info?.zip,
                  ]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {site?.location_info?.country || ""}
                </p>
              </div>
            </div>
          </div>
        );

      case "delete":
        return (
          <div className="text-center py-4">
            <p className="text-gray-600">
              This site will be marked as not visible if approved.
            </p>
          </div>
        );

      case "merge":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Child Site</h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700 font-medium">{site.current_name}</p>
                <p className="text-gray-700">
                  {site?.current_address || ""}{" "}
                  {[site?.current_city, site?.current_state, site?.current_zip]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {site?.current_country || ""}
                </p>
                <p className="text-gray-700 text-sm">
                  Latitude: {site.current_latitude}, Longitude:{" "}
                  {site.current_longitude}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Parent Site</h4>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-700 font-medium">
                  {site.merge_info?.target_name}
                </p>
                <p className="text-gray-700">
                  {site?.merge_info?.current_address || ""}{" "}
                  {[
                    site?.merge_info?.city,
                    site?.merge_info?.state,
                    site?.merge_info?.zip,
                  ]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {site?.merge_info?.country || ""}
                </p>
                <p className="text-blue-700 text-sm">
                  Latitude: {site.merge_info?.target_latitude}, Longitude:{" "}
                  {site.merge_info?.target_longitude}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return <p className="text-gray-500">Unknown operation type</p>;
    }
  };

  if (!isOpen || !site) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            View Request - {site.operation_type?.toUpperCase()}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={approveLoading || rejectLoading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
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

          {/* Comparison Content */}
          <div className="mb-6">{renderComparisonContent()}</div>

          {/* Rejection Form */}
          {showRejectForm && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Rejection Reason
              </h3>
              <TextField
                label="Reason for rejection"
                placeholder="Please provide a reason for rejecting this request"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                disabled={rejectLoading}
                className="w-full"
                required
              />
            </div>
          )}

          <div className="text-center">
            {approveLoading && !showRejectForm && (
              <div className="text-sm text-blue-600 mb-4">
                Approving request, please wait...
              </div>
            )}

            {rejectLoading && showRejectForm && (
              <div className="text-sm text-blue-600 mb-4">
                Rejecting request, please wait...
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
            disabled={approveLoading || rejectLoading}
          />
          {!showRejectForm ? (
            <>
              <Button
                title="Reject"
                variant="tertiary"
                size="large"
                onClick={() => setShowRejectForm(true)}
                disabled={rejectLoading}
                className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
                endIcon={
                  rejectLoading ? (
                    <Spin size="small" color="white" />
                  ) : undefined
                }
              />
              <Button
                title="Approve"
                variant="secondary"
                size="large"
                onClick={handleApprove}
                disabled={approveLoading}
                endIcon={
                  approveLoading ? (
                    <Spin size="small" color="white" />
                  ) : undefined
                }
              />
            </>
          ) : (
            <Button
              title="Confirm Rejection"
              variant="tertiary"
              size="large"
              onClick={handleReject}
              disabled={rejectLoading || !rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
              endIcon={
                rejectLoading ? <Spin size="small" color="white" /> : undefined
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
