"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  DownOutlined,
  RightOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import { useAuth } from "@/components/Contexts/AuthContext";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import { changePassword, setPassword } from "@/app/api/user/password";

// Initialize the countries library
countries.registerLocale(en);

const initialProfile = {
  name: "",
  email: "",
  company_name: "",
  date_of_birth: "",
  phone_primary: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
};

const personalInfoSchema = Yup.object({
  name: Yup.string()
    .required("Full Name is required")
    .matches(
      /^[a-zA-Z\s'-]+$/,
      "Name can only contain letters, spaces, hyphens, and apostrophes"
    )
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must not exceed 50 characters")
    .trim(),
  email: Yup.string()
    .email("Must be a valid email address")
    .required("Email is required"),
  company_name: Yup.string().notRequired().nullable().default(null),
  date_of_birth: Yup.string()
    .optional()
    .default(null),
  phone_primary: Yup.string()
    .transform((value) => (value === "" ? null : value)) // Transform empty string to null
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

type PersonalInfoFormValues = Yup.InferType<typeof personalInfoSchema>;


export default function UserSettingsPage() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  const [showAddress, setShowAddress] = useState(false);
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  const currentYear = new Date().getFullYear();
  const minDate = "1900-01-01";
  const maxDate = `${currentYear}-12-31`;

  // Track if we've already fetched the user profile to prevent duplicate calls
  const hasFetchedProfile = useRef(false);

  // Determine if user should see "Set Password" instead of "Change Password"
  const shouldShowSetPassword = user?.has_password === false && user?.provider === 'google';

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

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  useEffect(() => {
    if (profile) {
      updateUser({
        ...user,
        name: profile.name,
      })
    }
  }, [profile]);

  // react-hook-form for personal info
  const {
    register,
    handleSubmit,
    reset: resetPersonalInfo,
    control,
    formState: { errors, isDirty },
    watch,
  } = useForm<PersonalInfoFormValues>({
    resolver: yupResolver(personalInfoSchema),
    defaultValues: {
      name: profile.name ?? "",
      email: profile.email ?? user?.email,
      company_name: profile.company_name ?? "",
      date_of_birth: profile.date_of_birth ?? "",
      phone_primary: profile.phone_primary ?? "",
      address_line1: profile.address_line1 ?? "",
      address_line2: profile.address_line2 ?? "",
      city: profile.city ?? "",
      state: profile.state ?? "",
      postal_code: profile.postal_code ?? "",
      country: profile.country ?? "",
    },
  });

  // Optimized effect - only depends on user.id and tracks if already fetched
  useEffect(() => {
    const fetchData = async () => {
      // Only fetch if we have a user ID and haven't fetched before
      if (user?.id && !hasFetchedProfile.current) {
        setLoading(true);
        hasFetchedProfile.current = true; // Mark as fetched to prevent duplicate calls

        try {
          await fetchUser();
        } catch (error) {
          console.log("Error initializing data: " + error);
          hasFetchedProfile.current = false; // Reset on error to allow retry
        } finally {
          setLoading(false);
        }
      } else if (!user?.id) {
        // Reset if user is logged out
        hasFetchedProfile.current = false;
        setProfile(initialProfile);
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]); // Only depend on user ID, not the entire user object

  const fetchUser = async () => {
    if (user?.id) {
      try {
        const responseData = await getUserProfile({ user_id: user?.id });
        setProfile({ ...user, ...responseData });
      } catch (err: any) {
        const errorMessage = err?.message || "Failed to fetch user profile. Please refresh the page to try again.";
        setMessage(errorMessage);
        setMessageType('error');
        throw err; // Re-throw to handle in the calling effect
      }
    }
  };

  // Keep form in sync with profile when not editing
  useEffect(() => {
    if (!editMode) {
      resetPersonalInfo({
        name: profile.name,
        email: profile.email,
        company_name: profile.company_name || "",
        date_of_birth: profile.date_of_birth,
        phone_primary: profile.phone_primary,
        address_line1: profile.address_line1,
        address_line2: profile.address_line2,
        city: profile.city,
        state: profile.state,
        postal_code: profile.postal_code,
        country: profile.country,
      });
    }
  }, [profile, editMode, resetPersonalInfo]);

  // Enter edit mode: initialize form with profile
  const handleEditToggle = () => {
    clearMessage(); // Clear any existing messages
    setEditMode(true);
    setShowAddress(true);
    resetPersonalInfo({
      name: profile.name,
      email: profile.email,
      company_name: profile.company_name || "",
      date_of_birth: profile.date_of_birth,
      phone_primary: profile.phone_primary,
      address_line1: profile.address_line1,
      address_line2: profile.address_line2,
      city: profile.city,
      state: profile.state,
      postal_code: profile.postal_code,
      country: profile.country,
    });
  };

  // Cancel edit: discard changes
  const handleCancelEdit = () => {
    clearMessage(); // Clear any existing messages
    setEditMode(false);
    setShowAddress(false);
    resetPersonalInfo({
      name: profile.name,
      email: profile.email,
      company_name: profile.company_name || "",
      date_of_birth: profile.date_of_birth,
      phone_primary: profile.phone_primary,
      address_line1: profile.address_line1,
      address_line2: profile.address_line2,
      city: profile.city,
      state: profile.state,
      postal_code: profile.postal_code,
      country: profile.country,
    });
  };

  // Save: update profile and exit edit mode
  const handleSavePersonalInfo = async (data: PersonalInfoFormValues) => {
    try {
      setIsProfileUpdating(true);
      clearMessage(); // Clear any existing messages

      if (user?.id) {
        await updateUserProfile({
          user_id: user?.id,
          name: data.name,
          email: data.email,
          company_name: data.company_name || "",
          date_of_birth: data.date_of_birth || "",
          phone_primary: data.phone_primary || "",
          address_line1: data.address_line1 || "",
          address_line2: data.address_line2 || "",
          city: data.city || "",
          state: data.state || "",
          postal_code: data.postal_code || "",
          country: data.country || "",
        });

        setProfile((prev) => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(data).map(([key, value]) => [key, value ?? ""])
          )
        }));

        setEditMode(false);
        setShowAddress(false);

        setMessage("Profile updated successfully!");
        setMessageType('success');

        // Clear success message after 3 seconds
        setTimeout(() => {
          clearMessage();
        }, 3000);
      }
    } catch (err: any) {
      let errorMessage = "Failed to update profile. Please try again.";

      if (err?.message) {
        if (err.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (err.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check your information and try again.";
        } else {
          errorMessage = err.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        clearMessage(); // Clear any existing messages

        await changePassword({
          current_password: currentPassword,
          new_password: newPassword,
        });

        setMessage("Password updated successfully!");
        setMessageType('success');

        // Clear password fields after successful update
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        // Clear success message after 3 seconds
        setTimeout(() => {
          clearMessage();
        }, 3000);
      } catch (err: any) {
        let errorMessage = "Failed to update password. Please try again.";

        if (err?.message) {
          if (err.message.toLowerCase().includes('current password')) {
            errorMessage = "Current password is incorrect. Please try again.";
          } else if (err.message.toLowerCase().includes('network')) {
            errorMessage = "Network error. Please check your connection and try again.";
          } else {
            errorMessage = err.message;
          }
        }

        setMessage(errorMessage);
        setMessageType('error');
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  const handleSetPassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        clearMessage(); // Clear any existing messages

        await setPassword({
          new_password: newPassword,
        });

        setMessage("Password set successfully! You can now login with email and password.");
        setMessageType('success');

        // Clear password fields after successful update
        setNewPassword("");
        setConfirmPassword("");
        updateUser({ has_password: true });

        // Clear success message after 5 seconds (longer for this important message)
        setTimeout(() => {
          clearMessage();
        }, 5000);
      } catch (err: any) {
        let errorMessage = "Failed to set password. Please try again.";

        if (err?.message) {
          if (err.message.toLowerCase().includes('network')) {
            errorMessage = "Network error. Please check your connection and try again.";
          } else {
            errorMessage = err.message;
          }
        }

        setMessage(errorMessage);
        setMessageType('error');
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  // Handle input changes for password fields to clear messages
  const handlePasswordInputChange = (field: 'current' | 'new' | 'confirm', value: string) => {
    clearMessage(); // Clear messages when user starts typing

    switch (field) {
      case 'current':
        setCurrentPassword(value);
        break;
      case 'new':
        setNewPassword(value);
        break;
      case 'confirm':
        setConfirmPassword(value);
        break;
    }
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

  // Address info section
  const AddressInfo = editMode ? (
    <div className="grid grid-cols-1 gap-4 mt-4">
      <div className="flex flex-col gap-4">
        <TextField
          label="Address Line 1"
          fullWidth
          {...register("address_line1")}
          onChange={(e) => {
            clearMessage();
            register("address_line1").onChange(e);
          }}
        />
        <TextField
          label="Address Line 2"
          fullWidth
          {...register("address_line2")}
          onChange={(e) => {
            clearMessage();
            register("address_line2").onChange(e);
          }}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="City"
          fullWidth
          {...register("city")}
          onChange={(e) => {
            clearMessage();
            register("city").onChange(e);
          }}
        />
        <TextField
          label="State"
          fullWidth
          {...register("state")}
          onChange={(e) => {
            clearMessage();
            register("state").onChange(e);
          }}
        />
        <TextField
          label="Postal Code"
          fullWidth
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
            />
          )}
        />
      </div>
    </div>
  ) : (
    <div className="grid grid-cols-1 gap-4 mt-4">
      <div className="flex flex-col gap-4">
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 1
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300 break-words">
            {profile.address_line1 || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 2
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300 break-words">
            {profile.address_line2 || "_"}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            City
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.city || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            State
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.state || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Zip code
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.postal_code || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Country
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {getCountryName(profile.country) || "_"}
          </span>
        </div>
      </div>
    </div>
  );

  const passwordLength = newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";

  // For set password, we don't need current password validation
  const allRequirementsMet = shouldShowSetPassword
    ? passwordLength && hasLowercase && hasUppercase && hasNumber && hasSpecial && passwordsMatch
    : passwordLength && hasLowercase && hasUppercase && hasNumber && hasSpecial && passwordsMatch && currentPassword !== "";

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px] w-full">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="p-0">
      {/* Display message at the top for mobile view */}
      {message && renderMessage()}

      <div className="flex flex-col lg:flex-row lg:items-start gap-4 sm:gap-6">
        {/* Profile Card */}
        <MainCard
          className="flex flex-col items-center w-full lg:w-1/3 p-4 sm:p-6 lg:p-8"
          border={true}
        >
          <img
            src={`${user?.image || "/images/profile.png"}`}
            alt="Profile"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover mb-3"
          />
          <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-center mb-4 break-words leading-tight max-w-full overflow-hidden">
            {profile.name}
          </div>
          <div className="flex flex-col gap-3 sm:gap-4 w-full mb-4 sm:mb-6">
            {/* Email */}
            {user?.email && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <MailOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">Email</span>
                  <span className="text-xs sm:text-sm font-medium text-link-300 break-all">
                    {user.email}
                  </span>
                </div>
              </div>
            )}
            {/* Phone */}
            {profile.phone_primary && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <PhoneOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">Phone</span>
                  <span className="text-xs sm:text-sm font-medium text-link-300">
                    {profile.phone_primary}
                  </span>
                </div>
              </div>
            )}
            {/* Location */}
            {profile.city && profile.state && profile.country && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <EnvironmentOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">
                    Location
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-link-300">
                    {profile.city}, {profile.state}, {getCountryName(profile.country)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <Button
            title={editMode ? "Cancel Edit" : "Edit Profile"}
            variant="tertiary"
            size="large"
            onClick={editMode ? handleCancelEdit : handleEditToggle}
            className="w-full sm:w-auto"
          />
        </MainCard>

        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-4 sm:gap-6">
          {/* Personal Info */}
          <MainCard className="p-4 sm:p-6 lg:p-8" border={true}>
            <div className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">Personal Information</div>
            <form onSubmit={handleSubmit(handleSavePersonalInfo)}>
              {editMode ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="sm:col-span-2">
                      <TextField
                        label="Full Name"
                        fullWidth
                        error={!!errors.name}
                        helperText={errors.name?.message}
                        maxLength={50}
                        minLength={2}
                        {...register("name")}
                        onChange={(e) => {
                          clearMessage();
                          register("name").onChange(e);
                        }}
                      />
                    </div>
                    <TextField
                      label="Date of Birth"
                      type="date"
                      fullWidth
                      error={!!errors.date_of_birth}
                      helperText={errors.date_of_birth?.message}
                      {...register("date_of_birth")}
                      onChange={(e) => {
                        clearMessage();
                        register("date_of_birth").onChange(e);
                      }}
                      // Add these attributes to prevent invalid date selection
                      min={minDate}
                      max={maxDate}
                    />
                    <TextField
                      label="Company Name"
                      fullWidth
                      error={!!errors.company_name}
                      helperText={errors.company_name?.message}
                      {...register("company_name")}
                      onChange={(e) => {
                        clearMessage();
                        register("company_name").onChange(e);
                      }}
                    />
                    <TextField
                      label="Phone"
                      fullWidth
                      type="tel"
                      error={!!errors.phone_primary}
                      helperText={errors.phone_primary?.message}
                      {...register("phone_primary")}
                      onChange={(e) => {
                        clearMessage();
                        register("phone_primary").onChange(e);
                      }}
                    />
                    <TextField
                      label="Email"
                      fullWidth
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      disabled
                      {...register("email")}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 mt-4">
                    <div className="flex flex-col gap-4">
                      <TextField
                        label="Address Line 1"
                        fullWidth
                        {...register("address_line1")}
                        onChange={(e) => {
                          clearMessage();
                          register("address_line1").onChange(e);
                        }}
                      />
                      <TextField
                        label="Address Line 2"
                        fullWidth
                        {...register("address_line2")}
                        onChange={(e) => {
                          clearMessage();
                          register("address_line2").onChange(e);
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="City"
                        fullWidth
                        {...register("city")}
                        onChange={(e) => {
                          clearMessage();
                          register("city").onChange(e);
                        }}
                      />
                      <TextField
                        label="State"
                        fullWidth
                        {...register("state")}
                        onChange={(e) => {
                          clearMessage();
                          register("state").onChange(e);
                        }}
                      />
                      <TextField
                        label="Postal Code"
                        fullWidth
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
                          />
                        )}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="sm:col-span-2">
                    <div>
                      <span className="block text-xs text-gray-500 font-medium mb-1">
                        Full Name
                      </span>
                      <span className="block text-sm sm:text-md font-medium text-link-300">
                        {profile.name || "_"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Date of Birth
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.date_of_birth || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Company Name
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.company_name || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Email
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.email || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Phone
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300">
                      {profile.phone_primary || "_"}
                    </span>
                  </div>
                </div>
              )}
              {editMode ? (
                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 sm:mt-8">
                  <Button
                    title="Cancel"
                    variant="tertiary"
                    size="large"
                    type="button"
                    onClick={handleCancelEdit}
                    className="w-full sm:w-auto order-2 sm:order-1"
                  />
                  <Button
                    title="Save"
                    variant="secondary"
                    size="large"
                    type="submit"
                    disabled={!isDirty}
                    className="w-full sm:w-auto order-1 sm:order-2"
                    endIcon={
                      isProfileUpdating ? (
                        <Spin size="small" color="white" />
                      ) : undefined
                    }
                  />
                </div>
              ) : (
                /* Address Info Accordion */
                <div className="mt-6">
                  <button
                    type="button"
                    className="flex items-center gap-2 text-sm sm:text-base font-medium text-[#212121] min-h-[44px] w-full justify-start"
                    onClick={() => setShowAddress((v) => !v)}
                    tabIndex={-1}
                    disabled={editMode}
                  >
                    {showAddress ? (
                      <DownOutlined className="text-xs text-[#212121]" />
                    ) : (
                      <RightOutlined className="text-xs text-[#212121]" />
                    )}
                    <EnvironmentOutlined className="text-[#212121]" />
                    Address Information
                  </button>
                  {(showAddress || editMode) && !editMode && (
                    <div className="transition-all duration-200">{AddressInfo}</div>
                  )}
                </div>
              )}
            </form>
          </MainCard>

          {/* Set Password or Change Password */}
          <MainCard className="p-4 sm:p-6 lg:p-8" border={true}>
            <div id="change-password">
              <div className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">
                {shouldShowSetPassword ? "Set Password" : "Change Password"}
              </div>

              {shouldShowSetPassword && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Set up a password</strong> to enable email/password login in addition to your Google account.
                  </p>
                </div>
              )}

              <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                <div className="flex flex-col w-full gap-4">
                  {!shouldShowSetPassword && (
                    <div className="relative">
                      <TextField
                        label="Current Password"
                        type={showCurrentPassword ? "text" : "password"}
                        autoComplete="current-password"
                        fullWidth
                        value={currentPassword}
                        onChange={(e) => handlePasswordInputChange('current', e.target.value)}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        tabIndex={-1}
                      >
                        <div className="pt-7">
                          {showCurrentPassword ? (
                            <EyeInvisibleOutlined className="text-lg" />
                          ) : (
                            <EyeOutlined className="text-lg" />
                          )}
                        </div>
                      </button>
                    </div>
                  )}
                  <div className="relative">
                    <TextField
                      label="New Password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      fullWidth
                      value={newPassword}
                      onChange={(e) => handlePasswordInputChange('new', e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      tabIndex={-1}
                    >
                      <div className="pt-7">
                        {showNewPassword ? (
                          <EyeInvisibleOutlined className="text-lg" />
                        ) : (
                          <EyeOutlined className="text-lg" />
                        )}
                      </div>
                    </button>
                  </div>
                  <div className="relative">
                    <TextField
                      label="Confirm Password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      fullWidth
                      value={confirmPassword}
                      onChange={(e) => handlePasswordInputChange('confirm', e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      tabIndex={-1}
                    >
                      <div className="pt-7">
                        {showConfirmPassword ? (
                          <EyeInvisibleOutlined className="text-lg" />
                        ) : (
                          <EyeOutlined className="text-lg" />
                        )}
                      </div>
                    </button>
                  </div>
                </div>
                <div className="flex flex-col w-full lg:max-w-sm">
                  <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full">
                    <div className="font-medium mb-3 text-link-400 text-sm">
                      Password Requirements
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-2">
                        {passwordLength ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">At least 8 characters</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasLowercase ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One lowercase letter</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasUppercase ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One uppercase letter</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasNumber ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One number</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasSpecial ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One special character (e.g. ! @ # $ %)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {passwordsMatch ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">Passwords match</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-4 sm:mt-6">
                <Button
                  title={shouldShowSetPassword ? "Set Password" : "Update Password"}
                  variant="secondary"
                  size="large"
                  onClick={shouldShowSetPassword ? handleSetPassword : handleUpdatePassword}
                  disabled={!allRequirementsMet || isPasswordUpdating}
                  className="w-full sm:w-auto"
                  endIcon={
                    isPasswordUpdating ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </div>
          </MainCard>
        </div>
      </div>
    </div>
  );
}