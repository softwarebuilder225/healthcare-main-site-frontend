import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

// Map imports for coordinate display
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Simple Map Component for Site Location
const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  title?: string;
}> = ({ latitude, longitude, siteName, title }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || !latitude || !longitude) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Create map instance
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude, latitude],
      zoom: 12,
      attributionControl: false,
    });

    // Add navigation control
    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add marker
    markerRef.current = new mapboxgl.Marker({
      color: "#0E82FF",
      scale: 1.2,
    })
      .setLngLat([longitude, latitude])
      .addTo(mapRef.current);

    // Add popup if site name is provided
    if (siteName) {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<h3 class="font-semibold text-sm">${siteName}</h3>`
      );

      markerRef.current.setPopup(popup);
    }

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude, siteName]);

  if (!latitude || !longitude) {
    return (
      <div className="w-full h-[200px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500 text-sm">Location not available</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {title && (
        <h4 className="font-semibold text-gray-900 mb-2 text-center">
          {title}
        </h4>
      )}
      <div className="w-full h-[200px] rounded-lg overflow-hidden border border-gray-200">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>
    </div>
  );
};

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
  }, [isOpen]);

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
          <div className="space-y-6">
            {/* Coordinate Comparison */}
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
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-900"></th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                      <Link
                        href={`/s/${site?.profile_id}`}
                        className="text-[#1677FF] hover:underline cursor-pointer font-medium"
                        target="_blank"
                      >
                        Child Site
                      </Link>
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                      <Link
                        href={`/s/${site.merge_info?.target_profile_id}`}
                        className="text-[#1677FF] hover:underline cursor-pointer font-medium"
                        target="_blank"
                      >
                        Parent Site
                      </Link>
                    </th>
                  </tr>
                </thead>
                <tbody className=" border border-gray-200 divide-y divide-gray-200">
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
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 border-r border-gray-200 bg-gray-50">
                        {row.key}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm border-r border-gray-200 ${
                          isDifferent(row.child, row.parent)
                            ? "bg-yellow-50 text-yellow-800 font-medium"
                            : "text-gray-700"
                        }`}
                      >
                        {row.child || "N/A"}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm ${
                          isDifferent(row.child, row.parent)
                            ? "bg-blue-50 text-blue-800 font-medium"
                            : "text-gray-700"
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
            <div ref={rejectionFormRef} className="mb-6">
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
