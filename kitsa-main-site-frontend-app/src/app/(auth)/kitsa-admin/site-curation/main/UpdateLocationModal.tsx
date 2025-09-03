import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import Spin from "@/components/ui/Spin";

export const UpdateLocationModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentLocation,
  kitsaId,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    addressLine1: string,
    addressLine2: string,
    city: string,
    state: string,
    zipCode: string,
    country: string,
    reason: string
  ) => Promise<void>;
  currentLocation: {
    address?: string;
    address2?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  kitsaId: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmKitsaId, setConfirmKitsaId] = useState("");
  const [reason, setReason] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const [isAddressAutoFilled, setIsAddressAutoFilled] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setConfirmKitsaId("");
      setReason("");
      setAddressLine1("");
      setAddressLine2("");
      setCity("");
      setState("");
      setZipCode("");
      setCountry("");
      setIsAddressAutoFilled(false);
    }
  }, [isOpen]);

  // Handle geocoder selection
  const handleGeocoderSelect = (result: any) => {
    console.log("Selected geocoder result:", result);

    const {
      properties: {
        context: {
          country: { name: site_country = "" } = {},
          place: { name: site_city = "" } = {},
          region: { name: site_state = "" } = {},
          postcode: { name: post_code = "" } = {},
        } = {},
        zipcode: zip = "",
      } = {},
    } = result;

    try {
      setCity(site_city);
      setState(site_state);
      setZipCode(zip || post_code);
      setCountry(site_country);
      setIsAddressAutoFilled(true); // Mark as auto-filled

      // Clear any existing error messages
      setMessage(null);
    } catch (error) {
      console.error("Error parsing geocoder result:", error);
      setMessage({
        type: "error",
        text: "Error parsing address. Please fill in the fields manually.",
      });
    }
  };

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm(
        addressLine1.trim(),
        addressLine2.trim(),
        city.trim(),
        state.trim(),
        zipCode.trim(),
        country.trim(),
        reason.trim()
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to update location",
      });
    }
  };

  const isKitsaIdConfirmed =
    confirmKitsaId.trim().toLowerCase() === kitsaId.trim().toLowerCase();
  const isFormValid =
    isKitsaIdConfirmed &&
    addressLine1.trim() &&
    city.trim() &&
    state.trim() &&
    zipCode.trim() &&
    country.trim() &&
    reason.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Update Location</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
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

          <div className="text-center">
            <p className="text-sm text-gray-500 mb-2">
              You are about to update the location for{" "}
              <span className="font-semibold">"{kitsaId}"</span>.
            </p>

            {/* Current Location Display */}
            <div className="mb-4 p-3 bg-gray-50 rounded border">
              <p className="text-sm text-gray-600 mb-1">Current location:</p>
              <p className="text-sm font-medium text-gray-800">
                {[
                  currentLocation.address,
                  currentLocation.address2,
                  currentLocation.city,
                  currentLocation.state,
                  currentLocation.zip,
                  currentLocation.country,
                ]
                  .filter(Boolean)
                  .join(", ") || "No location data available"}
              </p>
            </div>

            {/* Reason Field */}
            <div className="mb-4">
              <TextField
                label="Reason"
                placeholder="Please provide the reason for updating the location"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={loading}
                className="w-full"
                required
                error={!reason.trim() && message?.type === "error"}
                helperText={
                  !reason.trim() && message?.type === "error"
                    ? "Reason is required"
                    : ""
                }
              />
            </div>

            {/* Geocoder Search */}
            <div className="mb-4">
              <div className="flex items-center mb-1 h-6">
                <label className="block text-sm text-gray-700">
                  Address Search
                </label>
                <span className="text-red-600 ml-1" aria-label="required">
                  *
                </span>
              </div>
              <GeocoderSearchbox
                className="w-full"
                placeholder="Search by address, city, or Zip Code"
                style={{
                  height: 40,
                  borderRadius: 32,
                  paddingRight: 28,
                  paddingLeft: 12,
                  gap: 12,
                  fontSize: 14,
                  position: "relative",
                  zIndex: 10,
                }}
                onSelect={handleGeocoderSelect}
                closeOnSelect={true}
              />
              <p className="text-xs text-gray-500 mt-1">
                Start typing your address to auto-fill the location fields below
              </p>
            </div>

            {/* Address Line 1 */}
            {/* Address Line 1 and 2 in one row */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <TextField
                  label="Address Line 1"
                  placeholder="Enter street address"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  disabled={loading}
                  className="w-full"
                  required
                  error={!addressLine1.trim() && message?.type === "error"}
                  helperText={
                    !addressLine1.trim() && message?.type === "error"
                      ? "Address Line 1 is required"
                      : ""
                  }
                />
              </div>
              <div>
                <TextField
                  label="Address Line 2 (Optional)"
                  placeholder="Enter apartment, suite, etc."
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>
            </div>

            {/* City and State in one row */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <TextField
                  label="City"
                  placeholder="Auto-filled from address search"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={loading || isAddressAutoFilled}
                  className="w-full"
                  required
                  error={!city.trim() && message?.type === "error"}
                  helperText={
                    !city.trim() && message?.type === "error"
                      ? "City is required"
                      : ""
                  }
                />
              </div>
              <div>
                <TextField
                  label="State"
                  placeholder="Auto-filled from address search"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  disabled={loading || isAddressAutoFilled}
                  className="w-full"
                  required
                  error={!state.trim() && message?.type === "error"}
                  helperText={
                    !state.trim() && message?.type === "error"
                      ? "State is required"
                      : ""
                  }
                />
              </div>
            </div>

            {/* Zip Code and Country in one row */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <TextField
                  label="Zip Code"
                  placeholder="Auto-filled from address search"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  disabled={loading || isAddressAutoFilled}
                  className="w-full"
                  required
                  error={!zipCode.trim() && message?.type === "error"}
                  helperText={
                    !zipCode.trim() && message?.type === "error"
                      ? "Zip Code is required"
                      : ""
                  }
                />
              </div>
              <div>
                <TextField
                  label="Country"
                  placeholder="Auto-filled from address search"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={loading || isAddressAutoFilled}
                  className="w-full"
                  required
                  error={!country.trim() && message?.type === "error"}
                  helperText={
                    !country.trim() && message?.type === "error"
                      ? "Country is required"
                      : ""
                  }
                />
              </div>
            </div>

            {/* Kitsa ID Confirmation Field */}
            <div className="mb-4">
              <TextField
                label=""
                placeholder="Please confirm the old kitsa id to update"
                value={confirmKitsaId}
                onChange={(e) => setConfirmKitsaId(e.target.value)}
                disabled={loading}
                className="w-full"
              />
            </div>

            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Updating location, please wait...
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
            disabled={loading}
          />
          <Button
            title={"Update Location"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
