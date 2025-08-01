import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

import GeocoderSearchbox from "@/components/SharedComponent/GeocoderSearchbox";
import {
  RegisterSiteRequest,
  RegisterSiteRequestForm,
} from "@/types/managed_sites/site_register";

// Initialize the countries library
countries.registerLocale(en);

// Validation schema
const registerSiteRequestSchema = Yup.object({
  contact_name: Yup.string().required(),
  contact_email: Yup.string().required(),
  contact_phone: Yup.string().default(""),
  role: Yup.string().default(""),
  site_name: Yup.string().required(),
  site_address: Yup.string().required(),
  site_city: Yup.string().required(),
  site_state: Yup.string().required(),
  site_zip_code: Yup.string().required(),
  site_country: Yup.string().required(),
  site_latitude: Yup.number().required(),
  site_longitude: Yup.number().required(),
});

type registerSiteRequestFormValues = Yup.InferType<
  typeof registerSiteRequestSchema
>;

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
  onSave: (data: RegisterSiteRequestForm) => Promise<void>;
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
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<registerSiteRequestFormValues>({
    resolver: yupResolver(registerSiteRequestSchema),
    defaultValues: {
      contact_name: "",
      contact_email: "",
      contact_phone: "",
      role: "",
      site_name: "",
      site_address: "",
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
          country: { name: site_country } = {},
          place: { name: site_city } = {},
          region: { name: site_state } = {},
          postcode: { name: zip_code } = {},
        } = {},
        name: site_address = "",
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
      setValue("site_zip_code", zip_code);
      setValue("site_country", site_country);
      setValue("site_address", site_address);

      clearMessage();
    } catch (error) {
      console.error("Error parsing geocoder result:", error);
      setMessage("Error parsing address. Please fill in the fields manually.");
      setMessageType("error");
    }
  };

  const onSubmit = async (data: registerSiteRequestFormValues) => {
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: RegisterSiteRequestForm = {
        contact_name: data.contact_name,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone,
        role: data.role,
        site_name: data.site_name,
        site_address: data.site_address,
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

      let errorMessage = `Failed to register site request. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your site registration information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage =
            "A site registration request with this information already exists.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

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
  const submitButtonText = "Submit Request";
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
            className="space-y-6"
          >
            {/* Contact Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                {`Contact Information`}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-1">
                  <TextField
                    label="Contact Name"
                    fullWidth
                    required
                    error={!!errors.contact_name}
                    helperText={errors.contact_name?.message}
                    placeholder="Enter contact name"
                    disabled={loading}
                    {...register("contact_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("contact_name").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Contact Email"
                    fullWidth
                    required
                    type="email"
                    error={!!errors.contact_email}
                    helperText={errors.contact_email?.message}
                    placeholder="Enter contact email"
                    disabled={loading}
                    {...register("contact_email")}
                    onChange={(e) => {
                      clearMessage();
                      register("contact_email").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Contact Phone"
                    fullWidth
                    error={!!errors.contact_phone}
                    helperText={errors.contact_phone?.message}
                    placeholder="Enter contact name"
                    disabled={loading}
                    {...register("contact_phone")}
                    onChange={(e) => {
                      clearMessage();
                      register("contact_phone").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-1">
                  <TextField
                    label="Role"
                    fullWidth
                    required
                    error={!!errors.role}
                    helperText={errors.role?.message}
                    placeholder="Enter role"
                    disabled={loading}
                    {...register("role")}
                    onChange={(e) => {
                      clearMessage();
                      register("role").onChange(e);
                    }}
                  />
                </div>
              </div>
            </MainCard>

            {/* Site Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Site Information</div>
              {/* Geocoder Search */}
              <div className="mb-6">
                <GeocoderSearchbox
                  className="w-full"
                  placeholder="Search by address, city, or Zip Code"
                  style={{
                    height: 58,
                    borderRadius: 32,
                    paddingRight: 12,
                    paddingLeft: 24,
                    gap: 12,
                    fontSize: 16,
                    position: "relative",
                    zIndex: 10,
                  }}
                  onSelect={handleGeocoderSelect}
                />
              </div>

              <div className="grid grid-cols-1 gap-6">
                {/* Address Fields - Readonly */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-1">
                    <TextField
                      label="Site Name"
                      fullWidth
                      required
                      error={!!errors.site_name}
                      helperText={errors.site_name?.message}
                      placeholder="Enter site name"
                      disabled={loading}
                      {...register("site_name")}
                      onChange={(e) => {
                        clearMessage();
                        register("site_name").onChange(e);
                      }}
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Address"
                      fullWidth
                      required
                      error={!!errors.site_address}
                      helperText={errors.site_address?.message}
                      placeholder="Select an address using the search box above"
                      disabled={loading}
                      {...register("site_address")}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="City"
                      fullWidth
                      required
                      readOnly
                      error={!!errors.site_city}
                      helperText={errors.site_city?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_city")}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="State"
                      fullWidth
                      required
                      readOnly
                      error={!!errors.site_state}
                      helperText={errors.site_state?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_state")}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Zip Code"
                      fullWidth
                      required
                      readOnly
                      error={!!errors.site_zip_code}
                      helperText={errors.site_zip_code?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_zip_code")}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Country"
                      fullWidth
                      required
                      readOnly
                      error={!!errors.site_country}
                      helperText={errors.site_country?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_country")}
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                {/* Coordinates - Hidden but required for validation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-1">
                    <TextField
                      label="Latitude"
                      fullWidth
                      required
                      readOnly
                      type="number"
                      step="any"
                      error={!!errors.site_latitude}
                      helperText={errors.site_latitude?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_latitude")}
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <TextField
                      label="Longitude"
                      fullWidth
                      required
                      readOnly
                      type="number"
                      step="any"
                      error={!!errors.site_longitude}
                      helperText={errors.site_longitude?.message}
                      placeholder="Auto-filled from address search"
                      disabled={loading}
                      {...register("site_longitude")}
                      className="bg-gray-50"
                    />
                  </div>
                </div>
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer with Submit Buttons */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t bg-gray-50">
          <Button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2"
            title="Close without saving"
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
