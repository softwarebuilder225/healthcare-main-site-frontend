"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Icon } from "@iconify/react";
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from "@ant-design/icons";

import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { CountrySelect } from "@/components/ui/CountrySelect";
import ChipItems from "@/components/ui/ChipItems";
import Table from "@/components/ui/table/Table";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import { changePassword, setPassword } from "@/app/api/user/password";
import {
  getUserInfoProfile,
  mockUserInfoProfile,
} from "@/app/api/profiles/user";
import { PersonalInfoFormData, Profile } from "@/types/user";
import { UserInfoProfile } from "@/types/user-profile";
import {
  getCountryOptions,
  getCountryName,
  validateEmail,
  getInitials,
} from "@/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type FormValidationErrors = {
  [K in keyof PersonalInfoFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof PersonalInfoFormData]: boolean;
};

type ActiveTab = "user_info" | "private";

// ─── Constants ────────────────────────────────────────────────────────────────

const initialProfile: PersonalInfoFormData = {
  name: "",
  profile_photo_medium_url: "",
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

const initialErrors: FormValidationErrors = {
  name: { error: false, message: "" },
  profile_photo_medium_url: { error: false, message: "" },
  email: { error: false, message: "" },
  company_name: { error: false, message: "" },
  date_of_birth: { error: false, message: "" },
  phone_primary: { error: false, message: "" },
  address_line1: { error: false, message: "" },
  address_line2: { error: false, message: "" },
  city: { error: false, message: "" },
  state: { error: false, message: "" },
  postal_code: { error: false, message: "" },
  country: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  name: false,
  profile_photo_medium_url: false,
  email: false,
  company_name: false,
  date_of_birth: false,
  phone_primary: false,
  address_line1: false,
  address_line2: false,
  city: false,
  state: false,
  postal_code: false,
  country: false,
};

// ─── UserInfoHeader (inline, mirrors SiteInfoHeader pattern) ─────────────────

type UserInfoHeaderProps = {
  profile: PersonalInfoFormData;
  userInfo: UserInfoProfile;
  getCountryNameFromCode: (code: string | null | undefined) => string;
  isPublic: boolean;
  onTogglePublic: () => void;
  onEdit: () => void;
};

function UserInfoHeader({
  profile,
  userInfo,
  getCountryNameFromCode,
  isPublic,
  onTogglePublic,
  onEdit,
}: UserInfoHeaderProps) {
  const { online_presence } = userInfo;

  const locationParts = [
    profile.city,
    profile.state,
    getCountryNameFromCode(profile.country),
  ].filter(Boolean);
  const location = locationParts.join(", ");

  const initials = getInitials(profile.name || "?");

  return (
    <div className="flex items-start gap-4">
      {/* Avatar + Public toggle stacked */}
      <div className="relative flex-shrink-0 flex flex-col items-center gap-2">
        {profile.profile_photo_medium_url ? (
          <img
            src={profile.profile_photo_medium_url}
            alt={profile.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover"
          />
        ) : (
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#3B82F6] flex items-center justify-center text-white text-xl font-semibold select-none">
            {initials}
          </div>
        )}
        {/* Camera button */}
        <button
          type="button"
          className="absolute top-[52px] sm:top-[68px] -right-1 bg-white border border-gray-200 rounded-full p-1 shadow-sm hover:bg-gray-50 transition-colors"
          aria-label="Change profile photo"
        >
          <Icon icon="tabler:camera" className="w-3 h-3 text-gray-500" />
        </button>

        {/* Public / Private toggle pill */}
        <button
          type="button"
          onClick={onTogglePublic}
          className="flex items-center gap-1.5 mt-1"
          aria-label={
            isPublic ? "Set profile to private" : "Set profile to public"
          }
        >
          <span className="text-xs text-gray-500 font-medium">
            {isPublic ? "Public" : "Private"}
          </span>
          {/* Toggle track */}
          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              isPublic ? "bg-[#3B82F6]" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                isPublic ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </span>
        </button>
      </div>

      {/* ...existing code... (rest of info section unchanged) */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#101828] truncate">
              {profile.name || "—"}
            </h2>
            {userInfo.job_title && (
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                {userInfo.job_title}
              </p>
            )}
            {location && (
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                <Icon icon="tabler:map-pin" className="w-3 h-3 flex-shrink-0" />
                <span>{location}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded flex-shrink-0"
            aria-label="Edit profile"
          >
            <Icon icon="tabler:edit" className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2 flex flex-col gap-1">
          {profile.phone_primary && (
            <a
              href={`tel:${profile.phone_primary}`}
              className="flex items-center gap-1.5 text-xs text-[#3B82F6] hover:underline w-fit"
            >
              <Icon icon="tabler:phone" className="w-3 h-3 flex-shrink-0" />
              <span>{profile.phone_primary}</span>
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-1.5 text-xs text-[#3B82F6] hover:underline w-fit"
            >
              <Icon icon="tabler:mail" className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{profile.email}</span>
            </a>
          )}
          {online_presence?.website && (
            <a
              href={`https://${online_presence.website}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-[#3B82F6] hover:underline w-fit"
            >
              <Icon icon="tabler:world" className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{online_presence.website}</span>
            </a>
          )}
        </div>

        {(online_presence?.linkedin || online_presence?.twitter) && (
          <div className="flex items-center gap-3 mt-2">
            {online_presence?.linkedin && (
              <a
                href={`https://${online_presence.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#3B82F6] hover:text-[#2563EB] transition-colors"
                aria-label="LinkedIn"
              >
                <Icon icon="tabler:brand-linkedin" className="w-4 h-4" />
              </a>
            )}
            {online_presence?.twitter && (
              <a
                href={`https://twitter.com/${online_presence.twitter.replace(
                  "@",
                  ""
                )}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#3B82F6] hover:text-[#2563EB] transition-colors"
                aria-label="Twitter"
              >
                <Icon icon="tabler:brand-twitter" className="w-4 h-4" />
              </a>
            )}
          </div>
        )}

        <div className="mt-3">
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs border border-gray-300 rounded-full px-3 py-1.5 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <Icon icon="tabler:external-link" className="w-3 h-3" />
            View Public Profile
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Small reusable helpers ───────────────────────────────────────────────────

/** Section card consistent with the site profile page pattern */
function SectionCard({
  icon,
  title,
  onEdit,
  children,
  className = "",
}: {
  icon: string;
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <MainCard
      className={`p-4 ${className}`}
      border={true}
      boxShadow={true}
      rounded="rounded-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon icon={icon} className="w-4 h-4 text-[#133882]" />
          <h2 className="text-base font-medium text-[#133882]">{title}</h2>
        </div>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded"
            aria-label={`Edit ${title}`}
          >
            <Icon icon="tabler:edit" className="w-4 h-4" />
          </button>
        )}
      </div>
      {children}
    </MainCard>
  );
}

const Divider = () => <div className="border-t border-gray-100 my-3" />;

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        checked ? "bg-[#3B82F6]" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function Req({ met, label }: { met: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      {met ? (
        <CheckOutlined className="text-[#475569] flex-shrink-0" />
      ) : (
        <CloseOutlined className="text-red-500 flex-shrink-0" />
      )}
      <span className="text-xs">{label}</span>
    </li>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserSettingsPage() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("user_info");

  // Profile & extended info
  const [profile, setProfile] = useState(initialProfile);
  const [userInfo, setUserInfo] =
    useState<UserInfoProfile>(mockUserInfoProfile);
  const [editMode, setEditMode] = useState(false);
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  // Form
  const [formData, setFormData] =
    useState<PersonalInfoFormData>(initialProfile);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isProfilePublic, setIsProfilePublic] = useState(true); // ← add

  const handleTogglePublic = () => {
    setIsProfilePublic((prev) => !prev);
    // TODO: persist to API when endpoint is ready
  };

  // Notifications (mock)
  const [notifications, setNotifications] = useState({
    email_trial_invitations: true,
    weekly_digest: true,
    push_messages: false,
    protocol_updates: true,
  });

  const hasFetchedProfile = useRef(false);
  const shouldShowSetPassword =
    user?.has_password === false && user?.provider === "google";

  const countryOptions = useMemo(() => getCountryOptions(), []);

  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();
    return {
      maxDate: new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
      )
        .toISOString()
        .split("T")[0],
      minDate: new Date(
        today.getFullYear() - 120,
        today.getMonth(),
        today.getDate()
      )
        .toISOString()
        .split("T")[0],
    };
  }, []);

  const getCountryNameFromCode = (code: string | null | undefined) =>
    getCountryName(code, countryOptions);

  // ── Validation ───────────────────────────────────────────────────────────

  const validatePhone = (phone: string) =>
    !phone || /^(\+)?\d{1,17}$/.test(phone);
  const validateCountry = (country: string) =>
    !country || /^[A-Z]{3}$/.test(country.toUpperCase());

  const validateField = (field: keyof FormValidationErrors, value: string) => {
    const setError = (msg: string) =>
      setErrors((prev) => ({
        ...prev,
        [field]: { error: !!msg, message: msg },
      }));

    switch (field) {
      case "name":
        if (!value.trim()) return setError("Full Name is required");
        if (value.trim().length < 2)
          return setError("Name must be at least 2 characters");
        if (!/^[a-zA-Z\s'-]+$/.test(value))
          return setError(
            "Name can only contain letters, spaces, hyphens, and apostrophes"
          );
        return setError("");
      case "email":
        if (!value.trim()) return setError("Email is required");
        if (!validateEmail(value))
          return setError("Must be a valid email address");
        return setError("");
      case "phone_primary":
        return setError(
          validatePhone(value)
            ? ""
            : "Phone must start with optional + and contain 1-17 digits"
        );
      case "country":
        return setError(
          validateCountry(value)
            ? ""
            : "Country must be a valid 3-letter ISO code"
        );
      default:
        return setError("");
    }
  };

  const validateFields = (): boolean => {
    (Object.keys(formData) as (keyof FormValidationErrors)[]).forEach((f) =>
      validateField(f, formData[f])
    );
    return (
      Boolean(formData.name.trim()) &&
      formData.name.trim().length >= 2 &&
      /^[a-zA-Z\s'-]+$/.test(formData.name) &&
      Boolean(formData.email.trim()) &&
      validateEmail(formData.email) &&
      validatePhone(formData.phone_primary) &&
      validateCountry(formData.country)
    );
  };

  const handleBlur = (field: keyof FormTouchedFields) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  const handleChange = (field: keyof PersonalInfoFormData, value: string) => {
    const transformed =
      field === "country" && value ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [field]: transformed }));
    if (["name", "email"].includes(field) || touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }));
      validateField(field as keyof FormValidationErrors, transformed);
    }
  };

  const hasFormChanges = () =>
    Object.keys(formData).some(
      (k) =>
        (formData[k as keyof PersonalInfoFormData] || "") !==
        (profile[k as keyof PersonalInfoFormData] || "")
    );

  // ── Effects ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (profile)
      updateUser({
        ...user,
        name: profile.name,
        image: profile.profile_photo_medium_url,
      });
  }, [profile]);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.id && !hasFetchedProfile.current) {
        setLoading(true);
        hasFetchedProfile.current = true;
        try {
          await fetchUser();
          const info = await getUserInfoProfile({ user_id: user.id });
          setUserInfo(info);
        } catch (error) {
          console.error("Error initializing data:", error);
          hasFetchedProfile.current = false;
        } finally {
          setLoading(false);
        }
      } else if (!user?.id) {
        hasFetchedProfile.current = false;
        setProfile(initialProfile);
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.id]);

  const fetchUser = async () => {
    if (user?.id) {
      try {
        const responseData = await getUserProfile({ user_id: user.id });
        setProfile({ ...user, ...responseData });
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch user profile.");
        throw err;
      }
    }
  };

  useEffect(() => {
    if (!editMode) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
        profile_photo_medium_url: profile.profile_photo_medium_url || "",
        company_name: profile.company_name || "",
        date_of_birth: profile.date_of_birth || "",
        phone_primary: profile.phone_primary || "",
        address_line1: profile.address_line1 || "",
        address_line2: profile.address_line2 || "",
        city: profile.city || "",
        state: profile.state || "",
        postal_code: profile.postal_code || "",
        country: profile.country || "",
      });
      setErrors(initialErrors);
      setTouched(initialTouched);
    }
  }, [profile, editMode]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleEditToggle = () => {
    setEditMode(true);
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
      profile_photo_medium_url: profile.profile_photo_medium_url || "",
      company_name: profile.company_name || "",
      date_of_birth: profile.date_of_birth || "",
      phone_primary: profile.phone_primary || "",
      address_line1: profile.address_line1 || "",
      address_line2: profile.address_line2 || "",
      city: profile.city || "",
      state: profile.state || "",
      postal_code: profile.postal_code || "",
      country: profile.country || "",
    });
    setErrors(initialErrors);
    setTouched(initialTouched);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
  };

  const handleSavePersonalInfo = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    const allTouched = Object.keys(formData).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {} as FormTouchedFields
    );
    setTouched(allTouched);
    if (!validateFields()) return;

    try {
      setIsProfileUpdating(true);
      if (user?.id) {
        await updateUserProfile({
          user_id: user.id,
          name: formData.name,
          email: formData.email,
          company_name: formData.company_name || "",
          date_of_birth: formData.date_of_birth || null,
          phone_primary: formData.phone_primary || "",
          address_line1: formData.address_line1 || "",
          address_line2: formData.address_line2 || "",
          city: formData.city || "",
          state: formData.state || "",
          postal_code: formData.postal_code || "",
          country: formData.country || null,
        });
        setProfile((prev) => ({ ...prev, ...formData }));
        setEditMode(false);
        showSuccessToast("Profile updated successfully!");
      }
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update profile. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handlePasswordInputChange = (
    field: "current" | "new" | "confirm",
    value: string
  ) => {
    if (field === "current") setCurrentPassword(value);
    else if (field === "new") setNewPassword(value);
    else setConfirmPassword(value);
  };

  const handleUpdatePassword = async () => {
    if (!user?.id) return;
    try {
      setIsPasswordUpdating(true);
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      showSuccessToast("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update password. Please try again."
      );
    } finally {
      setIsPasswordUpdating(false);
    }
  };

  const handleSetPassword = async () => {
    if (!user?.id) return;
    try {
      setIsPasswordUpdating(true);
      await setPassword({ new_password: newPassword });
      showSuccessToast(
        "Password set successfully! You can now login with email and password."
      );
      setNewPassword("");
      setConfirmPassword("");
      updateUser({ has_password: true });
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to set password. Please try again."
      );
    } finally {
      setIsPasswordUpdating(false);
    }
  };

  const handlePasswordFormSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (allRequirementsMet && !isPasswordUpdating) {
      shouldShowSetPassword
        ? await handleSetPassword()
        : await handleUpdatePassword();
    }
  };

  // ── Password requirements ─────────────────────────────────────────────────

  const passwordLength = newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";
  const allRequirementsMet = shouldShowSetPassword
    ? passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch
    : passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch &&
      currentPassword !== "";

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* ── Top Profile Card ──────────────────────────────────────────────── */}
      <MainCard
        className="p-6 mb-6"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
        <UserInfoHeader
          profile={profile}
          userInfo={userInfo}
          getCountryNameFromCode={getCountryNameFromCode}
          isPublic={isProfilePublic} // ← add
          onTogglePublic={handleTogglePublic} // ← add
          onEdit={handleEditToggle}
        />
      </MainCard>

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="inline-flex items-center text-gray-500 bg-white border border-gray-200 rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
        {(["user_info", "private"] as ActiveTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab ? "text-gray-900 bg-gray-100" : "text-gray-500"
            }`}
          >
            {tab === "user_info" ? "User Info" : "Private"}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          USER INFO TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "user_info" && (
        <div className="space-y-6">
          {/* Personal Info edit form (shown when pencil icon clicked) */}
          {editMode && (
            <MainCard
              className="p-4"
              border={true}
              boxShadow={true}
              rounded="rounded-lg"
            >
              <div className="flex items-center gap-2 mb-4">
                <Icon icon="tabler:user" className="w-4 h-4 text-[#133882]" />
                <h2 className="text-base font-medium text-[#133882]">
                  Personal Information
                </h2>
              </div>
              <form onSubmit={handleSavePersonalInfo}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <TextField
                      label="Full Name"
                      fullWidth
                      required
                      showCounter
                      maxLength={50}
                      minLength={2}
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      onBlur={() => handleBlur("name")}
                      error={touched.name && errors.name.error}
                      helperText={touched.name ? errors.name.message : ""}
                    />
                  </div>
                  <TextField
                    label="Date of Birth"
                    type="date"
                    fullWidth
                    value={formData.date_of_birth}
                    onChange={(e) =>
                      handleChange("date_of_birth", e.target.value)
                    }
                    onBlur={() => handleBlur("date_of_birth")}
                    error={touched.date_of_birth && errors.date_of_birth.error}
                    helperText={
                      touched.date_of_birth ? errors.date_of_birth.message : ""
                    }
                    min={minDate}
                    max={maxDate}
                  />
                  <TextField
                    label="Company Name"
                    fullWidth
                    showCounter
                    maxLength={150}
                    value={formData.company_name}
                    onChange={(e) =>
                      handleChange("company_name", e.target.value)
                    }
                    onBlur={() => handleBlur("company_name")}
                    error={touched.company_name && errors.company_name.error}
                    helperText={
                      touched.company_name ? errors.company_name.message : ""
                    }
                  />
                  <TextField
                    label="Phone"
                    type="tel"
                    fullWidth
                    showCounter
                    maxLength={17}
                    value={formData.phone_primary}
                    onChange={(e) =>
                      handleChange("phone_primary", e.target.value)
                    }
                    onBlur={() => handleBlur("phone_primary")}
                    error={touched.phone_primary && errors.phone_primary.error}
                    helperText={
                      touched.phone_primary ? errors.phone_primary.message : ""
                    }
                  />
                  <TextField
                    label="Email"
                    fullWidth
                    required
                    showCounter
                    maxLength={150}
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    error={touched.email && errors.email.error}
                    helperText={touched.email ? errors.email.message : ""}
                    disabled
                  />
                </div>

                {/* Address */}
                <div className="mt-4 flex flex-col gap-4">
                  <TextField
                    label="Address Line 1"
                    fullWidth
                    showCounter
                    maxLength={150}
                    value={formData.address_line1}
                    onChange={(e) =>
                      handleChange("address_line1", e.target.value)
                    }
                    onBlur={() => handleBlur("address_line1")}
                    error={touched.address_line1 && errors.address_line1.error}
                    helperText={
                      touched.address_line1 ? errors.address_line1.message : ""
                    }
                  />
                  <TextField
                    label="Address Line 2"
                    fullWidth
                    showCounter
                    maxLength={150}
                    value={formData.address_line2}
                    onChange={(e) =>
                      handleChange("address_line2", e.target.value)
                    }
                    onBlur={() => handleBlur("address_line2")}
                    error={touched.address_line2 && errors.address_line2.error}
                    helperText={
                      touched.address_line2 ? errors.address_line2.message : ""
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                      label="City"
                      fullWidth
                      showCounter
                      maxLength={50}
                      value={formData.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                      onBlur={() => handleBlur("city")}
                      error={touched.city && errors.city.error}
                      helperText={touched.city ? errors.city.message : ""}
                    />
                    <TextField
                      label="State"
                      fullWidth
                      showCounter
                      maxLength={50}
                      value={formData.state}
                      onChange={(e) => handleChange("state", e.target.value)}
                      onBlur={() => handleBlur("state")}
                      error={touched.state && errors.state.error}
                      helperText={touched.state ? errors.state.message : ""}
                    />
                    <TextField
                      label="Postal Code"
                      fullWidth
                      showCounter
                      maxLength={50}
                      value={formData.postal_code}
                      onChange={(e) =>
                        handleChange("postal_code", e.target.value)
                      }
                      onBlur={() => handleBlur("postal_code")}
                      error={touched.postal_code && errors.postal_code.error}
                      helperText={
                        touched.postal_code ? errors.postal_code.message : ""
                      }
                    />
                    <CountrySelect
                      label="Country"
                      value={formData.country || ""}
                      onChange={(v) => handleChange("country", v)}
                      onBlur={() => handleBlur("country")}
                      error={touched.country && errors.country.error}
                      helperText={touched.country ? errors.country.message : ""}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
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
                    disabled={!hasFormChanges()}
                    className="w-full sm:w-auto order-1 sm:order-2"
                    endIcon={
                      isProfileUpdating ? (
                        <Spin size="small" color="white" />
                      ) : undefined
                    }
                  />
                </div>
              </form>
            </MainCard>
          )}

          {/* About */}
          <SectionCard
            icon="tabler:user-circle"
            title="About"
            onEdit={() => console.log("TODO: edit About")}
          >
            <p className="text-sm text-gray-600 leading-relaxed">
              {userInfo.about || (
                <span className="text-gray-400">No bio added yet.</span>
              )}
            </p>
          </SectionCard>

          {/* Experience */}
          <SectionCard
            icon="tabler:briefcase"
            title="Experience"
            onEdit={() => console.log("TODO: edit Experience")}
          >
            <div className="space-y-0">
              {userInfo.experience?.map((exp, i) => (
                <div key={exp.id ?? i}>
                  {i > 0 && <Divider />}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[#101828]">
                      {exp.title}
                    </span>
                    {exp.is_current && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-xl">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#3B82F6] mt-0.5">
                    {exp.organization}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {exp.start_year} –{" "}
                    {exp.is_current ? "Present" : exp.end_year}
                  </p>
                  {exp.description && (
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Education */}
          <SectionCard
            icon="tabler:school"
            title="Education"
            onEdit={() => console.log("TODO: edit Education")}
          >
            <div className="space-y-0">
              {userInfo.education?.map((edu, i) => (
                <div key={edu.id ?? i}>
                  {i > 0 && <Divider />}
                  <p className="text-sm font-semibold text-[#101828]">
                    {edu.degree}
                  </p>
                  <p className="text-sm text-[#3B82F6]">{edu.institution}</p>
                  {edu.year && (
                    <p className="text-xs text-gray-400 mt-0.5">{edu.year}</p>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Specializations + Languages — 2 col */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <SectionCard
              icon="tabler:award"
              title="Specializations"
              onEdit={() => console.log("TODO: edit Specializations")}
            >
              <div className="flex flex-wrap gap-2">
                {userInfo.specializations?.length ? (
                  <ChipItems items={userInfo.specializations} size="medium" />
                ) : (
                  <span className="text-sm text-gray-400">None added</span>
                )}
              </div>
            </SectionCard>

            <SectionCard
              icon="tabler:language"
              title="Languages"
              onEdit={() => console.log("TODO: edit Languages")}
            >
              <div className="flex flex-wrap gap-2">
                {userInfo.languages?.length ? (
                  <ChipItems items={userInfo.languages} size="medium" />
                ) : (
                  <span className="text-sm text-gray-400">None added</span>
                )}
              </div>
            </SectionCard>
          </div>

          {/* Certifications */}
          <SectionCard
            icon="tabler:certificate"
            title="Certifications"
            onEdit={() => console.log("TODO: edit Certifications")}
          >
            <div className="flex flex-wrap gap-3">
              {userInfo.certifications?.length ? (
                userInfo.certifications.map((c) => (
                  <div key={c} className="flex items-center gap-1.5">
                    <Icon
                      icon="tabler:certificate"
                      className="w-3.5 h-3.5 text-[#3B82F6] flex-shrink-0"
                    />
                    <span className="text-sm text-gray-700">{c}</span>
                  </div>
                ))
              ) : (
                <span className="text-sm text-gray-400">None added</span>
              )}
            </div>
          </SectionCard>

          {/* Skills */}
          <SectionCard
            icon="tabler:tool"
            title="Skills"
            onEdit={() => console.log("TODO: edit Skills")}
          >
            <div className="flex flex-wrap gap-2">
              {userInfo.skills?.length ? (
                <ChipItems items={userInfo.skills} size="medium" />
              ) : (
                <span className="text-sm text-gray-400">None added</span>
              )}
            </div>
          </SectionCard>

          {/* Research & Publications */}
          <SectionCard
            icon="tabler:book"
            title="Research & Publications"
            onEdit={() => console.log("TODO: edit Research & Publications")}
          >
            {/* Impact stats */}
            {userInfo.research_impact && (
              <div className="grid grid-cols-3 divide-x divide-gray-200 border border-gray-200 rounded-xl mb-4">
                {[
                  {
                    label: "Publications",
                    value: userInfo.research_impact.publications,
                  },
                  {
                    label: "Trials Led",
                    value: userInfo.research_impact.trials_led,
                  },
                  {
                    label: "Patients Enrolled",
                    value:
                      userInfo.research_impact.patients_enrolled.toLocaleString(),
                  },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center py-3 px-2"
                  >
                    <span className="text-lg font-bold text-[#101828]">
                      {value}
                    </span>
                    <span className="text-xs text-gray-500 text-center mt-0.5">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Publications table */}
            {userInfo.publications?.length ? (
              <Table
                id="publications-table"
                columns={[
                  {
                    label: "Title",
                    accessor: "title",
                    sortable: true,
                    renderCell: (row: any) => (
                      <div>
                        <p className="text-sm font-medium text-[#101828]">
                          {row.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {row.journal} · {row.year}
                        </p>
                      </div>
                    ),
                  },
                  {
                    label: "Citations",
                    accessor: "citations",
                    sortable: true,
                    renderCell: (row: any) => (
                      <span className="text-sm text-gray-600">
                        {row.citations ?? "—"}
                      </span>
                    ),
                  },
                ]}
                data={userInfo.publications}
                loading={false}
                searchPlaceholder="Search publications..."
                filters={[]}
                onFilterChange={() => {}}
                onApplyFilters={() => {}}
                onRemoveFilter={() => {}}
                onResetFilters={() => {}}
              />
            ) : null}
          </SectionCard>

          {/* Associated Organizations */}
          <SectionCard
            icon="tabler:building"
            title="Associated Organizations"
            onEdit={() => console.log("TODO: edit Associated Organizations")}
          >
            <Table
              id="associated-orgs-table"
              columns={[
                {
                  label: "Organization",
                  accessor: "name",
                  sortable: true,
                  renderCell: (row: any) => (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <Icon
                          icon="tabler:building"
                          className="w-4 h-4 text-[#3B82F6]"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#101828] truncate">
                          {row.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {row.role}
                          {row.department ? ` · ${row.department}` : ""}
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  label: "Since",
                  accessor: "since_year",
                  sortable: true,
                  renderCell: (row: any) => (
                    <span className="text-sm text-gray-500">
                      Since {row.since_year}
                    </span>
                  ),
                },
                {
                  label: "Status",
                  accessor: "is_active",
                  sortable: false,
                  renderCell: (row: any) => (
                    <span
                      className={`text-xs font-medium ${
                        row.is_active ? "text-green-600" : "text-gray-400"
                      }`}
                    >
                      {row.is_active ? "Active" : "Past"}
                    </span>
                  ),
                },
              ]}
              data={userInfo.associated_orgs ?? []}
              loading={false}
              searchPlaceholder="Search organizations..."
              filters={[]}
              onFilterChange={() => {}}
              onApplyFilters={() => {}}
              onRemoveFilter={() => {}}
              onResetFilters={() => {}}
            />
          </SectionCard>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PRIVATE TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "private" && (
        <div className="space-y-6">
          {/* Account & Security */}
          <SectionCard icon="tabler:shield-lock" title="Account & Security">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#101828]">
                  Email Address
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {profile.email || "—"}
                </p>
              </div>
              <Button
                title="Change"
                variant="tertiary"
                size="small"
                onClick={() => console.log("TODO: change email")}
              />
            </div>
            <Divider />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#101828]">
                  {shouldShowSetPassword ? "Set Password" : "Password"}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {shouldShowSetPassword
                    ? "No password set — using Google login"
                    : "Last changed 3 months ago"}
                </p>
              </div>
              <Button
                title="Update"
                variant="tertiary"
                size="small"
                onClick={() => console.log("TODO: scroll to password form")}
              />
            </div>
          </SectionCard>

          {/* Change / Set Password */}
          <MainCard
            className="p-4"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="flex items-center gap-2 mb-4">
              <Icon icon="tabler:lock" className="w-4 h-4 text-[#133882]" />
              <h2 className="text-base font-medium text-[#133882]">
                {shouldShowSetPassword ? "Set Password" : "Change Password"}
              </h2>
            </div>
            {shouldShowSetPassword && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Set up a password</strong> to enable email/password
                  login in addition to your Google account.
                </p>
              </div>
            )}
            <form onSubmit={handlePasswordFormSubmit}>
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
                        onChange={(e) =>
                          handlePasswordInputChange("current", e.target.value)
                        }
                        showCounter={false}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        tabIndex={-1}
                      >
                        {showCurrentPassword ? (
                          <EyeInvisibleOutlined className="text-lg" />
                        ) : (
                          <EyeOutlined className="text-lg" />
                        )}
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
                      onChange={(e) =>
                        handlePasswordInputChange("new", e.target.value)
                      }
                      showCounter={false}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      tabIndex={-1}
                    >
                      {showNewPassword ? (
                        <EyeInvisibleOutlined className="text-lg" />
                      ) : (
                        <EyeOutlined className="text-lg" />
                      )}
                    </button>
                  </div>
                  <div className="relative">
                    <TextField
                      label="Confirm Password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      fullWidth
                      value={confirmPassword}
                      onChange={(e) =>
                        handlePasswordInputChange("confirm", e.target.value)
                      }
                      showCounter={false}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none pt-7"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeInvisibleOutlined className="text-lg" />
                      ) : (
                        <EyeOutlined className="text-lg" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex flex-col w-full lg:max-w-sm">
                  <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full">
                    <div className="font-medium mb-3 text-[#133882] text-sm">
                      Password Requirements
                    </div>
                    <ul className="space-y-3">
                      <Req met={passwordLength} label="At least 8 characters" />
                      <Req met={hasLowercase} label="One lowercase letter" />
                      <Req met={hasUppercase} label="One uppercase letter" />
                      <Req met={hasNumber} label="One number" />
                      <Req
                        met={hasSpecial}
                        label="One special character (e.g. ! @ # $ %)"
                      />
                      <Req met={passwordsMatch} label="Passwords match" />
                    </ul>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-4 sm:mt-6">
                <Button
                  title={
                    shouldShowSetPassword ? "Set Password" : "Update Password"
                  }
                  variant="secondary"
                  size="large"
                  type="submit"
                  disabled={!allRequirementsMet || isPasswordUpdating}
                  className="w-full sm:w-auto"
                  endIcon={
                    isPasswordUpdating ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </form>
          </MainCard>

          {/* Notification Preferences */}
          <SectionCard icon="tabler:bell" title="Notification Preferences">
            {(
              [
                {
                  key: "email_trial_invitations",
                  label: "Email notifications for new trial invitations",
                },
                {
                  key: "weekly_digest",
                  label: "Weekly digest of network activity",
                },
                {
                  key: "push_messages",
                  label: "Push notifications for messages",
                },
                { key: "protocol_updates", label: "Protocol update alerts" },
              ] as { key: keyof typeof notifications; label: string }[]
            ).map(({ key, label }, i) => (
              <div key={key}>
                {i > 0 && <Divider />}
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-700">{label}</span>
                  <Toggle
                    checked={notifications[key]}
                    onChange={() =>
                      setNotifications((prev) => ({
                        ...prev,
                        [key]: !prev[key],
                      }))
                    }
                  />
                </div>
              </div>
            ))}
          </SectionCard>
        </div>
      )}
    </div>
  );
}
