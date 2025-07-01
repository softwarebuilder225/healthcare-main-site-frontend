"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  DownOutlined,
  RightOutlined,
  CheckOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import { useAuth } from "@/components/Contexts/AuthContext";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import { changePassword, setPassword } from "@/app/api/user/password";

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
  name: Yup.string().required("Display Name is required"),
  email: Yup.string()
    .email("Must be a valid email address")
    .required("Email is required"),
  company_name: Yup.string().notRequired().nullable().default(null),
  date_of_birth: Yup.string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .test('age-validation', 'User must be at least 18 years old', function (value) {
      if (!value) return true; // Allow null/undefined since it's optional

      const birthDate = new Date(value);
      const today = new Date();

      // Check if date is valid
      if (isNaN(birthDate.getTime())) {
        return false;
      }

      // Check if date is in the future
      if (birthDate > today) {
        return this.createError({ message: 'Date of birth cannot be in the future' });
      }

      // Calculate age
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      return age >= 18;
    })
    .optional()
    .nullable()
    .default(null),
  phone_primary: Yup.string()
    .matches(/^(\+)?\d{1,17}$/, "Phone must start with optional + and contain 1-17 digits")
    .notRequired()
    .nullable()
    .default(null),
  address_line1: Yup.string().notRequired().nullable().default(null),
  address_line2: Yup.string().notRequired().nullable().default(null),
  city: Yup.string().notRequired().nullable().default(null),
  state: Yup.string().notRequired().nullable().default(null),
  postal_code: Yup.string().notRequired().nullable().default(null),
  country: Yup.string()
    .matches(/^[A-Z]{3}$/, "Country must be a valid 3-letter ISO code (e.g., USA, GBR, FRA)")
    .transform(val => val ? val.toUpperCase() : val)
    .notRequired()
    .nullable()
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

  // Track if we've already fetched the user profile to prevent duplicate calls
  const hasFetchedProfile = useRef(false);

  // Determine if user should see "Set Password" instead of "Change Password"
  const shouldShowSetPassword = user?.has_password === false && user?.provider === 'google';

  // react-hook-form for personal info
  const {
    register,
    handleSubmit,
    reset: resetPersonalInfo,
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
        // toast.error(err?.message || "Failed to fetch user");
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
        // toast.success("Profile updated successfully");
      }
    } catch (err: any) {
      // toast.error(err?.message || "Failed to update profile");
      console.error(err?.message);
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        await changePassword({
          current_password: currentPassword,
          new_password: newPassword,
        });
        // toast.success("Password updated successfully");
        // Clear password fields after successful update
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (err: any) {
        // toast.error(err?.message || "Failed to update password");
        console.error(err?.message);
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  const handleSetPassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        await setPassword({
          new_password: newPassword,
        });
        // toast.success("Password set successfully! You can now login with email and password.");
        // Clear password fields after successful update
        setNewPassword("");
        setConfirmPassword("");
        updateUser({ has_password: true });

        // Optionally refresh user data to update has_password status
        // You might want to update the user context here
      } catch (err: any) {
        // toast.error(err?.message || "Failed to set password");
        console.error(err?.message);
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  // Address info section
  const AddressInfo = editMode ? (
    <div className="grid grid-cols-1 gap-4 mt-4">
      <div className="flex flex-col gap-4">
        <TextField
          label="Address Line 1"
          fullWidth
          {...register("address_line1")}
        />
        <TextField
          label="Address Line 2"
          fullWidth
          {...register("address_line2")}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="City" fullWidth {...register("city")} />
        <TextField label="State" fullWidth {...register("state")} />
        <TextField label="Postal Code" fullWidth {...register("postal_code")} />
        <TextField label="Country" fullWidth {...register("country")} />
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
            {profile.country || "_"}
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
    <div className="flex flex-col lg:flex-row lg:items-start gap-4 sm:gap-6 p-0">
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
        <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-center mb-4">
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
                  {profile.city}, {profile.state}, {profile.country}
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
                      {...register("name")}
                    />
                  </div>
                  <TextField
                    label="Date of Birth"
                    type="date"
                    fullWidth
                    error={!!errors.date_of_birth}
                    helperText={errors.date_of_birth?.message}
                    {...register("date_of_birth")}
                  />
                  <TextField
                    label="Company Name"
                    fullWidth
                    error={!!errors.company_name}
                    helperText={errors.company_name?.message}
                    {...register("company_name")}
                  />
                  <TextField
                    label="Phone"
                    fullWidth
                    type="tel"
                    error={!!errors.phone_primary}
                    helperText={errors.phone_primary?.message}
                    {...register("phone_primary")}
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
                    />
                    <TextField
                      label="Address Line 2"
                      fullWidth
                      {...register("address_line2")}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField label="City" fullWidth {...register("city")} />
                    <TextField label="State" fullWidth {...register("state")} />
                    <TextField
                      label="Postal Code"
                      fullWidth
                      {...register("postal_code")}
                    />
                    <TextField
                      label="Country"
                      fullWidth
                      {...register("country")}
                      placeholder="e.g., USA, CAN, GBR"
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
                  <TextField
                    label="Current Password"
                    type="password"
                    autoComplete="current-password"
                    fullWidth
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                )}
                <TextField
                  label="New Password"
                  type="password"
                  autoComplete="new-password"
                  fullWidth
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <TextField
                  label="Confirm Password"
                  type="password"
                  autoComplete="new-password"
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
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
  );
}