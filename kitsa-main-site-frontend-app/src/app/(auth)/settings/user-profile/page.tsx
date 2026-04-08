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
import {
  EducationEntry,
  ExperienceEntry,
  UserInfoProfile,
  PublicationEntry,
} from "@/types/user-profile";
import {
  getCountryOptions,
  getCountryName,
  validateEmail,
  getInitials,
} from "@/utils";
import UserProfileAbout from "@/components/ui/user-profile/UserProfileAbout";
import UserProfileExperience from "@/components/ui/user-profile/UserProfileExperience";
import UserProfileEducation from "@/components/ui/user-profile/UserProfileEducation";
import UserProfileSpecialization from "@/components/ui/user-profile/UserProfileSpecialization";
import UserProfileLanguage from "@/components/ui/user-profile/UserProfileLanguage";
import UserProfileCErtification from "@/components/ui/user-profile/UserProfileCertification";
import UserProfileSkill from "@/components/ui/user-profile/UserProfileSkill";
import UserProfilePublications from "@/components/ui/user-profile/UserProfilePublications";
import UserProfileAssociatedOrganizations from "@/components/ui/user-profile/UserProfileAssociatedOrganizations";
import UserAccountSecurityForm from "@/components/ui/user-profile/UserAccountSecurityForm";
import UserPasswordUpdateForm from "@/components/ui/user-profile/UserPasswordUpdateForm";
import UserNotificationSettings from "@/components/ui/user-profile/UserNotificationSettings";
import ProfilePersonalInfoEditModal from "@/components/ui/user-profile/ProfilePersonalInfoEditModal";
import UserProfileAboutEditModal from "@/components/ui/user-profile/UserProfileAboutEditModal";
import UserProfileExperienceEditModal from "@/components/ui/user-profile/UserProfileExperienceEditModal";
import UserProfileEducationEditModal from "@/components/ui/user-profile/UserProfileEducationEditModal";
import UserProfileExpertiseCard from "@/components/ui/user-profile/UserProfileExpertise";
import UserProfileExpertiseEditModal from "@/components/ui/user-profile/UserProfileExpertiseEditModal";
import UserProfileResearchEditModal from "@/components/ui/user-profile/UserProfileResearchEditModal";
import UserProfileOrgsEditModal from "@/components/ui/user-profile/UserProfileOrgsEditModal";

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Shared small helpers ─────────────────────────────────────────────────────

