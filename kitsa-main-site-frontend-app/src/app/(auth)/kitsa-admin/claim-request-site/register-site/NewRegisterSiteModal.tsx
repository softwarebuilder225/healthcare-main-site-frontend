import React, { useEffect, useState, useRef, useCallback } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

import GeocoderSearchbox from "@/components/ui/GeocoderSearchbox";
import { CreateSiteForm } from "@/types/managed_sites/site_register";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Initialize the countries library
countries.registerLocale(en);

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

// Validation schema
const registerSiteRequestSchema = Yup.object({
  site_name: Yup.string().required("Site name is required"),
  site_address: Yup.string().required("Site address is required"),
  site_address_line2: Yup.string().optional().default(""),
  site_city: Yup.string().required("City is required"),
  site_state: Yup.string().required("State is required"),
  site_zip_code: Yup.string().required("Zip code is required"),
  site_country: Yup.string().required("Country is required"),
  site_latitude: Yup.number()
    .required("Latitude is required")
    .test(
      "valid-latitude",
      "Latitude must be between -90 and 90 degrees",
      (value) => value !== undefined && isValidLatitude(value)
    ),
  site_longitude: Yup.number()
    .required("Longitude is required")
    .test(
      "valid-longitude",
      "Longitude must be between -180 and 180 degrees",
      (value) => value !== undefined && isValidLongitude(value)
    ),
});

type CreateSiteFormValues = Yup.InferType<typeof registerSiteRequestSchema>;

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

