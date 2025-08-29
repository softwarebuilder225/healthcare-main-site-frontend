import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import Spin from "@/components/ui/Spin";

export const EditSiteLocationModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentLocation,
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
    country: string
  ) => Promise<void>;
  currentLocation: {
    address?: string;
    address2?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setAddressLine1(currentLocation.address || "");
      setAddressLine2(currentLocation.address2 || "");
      setCity(currentLocation.city || "");
      setState(currentLocation.state || "");
      setZipCode(currentLocation.zip || "");
      setCountry(currentLocation.country || "");
    }
  }, [isOpen, currentLocation]);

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
        country.trim()
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to update location",
      });
    }
  };

  const isFormValid =
    addressLine1.trim() &&
    city.trim() &&
    state.trim() &&
    zipCode.trim() &&
    country.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Site Location</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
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

            {/* Geocoder Search */}
            <div className="mb-4">
              <div className="flex items-center mb-1 h-6">
                <label className="block text-sm font-gray-700">
                  Address Search
                </label>
                <span className="text-gray-500 ml-1">(Optional)</span>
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
            title={"Save"}
            variant="primary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
