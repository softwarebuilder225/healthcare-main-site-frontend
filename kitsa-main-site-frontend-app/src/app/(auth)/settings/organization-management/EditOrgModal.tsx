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
import Spin from "@/components/ui/Spin";
import { useAuth } from "@/components/Contexts/AuthContext";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";
import { OrganizationUpdateFormDataSchema } from "@/app/api/org";

// Initialize the countries library
countries.registerLocale(en);

type OrganizationFormValues = Yup.InferType<typeof OrganizationUpdateFormDataSchema>;

// Edit Modal Component
export default function EditOrganizationModal({
  isOpen,
  onClose,
  organization,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  organization: OrganizationData | null;
  onSave: (data: OrganizationFormData) => Promise<void>;
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<OrganizationFormValues>({
    resolver: yupResolver(OrganizationUpdateFormDataSchema),
    defaultValues: {
      name: "",
      website: "",
      phone: "",
      email: "",
      description: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
      org_type: "",
      user_id: "",
      org_uq_id: ""
    },
  });

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Populate form when organization changes
  useEffect(() => {
    if (organization) {
      reset({
        name: organization.name || "",
        website: organization.website || "",
        phone: organization.contact?.phone || "",
        email: organization.contact?.email || "",
        description: organization.description || "",
        address1: organization.address?.address1 || "",
        address2: organization.address?.address2 || "",
        city: organization.address?.city || "",
        state: organization.address?.state || "",
        postal_code: organization.address?.postal_code || "",
        country: organization.address?.country || "",
        org_type: organization.org_type || "",
        org_uq_id: organization.org_uq_id || "",
        user_id: user?.id || ""
      });
      clearMessage(); // Clear any previous messages
    }
  }, [organization, user?.id, reset]);

  const onSubmit = async (data: OrganizationFormValues) => {
    // Clear any existing messages
    setMessage("");
    setMessageType("");
    setLoading(true);

    try {
      // Convert form data to the expected format
      const formData: OrganizationFormData = {
        name: data.name,
        website: data.website || "",
        phone: data.phone || "",
        email: data.email || "",
        description: data.description || "",
        address1: data.address1 || "",
        address2: data.address2 || "",
        city: data.city || "",
        state: data.state || "",
        postal_code: data.postal_code || "",
        country: data.country || "",
        org_type: data.org_type,
        user_id: data.user_id,
        org_uq_id: data.org_uq_id
      };

      await onSave(formData);

      setMessage("Organization updated successfully!");
      setMessageType('success');

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        onClose();
      }, 3000);
    } catch (error: any) {
      console.error("Error saving organization:", error);

      let errorMessage = "Failed to update organization. Please try again.";

      if (error?.message) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check your information and try again.";
        } else {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    clearMessage();
    clearErrors();
    onClose();
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage(); // Clear any existing messages when user starts typing
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "" // Add empty string case
    };

    return (
      <div className={`mb-4 sm:mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-8">
          {message}
        </div>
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Organization</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        <div
          className="p-6 overflow-y-auto"
          style={{
            maxHeight: 'calc(90vh - 140px)',
            // Ensure select dropdowns can escape this container
            position: 'relative',
            zIndex: 1
          }}
        >
          {/* Message display */}
          {renderMessage()}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Organization Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Organization Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Organization Name"
                    fullWidth
                    maxLength={150}
                    required
                    disabled={loading}
                    placeholder="Enter organization name"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    onChange={(e) => {
                      handleInputChange();
                      register("name").onChange(e);
                    }}
                  />
                </div>

                <TextField
                  label="Website"
                  fullWidth
                  maxLength={250}
                  disabled={loading}
                  placeholder="https://example.com"
                  error={!!errors.website}
                  helperText={errors.website?.message}
                  {...register("website")}
                  onChange={(e) => {
                    handleInputChange();
                    register("website").onChange(e);
                  }}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.org_type ? 'border-red-500' : 'border-gray-300'
                      }`}
                    required={true}
                    disabled={loading}
                    {...register("org_type")}
                    onChange={(e) => {
                      handleInputChange();
                      register("org_type").onChange(e);
                    }}
                  >
                    <option value="">Select Type</option>
                    {ORGANIZATION_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {errors.org_type && (
                    <p className="mt-1 text-sm text-red-600">{errors.org_type.message}</p>
                  )}
                </div>

                <TextField
                  label="Phone"
                  fullWidth
                  maxLength={17}
                  disabled={loading}
                  placeholder="Enter phone number"
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                  {...register("phone")}
                  onChange={(e) => {
                    handleInputChange();
                    register("phone").onChange(e);
                  }}
                />

                <TextField
                  label="Email"
                  fullWidth
                  type="email"
                  maxLength={250}
                  disabled={loading}
                  placeholder="contact@organization.com"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  {...register("email")}
                  onChange={(e) => {
                    handleInputChange();
                    register("email").onChange(e);
                  }}
                />

                <div className="col-span-2">
                  <TextField
                    label="Description"
                    fullWidth
                    maxLength={300}
                    disabled={loading}
                    placeholder="Brief description of the organization"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    {...register("description")}
                    onChange={(e) => {
                      handleInputChange();
                      register("description").onChange(e);
                    }}
                  />
                </div>
              </div>
            </MainCard>

            {/* Address Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Address Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Address Line 1"
                    fullWidth
                    maxLength={150}
                    disabled={loading}
                    placeholder="Street address, P.O. box, company name"
                    error={!!errors.address1}
                    helperText={errors.address1?.message}
                    {...register("address1")}
                    onChange={(e) => {
                      handleInputChange();
                      register("address1").onChange(e);
                    }}
                  />
                </div>

                <div className="col-span-2">
                  <TextField
                    label="Address Line 2"
                    fullWidth
                    maxLength={150}
                    disabled={loading}
                    placeholder="Apartment, suite, unit, building, floor, etc."
                    error={!!errors.address2}
                    helperText={errors.address2?.message}
                    {...register("address2")}
                    onChange={(e) => {
                      handleInputChange();
                      register("address2").onChange(e);
                    }}
                  />
                </div>

                <TextField
                  label="City"
                  fullWidth
                  maxLength={50}
                  disabled={loading}
                  placeholder="City"
                  error={!!errors.city}
                  helperText={errors.city?.message}
                  {...register("city")}
                  onChange={(e) => {
                    handleInputChange();
                    register("city").onChange(e);
                  }}
                />

                <TextField
                  label="State"
                  fullWidth
                  maxLength={50}
                  disabled={loading}
                  placeholder="State or Province"
                  error={!!errors.state}
                  helperText={errors.state?.message}
                  {...register("state")}
                  onChange={(e) => {
                    handleInputChange();
                    register("state").onChange(e);
                  }}
                />

                <TextField
                  label="Postal Code"
                  fullWidth
                  maxLength={50}
                  disabled={loading}
                  placeholder="ZIP or Postal Code"
                  error={!!errors.postal_code}
                  helperText={errors.postal_code?.message}
                  {...register("postal_code")}
                  onChange={(e) => {
                    handleInputChange();
                    register("postal_code").onChange(e);
                  }}
                />

                <div style={{ position: 'relative', zIndex: 2 }}>
                  <Controller
                    name="country"
                    control={control}
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <CountrySelect
                        label="Country"
                        openDirection="top"
                        value={value || ""}
                        onChange={(selectedValue) => {
                          handleInputChange();
                          onChange(selectedValue);
                        }}
                        error={!!error}
                        helperText={error?.message}
                        disabled={loading}
                      />
                    )}
                  />
                </div>
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isDirty}
            endIcon={
              loading ? (
                <Spin size="small" color="white" />
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}