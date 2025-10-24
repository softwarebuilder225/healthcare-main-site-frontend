import React, { useState, useEffect, useRef, useCallback } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import Spin from "@/components/ui/Spin";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Helper function to validate coordinates
const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};

// Helper function to validate latitude
const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};

// Helper function to validate longitude
const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
};

// Simple Map Component for Site Location
const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onMapClick?: (lat: number, lng: number) => void;
}> = ({ latitude, longitude, siteName, onMapClick }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  // Validate coordinates
  const validLatitude = latitude && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude && isValidLongitude(longitude) ? longitude : null;

  // Initialize map when valid coordinates are available
  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Create map instance only if it doesn't exist
    if (!mapRef.current) {
      try {
        mapRef.current = new mapboxgl.Map({
          container: mapContainerRef.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center: [validLongitude, validLatitude],
          zoom: 12,
          attributionControl: false,
        });

        // Add navigation control
        mapRef.current.addControl(
          new mapboxgl.NavigationControl(),
          "top-right"
        );

        // Handle map clicks to update coordinates
        if (onMapClick) {
          mapRef.current.on("click", (e) => {
            const { lng, lat } = e.lngLat;
            onMapClick(lat, lng);

            // Update marker position immediately
            if (markerRef.current) {
              markerRef.current.setLngLat([lng, lat]);
            } else if (mapRef.current) {
              // Create new marker if it doesn't exist
              markerRef.current = new mapboxgl.Marker({
                color: "#FF5722",
                scale: 1.2,
              })
                .setLngLat([lng, lat])
                .addTo(mapRef.current);
            }
          });
        }
      } catch (error) {
        console.error("Error initializing map:", error);
        return;
      }
    }

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [validLatitude, validLongitude]); // Depend on valid coordinates

  // Add marker after map is created
  useEffect(() => {
    if (!mapRef.current || !validLatitude || !validLongitude) return;

    try {
      // Create marker if it doesn't exist
      if (!markerRef.current) {
        markerRef.current = new mapboxgl.Marker({
          color: "#0E82FF",
          scale: 1.2,
        })
          .setLngLat([validLongitude, validLatitude])
          .addTo(mapRef.current);

        // Add popup if site name is provided
        if (siteName) {
          const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<h3 class="font-semibold text-sm">${siteName}</h3>`
          );
          markerRef.current.setPopup(popup);
        }
      } else {
        // Update existing marker position
        markerRef.current.setLngLat([validLongitude, validLatitude]);
      }
    } catch (error) {
      console.error("Error updating marker position:", error);
    }
  }, [validLatitude, validLongitude, siteName]);

  if (!validLatitude || !validLongitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500 text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please enter valid latitude (-90 to 90) and longitude (-180 to 180)"
            : "Location not available"}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200">
      <div
        key={`${validLatitude}-${validLongitude}`}
        ref={mapContainerRef}
        className="w-full h-full"
      />
    </div>
  );
};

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
    latitude: number,
    longitude: number,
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

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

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

      setLatitude("");
      setLongitude("");
    }
  }, [isOpen]);

  // Handle geocoder selection
  const handleGeocoderSelect = (result: any) => {
    console.log("Selected geocoder result:", result);

    const {
      geometry: { coordinates = null } = {},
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
      // Extract coordinates from center [lng, lat]
      if (coordinates && Array.isArray(coordinates)) {
        setLongitude(coordinates[0].toString());
        setLatitude(coordinates[1].toString());
      }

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

  // Handle map click to update coordinates
  const handleMapClick = useCallback((lat: number, lng: number) => {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  }, []);

  // Handle coordinate input changes with validation
  const handleLatitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLatitude(value);

    // Clear any existing error messages when user starts typing
    if (message?.type === "error") {
      setMessage(null);
    }
  };

  const handleLongitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLongitude(value);

    // Clear any existing error messages when user starts typing
    if (message?.type === "error") {
      setMessage(null);
    }
  };

  const handleConfirm = async () => {
    setMessage(null);

    // Validate coordinates before proceeding
    const latValue = parseFloat(latitude.trim());
    const lngValue = parseFloat(longitude.trim());

    if (!isValidLatitude(latValue)) {
      setMessage({
        type: "error",
        text: "Please enter a valid latitude between -90 and 90 degrees",
      });
      return;
    }

    if (!isValidLongitude(lngValue)) {
      setMessage({
        type: "error",
        text: "Please enter a valid longitude between -180 and 180 degrees",
      });
      return;
    }

    try {
      await onConfirm(
        addressLine1.trim(),
        addressLine2.trim(),
        city.trim(),
        state.trim(),
        zipCode.trim(),
        country.trim(),
        latValue,
        lngValue,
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
    latitude.trim() &&
    longitude.trim() &&
    isValidLatitude(parseFloat(latitude.trim())) &&
    isValidLongitude(parseFloat(longitude.trim())) &&
    reason.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-lg max-w-5xl w-full max-h-[95vh] flex flex-col"
        style={{ overflow: "visible", position: "relative" }}
      >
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
        <div
          className="p-6 flex-1"
          style={{
            overflowY: "auto",
            overflowX: "visible",
            position: "relative",
          }}
        >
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

            {/* Geocoder Search */}
            <div
              className="mb-4"
              style={{
                zIndex: 9999,
                position: "relative",
                isolation: "isolate",
              }}
            >
              <div className="flex items-center mb-1 h-6">
                <label className="block text-sm text-gray-700">
                  Address Search
                </label>
                <span className="text-red-600 ml-1" aria-label="required">
                  *
                </span>
              </div>
              <div
                className="relative"
                style={{
                  zIndex: 9999,
                  isolation: "isolate",
                }}
              >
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
                    zIndex: 9999,
                  }}
                  onSelect={handleGeocoderSelect}
                  closeOnSelect={true}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Start typing your address to auto-fill the location fields below
              </p>
            </div>

            {/* Address Details - Only show after address is selected */}
            {city && state && zipCode && (
              <div className="flex flex-col gap-4 mb-4">
                {/* Address Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Street address (Line 1)"
                      placeholder="Enter your street address"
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
                <div>
                  {/* Address Display - Only show when city, state, zip are available */}
                  {city && state && zipCode && (
                    <div className="bg-green-50 p-3 rounded">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-green-800 dark:text-white">
                          Please Verify Complete Address:
                        </span>
                        <span className="text-base font-medium text-green-700 dark:text-white">
                          {[
                            addressLine1,
                            addressLine2,
                            city,
                            state,
                            zipCode,
                            country,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {/* Site Location Map */}
                {latitude &&
                  longitude &&
                  !isNaN(parseFloat(latitude)) &&
                  !isNaN(parseFloat(longitude)) && (
                    <div>
                      <div className="flex items-center mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Click on map to select coordinates
                        </label>
                      </div>
                      <SiteLocationMap
                        latitude={parseFloat(latitude)}
                        longitude={parseFloat(longitude)}
                        siteName={kitsaId}
                        onMapClick={handleMapClick}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Click anywhere on the map to set new coordinates, or
                        enter them manually below
                      </p>
                    </div>
                  )}
                {/* Coordinates Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Latitude"
                      placeholder="Click on map or enter manually (-90 to 90)"
                      value={latitude}
                      onChange={handleLatitudeChange}
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      disabled={loading}
                      className="w-full"
                      required
                      error={
                        (latitude.trim() &&
                          !isValidLatitude(parseFloat(latitude.trim()))) ||
                        (!latitude.trim() && message?.type === "error")
                      }
                      helperText={
                        latitude.trim() &&
                        !isValidLatitude(parseFloat(latitude.trim()))
                          ? "Latitude must be between -90 and 90 degrees"
                          : !latitude.trim() && message?.type === "error"
                          ? "Latitude is required"
                          : ""
                      }
                    />
                  </div>
                  <div>
                    <TextField
                      label="Longitude"
                      placeholder="Click on map or enter manually (-180 to 180)"
                      value={longitude}
                      onChange={handleLongitudeChange}
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      disabled={loading}
                      className="w-full"
                      required
                      error={
                        (longitude.trim() &&
                          !isValidLongitude(parseFloat(longitude.trim()))) ||
                        (!longitude.trim() && message?.type === "error")
                      }
                      helperText={
                        longitude.trim() &&
                        !isValidLongitude(parseFloat(longitude.trim()))
                          ? "Longitude must be between -180 and 180 degrees"
                          : !longitude.trim() && message?.type === "error"
                          ? "Longitude is required"
                          : ""
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Hidden fields for city, state, zip, country */}
            <div className="hidden">
              <TextField
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="Zip Code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                disabled={true}
                className="w-full"
              />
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
            variant="secondary"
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
