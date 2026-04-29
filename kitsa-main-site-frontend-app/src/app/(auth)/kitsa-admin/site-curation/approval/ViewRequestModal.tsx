import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FileSearch } from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

// Map imports for coordinate display
import SiteLocationMap from "@/components/ui/SiteLocationMap";

// Simple Map Component for Site Location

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
  const rejectionFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRejectionReason("");
      setShowRejectForm(false);
    }
  }, [isOpen, site]);

  // Auto-scroll to rejection form when it appears
  useEffect(() => {
    if (showRejectForm && rejectionFormRef.current) {
      // Small delay to ensure the form is rendered
      setTimeout(() => {
        rejectionFormRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [showRejectForm]);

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

  // Helper function to check if values are different
  const isDifferent = (childValue: any, parentValue: any) => {
    return childValue !== parentValue;
  };

  const renderComparisonContent = () => {
    if (!site) return null;

    const { operation_type } = site;

    switch (operation_type) {
      case "rename":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-foreground mb-3">Current Name</h4>
              <div className="p-3 bg-background rounded-lg">
                <p className="text-foreground">{site.current_name || "N/A"}</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">New Name</h4>
              <div className="p-3 bg-primary/5 rounded-lg">
                <p className="text-primary">
                  {site.rename_info?.name || "N/A"}
                </p>
              </div>
            </div>
          </div>
        );

      case "coordinates":
        return (
          <div className="space-y-6">
            {/* Coordinate Comparison */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-3">
                  Current Coordinates
                </h4>
                <div className="p-3 bg-background rounded-lg">
                  <p className="text-foreground">
                    Latitude: {site.current_latitude || "N/A"}
                  </p>
                  <p className="text-foreground">
                    Longitude: {site.current_longitude || "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-3">
                  New Coordinates
                </h4>
                <div className="p-3 bg-primary/5 rounded-lg">
                  <p className="text-primary">
                    Latitude: {site.coordinates_info?.latitude || "N/A"}
                  </p>
                  <p className="text-primary">
                    Longitude: {site.coordinates_info?.longitude || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Coordinate Maps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SiteLocationMap
                latitude={site.current_latitude}
                longitude={site.current_longitude}
                siteName={site.current_name}
                title="Current Location"
              />
              <SiteLocationMap
                latitude={site.coordinates_info?.latitude}
                longitude={site.coordinates_info?.longitude}
                siteName={site.current_name}
                title="New Location"
              />
            </div>
          </div>
        );

      case "location":
        return (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-foreground mb-3">
                Current Location
              </h4>
              <div className="p-3 bg-background rounded-lg">
                <p className="text-foreground">
                  {site?.current_address || ""}{" "}
                  {[site?.current_city, site?.current_state, site?.current_zip]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {site?.current_country || ""}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">New Location</h4>
              <div className="p-3 bg-primary/5 rounded-lg">
                <p className="text-foreground">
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
            <p className="text-muted-foreground">
              This site will be marked as not visible if approved.
            </p>
          </div>
        );

      case "merge":
        const childData = {
          name: site.current_name,
          address: site?.current_address || "",
          city: site?.current_city || "",
          state: site?.current_state || "",
          zip: site?.current_zip || "",
          country: site?.current_country || "",
          coordinates: `${site.current_latitude || "N/A"}, ${
            site.current_longitude || "N/A"
          }`,
        };

        const parentData = {
          name: site.merge_info?.target_name || "",
          address: site?.merge_info?.target_address || "",
          city: site?.merge_info?.target_city || "",
          state: site?.merge_info?.target_state || "",
          zip: site?.merge_info?.target_zip || "",
          country: site?.merge_info?.target_country || "",
          coordinates: `${site.merge_info?.target_latitude || "N/A"}, ${
            site.merge_info?.target_longitude || "N/A"
          }`,
        };

        return (
          <div className="space-y-6">
            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full rounded-lg">
                <thead className="bg-none">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground"></th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                      <Link
                        href={`/s/${site?.profile_id}`}
                        className="text-primary hover:underline cursor-pointer font-medium"
                        target="_blank"
                      >
                        Child Site
                      </Link>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                      <Link
                        href={`/s/${site.merge_info?.target_profile_id}`}
                        className="text-primary hover:underline cursor-pointer font-medium"
                        target="_blank"
                      >
                        Parent Site
                      </Link>
                    </th>
                  </tr>
                </thead>
                <tbody className=" border border-border divide-y divide-border">
                  {[
                    {
                      key: "Name",
                      child: childData.name,
                      parent: parentData.name,
                    },
                    {
                      key: "Address",
                      child: childData.address,
                      parent: parentData.address,
                    },
                    {
                      key: "City",
                      child: childData.city,
                      parent: parentData.city,
                    },
                    {
                      key: "State",
                      child: childData.state,
                      parent: parentData.state,
                    },
                    {
                      key: "Zip",
                      child: childData.zip,
                      parent: parentData.zip,
                    },
                    {
                      key: "Country",
                      child: childData.country,
                      parent: parentData.country,
                    },
                    {
                      key: "Coordinates",
                      child: childData.coordinates,
                      parent: parentData.coordinates,
                    },
                  ].map((row, index) => (
                    <tr key={index} className="hover:bg-background">
                      <td className="px-4 py-3 text-sm font-medium text-foreground border-r border-border bg-background">
                        {row.key}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm border-r border-border ${
                          isDifferent(row.child, row.parent)
                            ? "bg-yellow-50 text-yellow-800 font-medium"
                            : "text-foreground"
                        }`}
                      >
                        {row.child || "N/A"}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm ${
                          isDifferent(row.child, row.parent)
                            ? "bg-primary/5 text-kitsa-navy font-medium"
                            : "text-foreground"
                        }`}
                      >
                        {row.parent || "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Coordinate Maps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SiteLocationMap
                latitude={site.current_latitude}
                longitude={site.current_longitude}
                siteName={site.current_name}
                title="Child Site Location"
              />
              <SiteLocationMap
                latitude={site.merge_info?.target_latitude}
                longitude={site.merge_info?.target_longitude}
                siteName={site.merge_info?.target_name}
                title="Parent Site Location"
              />
            </div>
          </div>
        );

      default:
        return <p className="text-muted-foreground">Unknown operation type</p>;
    }
  };

  if (!isOpen || !site) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`View Request - ${site.operation_type?.toUpperCase()}`}
      headerIcon={<FileSearch className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      disableBackdropClose={approveLoading || rejectLoading}
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={approveLoading || rejectLoading}
            className="rounded-full px-6"
          />
          {!showRejectForm ? (
            <>
              <Button
                title="Reject"
                variant="tertiary"
                size="large"
                onClick={() => setShowRejectForm(true)}
                disabled={rejectLoading}
                className="rounded-full px-6 bg-red-600 hover:bg-red-700 text-white"
                endIcon={rejectLoading ? <Spin size="small" color="white" /> : undefined}
              />
              <Button
                title="Approve"
                variant="secondary"
                size="large"
                onClick={handleApprove}
                disabled={approveLoading}
                className="rounded-full px-6"
                endIcon={approveLoading ? <Spin size="small" color="white" /> : undefined}
              />
            </>
          ) : (
            <Button
              title="Confirm Rejection"
              variant="tertiary"
              size="large"
              onClick={handleReject}
              disabled={rejectLoading || !rejectionReason.trim()}
              className="rounded-full px-6 bg-red-600 hover:bg-red-700 text-white"
              endIcon={rejectLoading ? <Spin size="small" color="white" /> : undefined}
            />
          )}
        </>
      }
    >
      <div className="space-y-6">
        {/* Message display */}
        {message && (
          <InlineMessage
            type={message.type}
            message={message.text}
            onClose={() => setMessage(null)}
          />
        )}

        {/* Comparison Content */}
        <div>{renderComparisonContent()}</div>

        {/* Rejection Form */}
        {showRejectForm && (
          <div ref={rejectionFormRef}>
            <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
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
      </div>
    </Modal>
  );
};