// Add/Edit Organization Modal Component
export default function NewSiteRegistrationModal({
  isOpen,
  onClose,
  loading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  onSave: (data: CreateSiteForm) => Promise<void>;
}) {
  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<CreateSiteFormValues>({
    resolver: yupResolver(registerSiteRequestSchema),
    defaultValues: {
      site_name: "",
      site_address: "",
      site_address_line2: "",
      site_city: "",
      site_state: "",
      site_zip_code: "",
      site_country: "",
      site_latitude: 0,
      site_longitude: 0,
    },
  });

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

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
        zipcode: zip_code = "",
      } = {},
    } = result;

    try {
      // Extract coordinates from center [lng, lat]
      if (coordinates && Array.isArray(coordinates)) {
        setValue("site_longitude", coordinates[0]);
        setValue("site_latitude", coordinates[1]);
      }

      setValue("site_city", site_city);
      setValue("site_state", site_state);
      setValue("site_zip_code", zip_code || post_code);
      setValue("site_country", site_country);

      // Clear any existing error messages and form errors
      clearMessage();
      clearErrors([
        "site_city",
        "site_state",
        "site_zip_code",
        "site_country",
        "site_latitude",
        "site_longitude",
      ]);
    } catch (error) {
      console.error("Error parsing geocoder result:", error);
      setMessage("Error parsing address. Please fill in the fields manually.");
      setMessageType("error");
    }
  };

  // Handle map click to update coordinates
  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      setValue("site_latitude", lat);
      setValue("site_longitude", lng);
    },
    [setValue]
  );

  const onSubmit = async (data: CreateSiteFormValues) => {
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: CreateSiteForm = {
        site_name: data.site_name,
        site_address: data.site_address,
        site_address_line2: data.site_address_line2 || "",
        site_city: data.site_city,
        site_state: data.site_state,
        site_zip_code: data.site_zip_code,
        site_country: data.site_country,
        site_latitude: data.site_latitude,
        site_longitude: data.site_longitude,
      };

      await onSave(formData);

      clearErrors();
      reset(); // Reset form after successful submission
      onClose();
    } catch (error) {
      console.error(`Error: `, error);

      let errorMessage =
        (error instanceof Error && error.message) ||
        `Failed to register site request. Please try again.`;

      setMessage(errorMessage);
      setMessageType("error");
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleClose = () => {
    clearErrors();
    clearMessage();
    reset();
    onClose();
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "", // Add empty string case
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

  if (!isOpen) return null;

  const modalTitle = "Register new Site";
  const submitButtonText = "Submit";
  const loadingText = "Submitting...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{modalTitle}</h2>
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

          <form
            onSubmit={handleSubmit(onSubmit, onFormError)}
            className="space-y-2"
          >
            {/* Site Information */}
            <p className="text-sm text-[#6B7280] dark:text-gray-300 mt-1">
              Please provide your Site Name and Address.
            </p>

            <div className="grid grid-cols-1 mb-4">
              <div className="col-span-1">
                <TextField
                  label="Site Name"
                  id="site_name"
                  placeholder="Enter your site/facility name"
                  required
                  error={!!errors.site_name}
                  helperText={errors.site_name?.message}
                  disabled={loading}
                  {...register("site_name")}
                  onChange={(e) => {
                    clearMessage();
                    register("site_name").onChange(e);
                  }}
                />
              </div>
            </div>

            {/* Geocoder Search - Only show after site name is entered */}
            {watch("site_name") && (
              <div className="mb-4">
                <div className="flex items-center mb-1 h-6">
                  <label className="block text-sm text-link-100">
                    Site Address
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
                  Start typing your address to auto-fill the location fields
                  below
                </p>
                {/* Only show error when there are validation errors */}
                {(!watch("site_city") ||
                  !watch("site_state") ||
                  !watch("site_zip_code")) &&
                  errors.site_address && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.site_address.message}
                    </p>
                  )}
              </div>
            )}

            {/* Address Details and Map - Only show after address is selected */}
            {watch("site_city") &&
              watch("site_state") &&
              watch("site_zip_code") && (
                <div className="flex flex-col gap-4">
                  {/* Address Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Address (Line 1)"
                        id="site_address"
                        placeholder="Enter your street address"
                        required
                        error={!!errors.site_address}
                        helperText={errors.site_address?.message}
                        disabled={loading}
                        {...register("site_address")}
                        onChange={(e) => {
                          clearMessage();
                          register("site_address").onChange(e);
                        }}
                      />
                    </div>
                    <div>
                      <TextField
                        label="Address (Line 2)"
                        id="site_address_line2"
                        placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
                        disabled={loading}
                        {...register("site_address_line2")}
                        onChange={(e) => {
                          clearMessage();
                          register("site_address_line2").onChange(e);
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="col-span-1">
                      {/* Address Display - Only show when city, state, zip are available */}
                      {watch("site_city") &&
                        watch("site_state") &&
                        watch("site_zip_code") && (
                          <div className="bg-green-50 p-3 rounded">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm text-green-800 dark:text-white">
                                Please Verify Complete Address:
                              </span>
                              <span className="text-base font-medium text-green-700 dark:text-white">
                                {[
                                  watch("site_address"),
                                  watch("site_city"),
                                  watch("site_state"),
                                  watch("site_zip_code"),
                                  watch("site_country"),
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                  {/* Site Location Map */}
                  <div>
                    <div className="flex items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Click on map to select coordinates
                      </label>
                    </div>
                    <SiteLocationMap
                      latitude={watch("site_latitude")}
                      longitude={watch("site_longitude")}
                      siteName={watch("site_name")}
                      onMapClick={handleMapClick}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Click anywhere on the map to set new coordinates, or enter
                      them manually below
                    </p>
                  </div>
                  {/* Coordinates Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <TextField
                        label="Latitude"
                        placeholder="Click on map or enter manually (-90 to 90)"
                        value={watch("site_latitude")?.toString() || ""}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value) || 0;
                          setValue("site_latitude", value);
                        }}
                        type="number"
                        step="any"
                        min="-90"
                        max="90"
                        disabled={loading}
                        className="w-full"
                        required
                        error={
                          (watch("site_latitude") !== undefined &&
                            !isValidLatitude(watch("site_latitude"))) ||
                          (errors.site_latitude && !!errors.site_latitude)
                        }
                        helperText={
                          watch("site_latitude") !== undefined &&
                          !isValidLatitude(watch("site_latitude"))
                            ? "Latitude must be between -90 and 90 degrees"
                            : errors.site_latitude?.message || ""
                        }
                      />
                    </div>
                    <div>
                      <TextField
                        label="Longitude"
                        placeholder="Click on map or enter manually (-180 to 180)"
                        value={watch("site_longitude")?.toString() || ""}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value) || 0;
                          setValue("site_longitude", value);
                        }}
                        type="number"
                        step="any"
                        min="-180"
                        max="180"
                        disabled={loading}
                        className="w-full"
                        required
                        error={
                          (watch("site_longitude") !== undefined &&
                            !isValidLongitude(watch("site_longitude"))) ||
                          (errors.site_longitude && !!errors.site_longitude)
                        }
                        helperText={
                          watch("site_longitude") !== undefined &&
                          !isValidLongitude(watch("site_longitude"))
                            ? "Longitude must be between -180 and 180 degrees"
                            : errors.site_longitude?.message || ""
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
                value={watch("site_city") || ""}
                onChange={(e) => setValue("site_city", e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="State"
                value={watch("site_state") || ""}
                onChange={(e) => setValue("site_state", e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="Zip Code"
                value={watch("site_zip_code") || ""}
                onChange={(e) => setValue("site_zip_code", e.target.value)}
                disabled={true}
                className="w-full"
              />
              <TextField
                label="Country"
                value={watch("site_country") || ""}
                onChange={(e) => setValue("site_country", e.target.value)}
                disabled={true}
                className="w-full"
              />
            </div>
          </form>
        </div>

        {/* Modal Footer with Submit Buttons */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t bg-gray-50">
          <Button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2"
            title="Cancel"
          />
          <Button
            type="submit"
            variant="primary"
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || !isDirty}
            className="px-6 py-2"
            title={loading ? loadingText : submitButtonText}
          />
        </div>
      </div>
    </div>
  );
}
