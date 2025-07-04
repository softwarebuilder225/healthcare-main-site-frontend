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
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  const currentYear = new Date().getFullYear();
  const minDate = "1900-01-01";
  const maxDate = `${currentYear}-12-31`;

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
      setMessage("");
      setMessageType("");
    }
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage(); // Clear any existing messages when user starts typing
  };

  // Fetch user data when modal opens
  useEffect(() => {
    const fetchUser = async () => {
      if (isOpen && user) {
        setFetchLoading(true);
        clearMessage();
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

          let errorMessage = "Failed to load user data. Please try again.";

          if (error?.message) {
            if (error.message.toLowerCase().includes('network')) {
              errorMessage = "Network error. Please check your connection and try again.";
            } else if (error.message.toLowerCase().includes('permission')) {
              errorMessage = "You don't have permission to view this user's profile.";
            } else if (error.message.toLowerCase().includes('not found')) {
              errorMessage = "User not found. The user may have been deleted or you may not have access.";
            } else {
              errorMessage = error.message;
            }
          }

          setMessage(errorMessage);
          setMessageType('error');
        } finally {
          setFetchLoading(false);
        }
      }
    };

    fetchUser();
  }, [isOpen, user, reset, clearErrors]);

  const onSubmit = async (data: UserProfileFormValues) => {
    if (!user) return;

    // Clear any existing messages
    setMessage("");
    setMessageType("");
    setLoading(true);

    try {
      // Convert form data to the expected format, filtering out empty values
      const cleanedData: AdminUpdateUserForm = {};
      Object.entries(data).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          cleanedData[key as keyof AdminUpdateUserForm] = value;
        }
      });

      await onSave(cleanedData, user.user_id);

      setMessage('User profile updated successfully!');
      setMessageType('success');

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        onClose();
      }, 3000);
    } catch (error: any) {
      console.error("Error saving user:", error);

      let errorMessage = "Failed to update user profile. Please try again.";

      if (error?.message) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check the user information and try again.";
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = "You don't have permission to update this user's profile.";
        } else if (error.message.toLowerCase().includes('not found')) {
          errorMessage = "User not found. The user may have been deleted.";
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
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit User Profile</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading || fetchLoading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Message display */}
          {renderMessage()}

          {fetchLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Spin size="large" />
                <p className="mt-4 text-gray-600">Loading user profile...</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* User Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">Personal Information</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    label="Full Name"
                    required
                    fullWidth
                    minLength={2}
                    maxLength={50}
                    placeholder="Enter user's full name"
                    disabled={loading}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    onChange={(e) => {
                      handleInputChange();
                      register("name").onChange(e);
                    }}
                  />

                  <TextField
                    label="Date of Birth"
                    type="date"
                    required
                    fullWidth
                    disabled={loading}
                    error={!!errors.date_of_birth}
                    helperText={errors.date_of_birth?.message}
                    min={minDate}
                    max={maxDate}
                    {...register("date_of_birth")}
                    onChange={(e) => {
                      handleInputChange();
                      register("date_of_birth").onChange(e);
                    }}
                  />

                  <TextField
                    label="Company Name"
                    fullWidth
                    maxLength={150}
                    placeholder="User's company or organization"
                    disabled={loading}
                    error={!!errors.company_name}
                    helperText={errors.company_name?.message}
                    {...register("company_name")}
                    onChange={(e) => {
                      handleInputChange();
                      register("company_name").onChange(e);
                    }}
                  />

                  <TextField
                    label="Primary Phone"
                    type="tel"
                    fullWidth
                    maxLength={150}
                    placeholder="Primary contact phone number"
                    disabled={loading}
                    error={!!errors.phone_primary}
                    helperText={errors.phone_primary?.message}
                    {...register("phone_primary")}
                    onChange={(e) => {
                      handleInputChange();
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
                      maxLength={150}
                      placeholder="Street address, P.O. box, company name"
                      disabled={loading}
                      error={!!errors.address_line1}
                      helperText={errors.address_line1?.message}
                      {...register("address_line1")}
                      onChange={(e) => {
                        handleInputChange();
                        register("address_line1").onChange(e);
                      }}
                    />
                  </div>

                  <div className="col-span-2">
                    <TextField
                      label="Address Line 2"
                      fullWidth
                      maxLength={150}
                      placeholder="Apartment, suite, unit, building, floor, etc."
                      disabled={loading}
                      error={!!errors.address_line2}
                      helperText={errors.address_line2?.message}
                      {...register("address_line2")}
                      onChange={(e) => {
                        handleInputChange();
                        register("address_line2").onChange(e);
                      }}
                    />
                  </div>

                  <TextField
                    label="City"
                    fullWidth
                    maxLength={50}
                    placeholder="City"
                    disabled={loading}
                    error={!!errors.city}
                    helperText={errors.city?.message}
                    {...register("city")}
                    onChange={(e) => {
                      handleInputChange();
                      register("city").onChange(e);
                    }}
                  />

                  <TextField
                    label="State/Province"
                    fullWidth
                    maxLength={50}
                    placeholder="State or Province"
                    disabled={loading}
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
                    placeholder="ZIP or Postal Code"
                    disabled={loading}
                    error={!!errors.postal_code}
                    helperText={errors.postal_code?.message}
                    {...register("postal_code")}
                    onChange={(e) => {
                      handleInputChange();
                      register("postal_code").onChange(e);
                    }}
                  />

                  <Controller
                    name="country"
                    control={control}
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <CountrySelect
                        label="Country"
                        required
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
            disabled={loading || fetchLoading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || fetchLoading || !isDirty}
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