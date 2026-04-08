"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import {
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
} from "@ant-design/icons";

import { useAuth } from "@/components/contexts/AuthContext";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { CountrySelect } from "@/components/ui/CountrySelect";
import ChipItems from "@/components/ui/ChipItems";
import Table from "@/components/ui/table/Table";
import ContactInfo from "@/components/ui/ContactInfo";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
import Card from "@/components/ui/site-finder/Card";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import { changePassword, setPassword } from "@/app/api/user/password";
import {
  getUserInfoProfile,
  mockUserInfoProfile,
} from "@/app/api/profiles/user";
import { PersonalInfoFormData } from "@/types/user";
import { UserInfoProfile } from "@/types/user-profile";
import {
  getCountryOptions,
  getCountryName,
  validateEmail,
  getInitials,
} from "@/utils";
import UserProfileAbout from "./UserProfileAbout";
import UserProfileExperience from "./UserProfileExperience";
import UserProfileEducation from "./UserProfileEducation";
import UserProfileSpecialization from "./UserProfileSpecialization";
import UserProfileLanguage from "./UserProfileLanguage";
import UserProfileCErtification from "./UserProfileCertification";
import UserProfileSkill from "./UserProfileSkill";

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

// ─── Card shell (mirrors Card.tsx / AboutCard.tsx exactly) ───────────────────

const cardBase =
  "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

// ─── UserInfoHeader (mirrors SiteInfoHeader structure & icons) ────────────────

type UserInfoHeaderProps = {
  profile: PersonalInfoFormData;
  userInfo: UserInfoProfile;
  getCountryNameFromCode: (code: string | null | undefined) => string;
  onEdit: () => void;
};

