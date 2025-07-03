// ==================================================
// Updated EditOrganizationModal.tsx - Complete with inline messaging and validation
// ==================================================

import React, { useEffect, useState, useMemo } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { useAuth } from "@/components/Contexts/AuthContext";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";

// Initialize the countries library
countries.registerLocale(en);

// Validation schema
const organizationSchema = Yup.object({
  name: Yup.string()
    .required("Organization name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters")
    .trim(),
  website: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  phone: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test('phone-format', 'Phone must start with optional + and contain 1-17 digits', function (value) {
      if (!value) return true; // Allow null/undefined since it's optional
      return /^(\+)?\d{1,17}$/.test(value);
    })
    .optional()
    .default(null),
  email: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .email("Must be a valid email address")
    .optional()
    .default(null),
  description: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .max(500, "Description must not exceed 500 characters")
    .optional()
    .default(null),
  address1: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  address2: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  city: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  state: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  postal_code: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  country: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test('country-format', 'Country must be a valid 3-letter ISO code (e.g., USA, GBR, FRA)', function (value) {
      if (!value) return true; // Allow null/undefined since it's optional
      return /^[A-Z]{3}$/.test(value.toUpperCase());
    })
    .transform(val => val ? val.toUpperCase() : val)
    .optional()
    .default(null),
  org_type: Yup.string()
    .required("Organization type is required"),
  user_id: Yup.string().required(),
  org_uq_id: Yup.string().required()
});

type OrganizationFormValues = Yup.InferType<typeof organizationSchema>;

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
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Get country options and conversion functions
  const countryOptions = useMemo(() => {
    return countryList().getData().map(country => ({
      value: countries.alpha2ToAlpha3(country.value), // Convert to 3-letter code
      label: country.label,
      alpha2: country.value
    }));
  }, []);

  // Helper function to get country name from 3-letter code
  const getCountryName = (countryCode: string | null | undefined): string => {
    if (!countryCode) return "";
    const country = countryOptions.find(option => option.value === countryCode);
    return country ? country.label : countryCode;
  };

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<OrganizationFormValues>({
    resolver: yupResolver(organizationSchema),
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
      setMessage(null);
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
      setMessage(null); // Clear any previous messages
    }
  }, [organization, user?.id, reset]);

  // Auto-dismiss success messages
  useEffect(() => {
    if (message?.type === 'success') {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const onSubmit = async (data: OrganizationFormValues) => {
    setLoading(true);
    setMessage(null);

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

      setMessage({
        type: 'success',
        text: 'Organization updated successfully!'
      });

      // Close modal after a brief delay to show success message
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      console.error("Error saving organization:", error);
      setMessage({
        type: 'error',
        text: error?.message || 'Failed to update organization'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMessage(null);
    clearErrors();
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    clearMessage(); // Clear any existing messages when user starts typing
    // The register function already handles the onChange, so we just need to clear messages
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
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

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Message display */}
          {message && (
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Organization Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Organization Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Organization Name"
                    fullWidth
                    required
                    disabled={loading}
                    placeholder="Enter organization name"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    onChange={(e) => {
                      clearMessage();
                      register("name").onChange(e);
                    }}
                  />
                </div>

                <TextField
                  label="Website"
                  fullWidth
                  disabled={loading}
                  placeholder="https://example.com"
                  error={!!errors.website}
                  helperText={errors.website?.message}
                  {...register("website")}
                  onChange={(e) => {
                    clearMessage();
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
                      clearMessage();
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
                  disabled={loading}
                  placeholder="Enter phone number"
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                  {...register("phone")}
                  onChange={(e) => {
                    clearMessage();
                    register("phone").onChange(e);
                  }}
                />

                <TextField
                  label="Email"
                  fullWidth
                  type="email"
                  disabled={loading}
                  placeholder="contact@organization.com"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  {...register("email")}
                  onChange={(e) => {
                    clearMessage();
                    register("email").onChange(e);
                  }}
                />

                <div className="col-span-2">
                  <TextField
                    label="Description"
                    fullWidth
                    disabled={loading}
                    placeholder="Brief description of the organization"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    {...register("description")}
                    onChange={(e) => {
                      clearMessage();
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
                    disabled={loading}
                    placeholder="Street address, P.O. box, company name"
                    error={!!errors.address1}
                    helperText={errors.address1?.message}
                    {...register("address1")}
                    onChange={(e) => {
                      clearMessage();
                      register("address1").onChange(e);
                    }}
                  />
                </div>

                <div className="col-span-2">
                  <TextField
                    label="Address Line 2"
                    fullWidth
                    disabled={loading}
                    placeholder="Apartment, suite, unit, building, floor, etc."
                    error={!!errors.address2}
                    helperText={errors.address2?.message}
                    {...register("address2")}
                    onChange={(e) => {
                      clearMessage();
                      register("address2").onChange(e);
                    }}
                  />
                </div>

                <TextField
                  label="City"
                  fullWidth
                  disabled={loading}
                  placeholder="City"
                  error={!!errors.city}
                  helperText={errors.city?.message}
                  {...register("city")}
                  onChange={(e) => {
                    clearMessage();
                    register("city").onChange(e);
                  }}
                />

                <TextField
                  label="State"
                  fullWidth
                  disabled={loading}
                  placeholder="State or Province"
                  error={!!errors.state}
                  helperText={errors.state?.message}
                  {...register("state")}
                  onChange={(e) => {
                    clearMessage();
                    register("state").onChange(e);
                  }}
                />

                <TextField
                  label="Postal Code"
                  fullWidth
                  disabled={loading}
                  placeholder="ZIP or Postal Code"
                  error={!!errors.postal_code}
                  helperText={errors.postal_code?.message}
                  {...register("postal_code")}
                  onChange={(e) => {
                    clearMessage();
                    register("postal_code").onChange(e);
                  }}
                />

                <Controller
                  name="country"
                  control={control}
                  render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <CountrySelect
                      label="Country"
                      value={value || ""}
                      onChange={(selectedValue) => {
                        clearMessage();
                        onChange(selectedValue);
                      }}
                      error={!!error}
                      helperText={error?.message}
                      disabled={loading}
                    />
                  )}
                />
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
            title={loading ? "Saving..." : "Save Changes"}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}