const Divider = () => <div className="border-t border-gray-100 my-3" />;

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

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);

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

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleSavePersonalInfo = async (data: PersonalInfoFormData) => {
    try {
      setIsProfileUpdating(true);
      if (user?.id) {
        await updateUserProfile({
          user_id: user.id,
          name: data.name,
          email: data.email,
          company_name: data.company_name || "",
          date_of_birth: data.date_of_birth || null,
          phone_primary: data.phone_primary || "",
          address_line1: data.address_line1 || "",
          address_line2: data.address_line2 || "",
          city: data.city || "",
          state: data.state || "",
          postal_code: data.postal_code || "",
          country: data.country || null,
        });
        setProfile((prev) => ({ ...prev, ...data }));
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

  const handleSaveAbout = async (data: {
    job_title: string;
    bio: string;
    website: string;
    linkedin: string;
    twitter: string;
  }) => {
    try {
      setIsProfileUpdating(true);
      // TODO: replace with real API call when endpoint is available
      setUserInfo((prev) => ({
        ...prev,
        job_title: data.job_title,
        bio: data.bio,
        online_presence: {
          ...prev.online_presence,
          website: data.website,
          linkedin: data.linkedin,
          twitter: data.twitter,
        },
      }));
      setEditAboutOpen(false);
      showSuccessToast("About updated successfully!");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update about. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleSaveExperience = async (items: Array<ExperienceEntry>) => {
    try {
      setIsProfileUpdating(true);
      // TODO: replace with real API call when endpoint is available
      setUserInfo((prev) => ({
        ...prev,
        experience: items,
      }));
      setEditExperienceOpen(false);
      showSuccessToast("Experience updated successfully!");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update experience. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleSaveEducation = async (items: Array<EducationEntry>) => {
    try {
      setIsProfileUpdating(true);
      // TODO: replace with real API call when endpoint is available
      setUserInfo((prev) => ({
        ...prev,
        education: items,
      }));
      setEditEducationOpen(false);
      showSuccessToast("Education updated successfully!");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update education. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleSaveExpertise = async (data: {
    specializations: { label: string; value: string }[];
    languages: { label: string; value: string }[];
    skills: { label: string; value: string }[];
    certifications: { label: string; value: string }[];
  }) => {
    try {
      setIsProfileUpdating(true);
      // TODO: replace with real API call when endpoint is available
      setUserInfo((prev) => ({
        ...prev,
        specializations: data.specializations.map((s) => s.value),
        languages: data.languages.map((l) => l.value),
        skills: data.skills.map((s) => s.value),
        certifications: data.certifications.map((c) => c.value),
      }));
      setEditSpecializationsOpen(false);
      showSuccessToast("Expertise & skills updated successfully!");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update expertise. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleSaveResearch = async (items: PublicationEntry[]) => {
    try {
      setIsProfileUpdating(true);
      // TODO: replace with real API call when endpoint is available
      setUserInfo((prev) => ({ ...prev, publications: items }));
      setEditResearchOpen(false);
      showSuccessToast("Research & publications updated successfully!");
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update publications. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleToggleOrgVisibility = async (
    orgId: string,
    isActive: boolean
  ) => {
    // TODO: replace with real API call when endpoint is available
    setUserInfo((prev) => ({
      ...prev,
      associated_orgs: (prev.associated_orgs || []).map((org) =>
        org.id === orgId ? { ...org, is_active: isActive } : org
      ),
    }));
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
          onEdit={() => setEditPersonalOpen(true)}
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
          {/* <UserProfileSpecialization
            userInfo={userInfo}
            setEditSpecializationsOpen={setEditSpecializationsOpen}
          /> */}

          {/* Languages */}
          {/* <UserProfileLanguage
            userInfo={userInfo}
            setEditLanguagesOpen={setEditLanguagesOpen}
          /> */}

          {/* Certifications */}
          {/* <UserProfileCErtification
            userInfo={userInfo}
            setEditCertificationsOpen={setEditCertificationsOpen}
          /> */}

          {/* Skills */}
          {/* <UserProfileSkill
            userInfo={userInfo}
            setEditSkillsOpen={setEditSkillsOpen}
          /> */}

          {/* Expertise & Skills card */}
          <UserProfileExpertiseCard
            userInfo={userInfo}
            cardBase={cardBase}
            onEdit={() => setEditSpecializationsOpen(true)}
          />

          {/* Research & Publications */}
          <UserProfilePublications
            userInfo={userInfo}
            setEditResearchOpen={setEditResearchOpen}
          />

          {/* Associated Organizations */}
          {/* <UserProfileAssociatedOrganizations
            userInfo={userInfo}
            setEditOrgsOpen={setEditOrgsOpen}
          /> */}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PRIVATE TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "private" && (
        <div className="space-y-6">
          {/* Account & Security */}
          <UserAccountSecurityForm
            profile={profile}
            shouldShowSetPassword={shouldShowSetPassword}
          />

          {/* Change / Set Password */}
          <UserPasswordUpdateForm
            shouldShowSetPassword={shouldShowSetPassword}
            handlePasswordFormSubmit={handlePasswordFormSubmit}
            isPasswordUpdating={isPasswordUpdating}
          />

          {/* Notification Preferences */}
          <UserNotificationSettings
            notifications={notifications}
            setNotifications={setNotifications}
          />
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          EDIT MODALS
      ══════════════════════════════════════════════════════════════════════ */}

      {/* Personal Info modal */}
      <ProfilePersonalInfoEditModal
        isOpen={editPersonalOpen}
        onClose={() => setEditPersonalOpen(false)}
        initialData={profile}
        onConfirm={handleSavePersonalInfo}
        loading={isProfileUpdating}
      />

      {/* About modal — placeholder */}
      <UserProfileAboutEditModal
        isOpen={editAboutOpen}
        onClose={() => setEditAboutOpen(false)}
        userInfo={userInfo}
        onConfirm={handleSaveAbout}
        loading={isProfileUpdating}
      />

      {/* Experience modal — placeholder */}
      <UserProfileExperienceEditModal
        isOpen={editExperienceOpen}
        onClose={() => setEditExperienceOpen(false)}
        userInfo={userInfo}
        onConfirm={handleSaveExperience}
        loading={isProfileUpdating}
      />

      {/* Education modal — placeholder */}
      <UserProfileEducationEditModal
        isOpen={editEducationOpen}
        onClose={() => setEditEducationOpen(false)}
        userInfo={userInfo}
        onConfirm={handleSaveEducation}
        loading={isProfileUpdating}
      />

      <UserProfileExpertiseEditModal
        isOpen={editSpecializationsOpen}
        onClose={() => setEditSpecializationsOpen(false)}
        userInfo={userInfo}
        onConfirm={handleSaveExpertise}
        loading={isProfileUpdating}
      />

      {/* Research modal */}
      <UserProfileResearchEditModal
        isOpen={editResearchOpen}
        onClose={() => setEditResearchOpen(false)}
        userInfo={userInfo}
        onConfirm={handleSaveResearch}
        loading={isProfileUpdating}
      />

      {/* Associated Orgs modal */}
      <UserProfileOrgsEditModal
        isOpen={editOrgsOpen}
        onClose={() => setEditOrgsOpen(false)}
        userInfo={userInfo}
        onToggleVisibility={handleToggleOrgVisibility}
        loading={isProfileUpdating}
      />
    </div>
  );
}