function UserInfoHeader({
  profile,
  userInfo,
  getCountryNameFromCode,
  onEdit,
}: UserInfoHeaderProps) {
  const { online_presence } = userInfo;

  const locationParts = [
    profile.city,
    profile.state,
    profile.postal_code,
    getCountryNameFromCode(profile.country),
  ].filter(Boolean);
  const fullAddress = locationParts.join(", ");

  const initials = getInitials(profile.name || "?");

  const socialProfiles: Record<string, string> = {};
  if (online_presence?.linkedin)
    socialProfiles.linkedin = online_presence.linkedin;
  if (online_presence?.twitter)
    socialProfiles.twitter = online_presence.twitter;

  return (
    <div className="flex-1 flex flex-col">
      {/* Name + Edit button — mirrors SiteInfoHeader exactly */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            {profile.profile_photo_medium_url ? (
              <img
                src={profile.profile_photo_medium_url}
                alt={profile.name}
                className="w-16 h-16 rounded-xl object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-[#3B82F6] flex items-center justify-center text-white text-xl font-semibold select-none">
                {initials}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              {profile.name || "—"}
            </h1>
            {userInfo.job_title && (
              <p className="text-sm text-[#3E3E3E]">{userInfo.job_title}</p>
            )}
          </div>
        </div>
        {/* EditOutlined — same as SiteInfoHeader */}
        <button
          onClick={onEdit}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
          title="Edit profile information"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      </div>

      {/* Address — same pattern as SiteInfoHeader */}
      {fullAddress && (
        <div className="text-[#3E3E3E] text-sm mb-2 flex items-start gap-2">
          <EnvironmentOutlined className="text-[#3E3E3E] mt-0.5 flex-shrink-0" />
          <span className="break-words leading-relaxed">{fullAddress}</span>
        </div>
      )}

      {/* Contact — reuses ContactInfo exactly like SiteInfoHeader */}
      <div className="mb-2">
        <div className="flex gap-3 flex-wrap">
          {profile.phone_primary && (
            <ContactInfo
              icon={<PhoneOutlined className="text-sm text-[#4A5565]" />}
              title="Phone"
              value={profile.phone_primary}
              linkType="tel"
              showTitle={false}
            />
          )}
          {profile.email && (
            <ContactInfo
              icon={<MailOutlined className="text-sm text-[#4A5565]" />}
              title="Email"
              value={profile.email}
              linkType="mailto"
              showTitle={false}
            />
          )}
          {online_presence?.website && (
            <ContactInfo
              icon={<GlobalOutlined className="text-sm text-[#4A5565]" />}
              title="Website"
              value={online_presence.website}
              linkType="url"
              showTitle={false}
            />
          )}
        </div>
      </div>

      {/* Social Profiles — reuses SocialProfiles exactly like SiteInfoHeader */}
      {Object.keys(socialProfiles).length > 0 && (
        <div className="flex gap-3 items-center mb-2">
          <SocialProfiles
            socialProfiles={socialProfiles}
            iconOnly={true}
            className=""
          />
        </div>
      )}
    </div>
  );
}

// ─── Modal wrapper (no new component — plain overlay div) ─────────────────────

function EditModal({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      {/* Panel */}
      <div className="relative z-10 bg-white rounded-[12px] border border-solid border-[#DDDDDD] shadow-md w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-[#DDDDDD]">
          <h2 className="text-base font-medium text-[#133882]">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined style={{ fontSize: "16px" }} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

// ─── Shared small helpers ─────────────────────────────────────────────────────

const Divider = () => <div className="border-t border-gray-100 my-3" />;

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

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserSettingsPage() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("user_info");

  // Profile & extended info
  const [profile, setProfile] = useState(initialProfile);
  const [userInfo, setUserInfo] =
    useState<UserInfoProfile>(mockUserInfoProfile);
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  // Modal open states — one per section
  const [editPersonalOpen, setEditPersonalOpen] = useState(false);
  const [editAboutOpen, setEditAboutOpen] = useState(false);
  const [editExperienceOpen, setEditExperienceOpen] = useState(false);
  const [editEducationOpen, setEditEducationOpen] = useState(false);
  const [editSpecializationsOpen, setEditSpecializationsOpen] = useState(false);
  const [editLanguagesOpen, setEditLanguagesOpen] = useState(false);
  const [editCertificationsOpen, setEditCertificationsOpen] = useState(false);
  const [editSkillsOpen, setEditSkillsOpen] = useState(false);
  const [editResearchOpen, setEditResearchOpen] = useState(false);
  const [editOrgsOpen, setEditOrgsOpen] = useState(false);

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

  // Sync formData when modal opens
  const openPersonalEdit = () => {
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
    setEditPersonalOpen(true);
  };

  // ── Handlers ─────────────────────────────────────────────────────────────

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
        setEditPersonalOpen(false);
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
      {/* ── Top Profile Card — same shell as Card.tsx / SiteInfoHeader ──────── */}
      <div className={`${cardBase} p-4 mb-6`}>
        <UserInfoHeader
          profile={profile}
          userInfo={userInfo}
          getCountryNameFromCode={getCountryNameFromCode}
          onEdit={openPersonalEdit}
        />
      </div>

      {/* ── Tabs — same pattern as site profile page ──────────────────────── */}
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
          {/* About — uses Card.tsx shell with EditOutlined absolute top-right */}
          <UserProfileAbout
            userInfo={userInfo}
            setEditAboutOpen={setEditAboutOpen}
          />

          {/* Experience */}
          <UserProfileExperience
            userInfo={userInfo}
            setEditExperienceOpen={setEditExperienceOpen}
          />

          {/* Education */}
          <UserProfileEducation
            userInfo={userInfo}
            setEditEducationOpen={setEditEducationOpen}
          />

          {/* Specializations — mirrors AboutCard chip pattern */}
          <UserProfileSpecialization
            userInfo={userInfo}
            setEditSpecializationsOpen={setEditSpecializationsOpen}
          />

          {/* Languages */}
          <UserProfileLanguage
            userInfo={userInfo}
            setEditLanguagesOpen={setEditLanguagesOpen}
          />

          {/* Certifications */}
          <UserProfileCErtification
            userInfo={userInfo}
            setEditCertificationsOpen={setEditCertificationsOpen}
          />

          {/* Skills */}
          <UserProfileSkill
            userInfo={userInfo}
            setEditSkillsOpen={setEditSkillsOpen}
          />

          {/* Research & Publications */}
          <div className={`${cardBase}`}>
            <button
              onClick={() => setEditResearchOpen(true)}
              className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
              title="Edit Research & Publications"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
            <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
              Research &amp; Publications
            </h3>
            <div className="px-4 sm:px-8">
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
            </div>
          </div>

          {/* Associated Organizations */}
          <div className={`${cardBase}`}>
            <button
              onClick={() => setEditOrgsOpen(true)}
              className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
              title="Edit Associated Organizations"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
            <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
              Associated Organizations
            </h3>
            <div className="px-4 sm:px-8">
              <Table
                id="associated-orgs-table"
                columns={[
                  {
                    label: "Organization",
                    accessor: "name",
                    sortable: true,
                    renderCell: (row: any) => (
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#101828] truncate">
                          {row.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {row.role}
                          {row.department ? ` · ${row.department}` : ""}
                        </p>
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
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PRIVATE TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "private" && (
        <div className="space-y-6">
          {/* Account & Security */}
          <div className={`${cardBase}`}>
            <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
              Account &amp; Security
            </h3>
            <div className="px-4 sm:px-8">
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
            </div>
          </div>

          {/* Change / Set Password */}
          <div className={`${cardBase}`}>
            <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
              {shouldShowSetPassword ? "Set Password" : "Change Password"}
            </h3>
            <div className="px-4 sm:px-8">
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
                        <Req
                          met={passwordLength}
                          label="At least 8 characters"
                        />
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
            </div>
          </div>

          {/* Notification Preferences */}
          <div className={`${cardBase}`}>
            <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
              Notification Preferences
            </h3>
            <div className="px-4 sm:px-8">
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
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          EDIT MODALS
      ══════════════════════════════════════════════════════════════════════ */}

      {/* Personal Info modal */}
      <EditModal
        title="Edit Personal Information"
        open={editPersonalOpen}
        onClose={() => setEditPersonalOpen(false)}
      >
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
              onChange={(e) => handleChange("date_of_birth", e.target.value)}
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
              onChange={(e) => handleChange("company_name", e.target.value)}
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
              onChange={(e) => handleChange("phone_primary", e.target.value)}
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
          <div className="mt-4 flex flex-col gap-4">
            <TextField
              label="Address Line 1"
              fullWidth
              showCounter
              maxLength={150}
              value={formData.address_line1}
              onChange={(e) => handleChange("address_line1", e.target.value)}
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
              onChange={(e) => handleChange("address_line2", e.target.value)}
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
                onChange={(e) => handleChange("postal_code", e.target.value)}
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
              onClick={() => setEditPersonalOpen(false)}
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
      </EditModal>

      {/* About modal — placeholder */}
      <EditModal
        title="Edit About"
        open={editAboutOpen}
        onClose={() => setEditAboutOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: About edit form</p>
      </EditModal>

      {/* Experience modal — placeholder */}
      <EditModal
        title="Edit Experience"
        open={editExperienceOpen}
        onClose={() => setEditExperienceOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Experience edit form</p>
      </EditModal>

      {/* Education modal — placeholder */}
      <EditModal
        title="Edit Education"
        open={editEducationOpen}
        onClose={() => setEditEducationOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Education edit form</p>
      </EditModal>

      {/* Specializations modal — placeholder */}
      <EditModal
        title="Edit Specializations"
        open={editSpecializationsOpen}
        onClose={() => setEditSpecializationsOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Specializations edit form</p>
      </EditModal>

      {/* Languages modal — placeholder */}
      <EditModal
        title="Edit Languages"
        open={editLanguagesOpen}
        onClose={() => setEditLanguagesOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Languages edit form</p>
      </EditModal>

      {/* Certifications modal — placeholder */}
      <EditModal
        title="Edit Certifications"
        open={editCertificationsOpen}
        onClose={() => setEditCertificationsOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Certifications edit form</p>
      </EditModal>

      {/* Skills modal — placeholder */}
      <EditModal
        title="Edit Skills"
        open={editSkillsOpen}
        onClose={() => setEditSkillsOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Skills edit form</p>
      </EditModal>

      {/* Research modal — placeholder */}
      <EditModal
        title="Edit Research & Publications"
        open={editResearchOpen}
        onClose={() => setEditResearchOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Research edit form</p>
      </EditModal>

      {/* Associated Orgs modal — placeholder */}
      <EditModal
        title="Edit Associated Organizations"
        open={editOrgsOpen}
        onClose={() => setEditOrgsOpen(false)}
      >
        <p className="text-sm text-gray-500">TODO: Organizations edit form</p>
      </EditModal>
    </div>
  );
}
