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
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";
import { UpdateOrgUserData, AdminUpdateUserForm } from "@/types/org";
import { getOrgUserProfile } from "@/app/api/org";

// Initialize the countries library
countries.registerLocale(en);

// Validation schema
const userProfileSchema = Yup.object({
  name: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test('name-format', 'Name can only contain letters, spaces, hyphens, and apostrophes', function (value) {
      if (!value) return true; // Allow null/undefined since it's optional
      return /^[a-zA-Z\s'-]+$/.test(value);
    })
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must not exceed 50 characters")
    .optional()
    .default(null),
  date_of_birth: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  company_name: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  phone_primary: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test('phone-format', 'Phone must start with optional + and contain 1-17 digits', function (value) {
      if (!value) return true; // Allow null/undefined since it's optional
      return /^(\+)?\d{1,17}$/.test(value);
    })
    .optional()
    .default(null),
  address_line1: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  address_line2: Yup.string()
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
});

type UserProfileFormValues = Yup.InferType<typeof userProfileSchema>;

export default function EditUserModal({
  isOpen,
  onClose,
  user,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  user: UpdateOrgUserData | null;
  onSave: (data: AdminUpdateUserForm, targetUserId: number) => Promise<void>;
}) {
  const [fetchLoading, setFetchLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const currentYear = new Date().getFullYear();
  const minDate = "1900-01-01";
  const maxDate = `${currentYear}-12-31`;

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
  } = useForm<UserProfileFormValues>({
    resolver: yupResolver(userProfileSchema),
    defaultValues: {
      name: "",
      date_of_birth: "",
      company_name: "",
      phone_primary: "",
      address_line1: "",
      address_line2: "",
      city: "",
      state: "",
      postal_code: "",
      country: ""
    },
  });

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage(null);
    }
  };

  // Fetch user data when modal opens
  useEffect(() => {
    const fetchUser = async () => {
      if (isOpen && user) {
        setFetchLoading(true);
        setMessage(null);
        clearErrors();
        try {
          const responseData = await getOrgUserProfile(user.user_id.toString());
          reset({
            name: responseData.name || "",
            date_of_birth: responseData.date_of_birth || "",
            company_name: responseData.company_name || "",
            phone_primary: responseData.phone_primary || "",
            address_line1: responseData.address_line1 || "",
            address_line2: responseData.address_line2 || "",
            city: responseData.city || "",
            state: responseData.state || "",
            postal_code: responseData.postal_code || "",
            country: responseData.country || ""
          });
        } catch (error: any) {
          console.error("Error fetching user:", error);
          setMessage({
            type: 'error',
            text: error?.message || 'Failed to load user data'
          });
        } finally {
          setFetchLoading(false);
        }
      }
    };

    fetchUser();
  }, [isOpen, user, reset, clearErrors]);

  // Auto-dismiss success messages
  useEffect(() => {
    if (message?.type === 'success') {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const onSubmit = async (data: UserProfileFormValues) => {
    if (!user) return;

    setLoading(true);
    setMessage(null);

    try {
      // Convert form data to the expected format, filtering out empty values
      const cleanedData: AdminUpdateUserForm = {};
      Object.entries(data).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          cleanedData[key as keyof AdminUpdateUserForm] = value;
        }
      });

      await onSave(cleanedData, user.user_id);

      setMessage({
        type: 'success',
        text: 'User profile updated successfully!'
      });

      // Close modal after a brief delay to show success message
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      console.error("Error saving user:", error);
      setMessage({
        type: 'error',
        text: error?.message || 'Failed to update user profile'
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit User Profile</h2>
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

          {fetchLoading ? (
            <div className="text-center py-8">
              <Spin size="medium" color="#1677ff" />
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* User Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">Personal Information</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    label="Full Name"
                    fullWidth
                    placeholder="Enter user's full name"
                    disabled={loading}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    onChange={(e) => {
                      clearMessage();
                      register("name").onChange(e);
                    }}
                  />

                  <TextField
                    label="Date of Birth"
                    type="date"
                    fullWidth
                    disabled={loading}
                    error={!!errors.date_of_birth}
                    helperText={errors.date_of_birth?.message}
                    min={minDate}
                    max={maxDate}
                    {...register("date_of_birth")}
                    onChange={(e) => {
                      clearMessage();
                      register("date_of_birth").onChange(e);
                    }}
                  />

                  <TextField
                    label="Company Name"
                    fullWidth
                    placeholder="User's company or organization"
                    disabled={loading}
                    error={!!errors.company_name}
                    helperText={errors.company_name?.message}
                    {...register("company_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("company_name").onChange(e);
                    }}
                  />

                  <TextField
                    label="Primary Phone"
                    type="tel"
                    fullWidth
                    placeholder="Primary contact phone number"
                    disabled={loading}
                    error={!!errors.phone_primary}
                    helperText={errors.phone_primary?.message}
                    {...register("phone_primary")}
                    onChange={(e) => {
                      clearMessage();
                      register("phone_primary").onChange(e);
                    }}
                  />
                </div>
              </MainCard>

              {/* Address Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">Address Information</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <TextField
                      label="Address Line 1"
                      fullWidth
                      placeholder="Street address, P.O. box, company name"
                      disabled={loading}
                      error={!!errors.address_line1}
                      helperText={errors.address_line1?.message}
                      {...register("address_line1")}
                      onChange={(e) => {
                        clearMessage();
                        register("address_line1").onChange(e);
                      }}
                    />
                  </div>

                  <div className="col-span-2">
                    <TextField
                      label="Address Line 2"
                      fullWidth
                      placeholder="Apartment, suite, unit, building, floor, etc."
                      disabled={loading}
                      error={!!errors.address_line2}
                      helperText={errors.address_line2?.message}
                      {...register("address_line2")}
                      onChange={(e) => {
                        clearMessage();
                        register("address_line2").onChange(e);
                      }}
                    />
                  </div>

                  <TextField
                    label="City"
                    fullWidth
                    placeholder="City"
                    disabled={loading}
                    error={!!errors.city}
                    helperText={errors.city?.message}
                    {...register("city")}
                    onChange={(e) => {
                      clearMessage();
                      register("city").onChange(e);
                    }}
                  />

                  <TextField
                    label="State/Province"
                    fullWidth
                    placeholder="State or Province"
                    disabled={loading}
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
                    placeholder="ZIP or Postal Code"
                    disabled={loading}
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
          )}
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
            disabled={loading || fetchLoading}
          />
        </div>
      </div>
    </div>
  );
}