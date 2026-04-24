"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Icon } from "@iconify/react";

import { useAuth } from "@/components/contexts/AuthContext";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  getMyProfile,
  updateMyProfile,
  updateMyLocation,
  updateMyProfileID,
  updateMyProfileVisibility,
  getQADefinitions,
  getMyQA,
  updateMyQA,
} from "@/app/api/user/profile";
import {
  getUserOrgs,
  updateOrgProfileVisibility,
} from "@/app/api/user/orgs";
import { changePassword, setPassword } from "@/app/api/user/password";
import {
  PersonalInfoFormData,
  UserAnswer,
  UserQADefinition,
} from "@/types/user";
import {
  EducationEntry,
  ExperienceEntry,
  UserInfoProfile,
  PublicationEntry,
} from "@/types/user-profile";
import { getCountryOptions, getCountryName } from "@/utils";
import UserProfileInfoHeader from "@/components/ui/user-profile/UserProfileInfoHeader";
import UserProfileAbout from "@/components/ui/user-profile/UserProfileAbout";
import UserProfileExperience from "@/components/ui/user-profile/UserProfileExperience";
import UserProfileEducation from "@/components/ui/user-profile/UserProfileEducation";
import UserProfilePublications from "@/components/ui/user-profile/UserProfilePublications";
import UserProfileExpertiseCard from "@/components/ui/user-profile/UserProfileExpertise";
import UserPasswordUpdateForm from "@/components/ui/user-profile/UserPasswordUpdateForm";
// import UserNotificationSettings from "@/components/ui/user-profile/UserNotificationSettings";
import ProfilePersonalInfoEditModal from "@/components/ui/user-profile/ProfilePersonalInfoEditModal";
import UserProfileAboutEditModal from "@/components/ui/user-profile/UserProfileAboutEditModal";
import UserProfileExperienceEditModal from "@/components/ui/user-profile/UserProfileExperienceEditModal";
import UserProfileEducationEditModal from "@/components/ui/user-profile/UserProfileEducationEditModal";
import UserProfileExpertiseEditModal from "@/components/ui/user-profile/UserProfileExpertiseEditModal";
import UserProfileResearchEditModal from "@/components/ui/user-profile/UserProfileResearchEditModal";
import UserProfileOrgsEditModal from "@/components/ui/user-profile/UserProfileOrgsEditModal";
import UserProfileAssociatedOrganizations from "@/components/ui/user-profile/UserProfileAssociatedOrganizations";
import ProfileIdModal from "@/components/ui/user-profile/ProfileIdModal";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveTab = "user_info" | "security";

// ─── Constants ────────────────────────────────────────────────────────────────

const initialProfile: PersonalInfoFormData = {
  name: "",
  user_uq_id: "",
  profile_id: "",
  profile_photo_medium_url: "",
  email: "",
  company_name: "",
  date_of_birth: "",
  is_profile_visible: false,
  phone_primary: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
};


// ─── Shared small helpers ─────────────────────────────────────────────────────

const Divider = () => <div className="border-t border-gray-100 my-3" />;

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserSettingsPage() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("user_info");

  // Profile & extended info
  const [profile, setProfile] = useState(initialProfile);
  const [userInfo, setUserInfo] = useState<UserInfoProfile>({});
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  // Modal open states — one per section
  const [editPersonalOpen, setEditPersonalOpen] = useState(false);
  const [editAboutOpen, setEditAboutOpen] = useState(false);
  const [editExperienceOpen, setEditExperienceOpen] = useState(false);
  const [editEducationOpen, setEditEducationOpen] = useState(false);
  const [editSpecializationsOpen, setEditSpecializationsOpen] = useState(false);
  const [editResearchOpen, setEditResearchOpen] = useState(false);
  const [editOrgsOpen, setEditOrgsOpen] = useState(false);
  const [editProfileIDOpen, setEditProfileIDOpen] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);

  const [qaDefinitions, setQADefinitions] = useState<UserQADefinition[]>([]);
  const [qaAnswers, setQAAnswers] = useState<UserAnswer>({});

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
          await Promise.all([
            fetchUserQAData(),
            fetchUser(),
            fetchQADefinitions(),
            fetchUserOrgs(),
          ]);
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
        const responseData = await getMyProfile();
        setProfile({ ...user, ...responseData });
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch user profile.");
        throw err;
      }
    }
  };

  const fetchUserOrgs = async () => {
    if (user?.id) {
      try {
        const data = await getUserOrgs({ user_id: user.id });
        const orgs = Array.isArray(data) ? data : data?.orgs ?? [];
        const realOrgs = orgs.filter((org: any) => org.id !== null);
        setUserInfo((prev) => ({
          ...prev,
          associated_orgs: realOrgs.map((org: any) => ({
            id: String(org.org_id ?? org.id),
            name: org.org_name ?? org.name ?? "",
            role: org.role ?? "",
            department: org.department ?? undefined,
            since_year: org.since_year ?? org.joined_year ?? "",
            is_active: org.is_active ?? true,
            is_public: org.is_public ?? false,
            profile_id: org.profile_id ?? undefined,
          })),
        }));
      } catch (err: any) {
        // Non-blocking — silently skip if orgs endpoint fails
        console.warn("Could not load user organizations:", err?.message);
      }
    }
  };

  const fetchQADefinitions = async () => {
    try {
      const { groups = [] } = await getQADefinitions();
      setQADefinitions(groups);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch Q&A definitions.");
    }
  };

  const fetchUserQAData = async () => {
    try {
      const { groups = {} } = await getMyQA();
      setQAAnswers(groups);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch user Q&A data.");
    }
  };

  const handleSaveAnswers = async (answers: Record<string, any>, allowEmpty = false) => {
    try {
      const payload = Object.fromEntries(
        Object.entries(answers).filter(
          ([_, value]) => value !== undefined && value !== null && value !== ""
        )
      );
      // Also include keys whose value is an empty array (e.g. clearing all publications)
      const emptyArrayKeys = Object.fromEntries(
        Object.entries(answers).filter(([_, value]) => Array.isArray(value) && value.length === 0)
      );
      // When allowEmpty is true, also include explicitly null/empty string values (e.g. clearing a bio or URL)
      const emptyStringKeys = allowEmpty
        ? Object.fromEntries(
          Object.entries(answers).filter(([_, value]) => value === null || value === "")
        )
        : {};
      const merged = { ...payload, ...emptyArrayKeys, ...emptyStringKeys };
      if (Object.keys(merged).length > 0) {
        await updateMyQA(merged);
        await fetchUserQAData(); // Refresh answers after update
      }
      // No error toast when nothing changed — saving empty is a valid no-op
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update Q&A answers.");
    }
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleProfilePhotoUpdate = (url: string) => {
    setProfile((prev) => ({ ...prev, profile_photo_medium_url: url }));
  };

  const handleSavePersonalInfo = async (data: PersonalInfoFormData) => {
    try {
      setIsProfileUpdating(true);
      if (user?.id) {
        const saves: Promise<any>[] = [
          updateMyProfile({
            user_id: user.id,
            name: data.name,
            email: data.email,
            company_name: data.company_name || "",
            date_of_birth: data.date_of_birth || null,
          }),
          updateMyLocation(profile.profile_id, {
            phone_primary: data.phone_primary || null,
            address_line1: data.address_line1 || null,
            address_line2: data.address_line2 || null,
            city: data.city || null,
            state: data.state || null,
            postal_code: data.postal_code || null,
            country: data.country || null,
          }),
        ];
        if (data.personal_job_title !== undefined) {
          saves.push(handleSaveAnswers({ personal_job_title: data.personal_job_title }));
        }
        await Promise.all(saves);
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
    personal_job_title?: string;
    personal_bio?: string;
    website_url?: string;
    linkedin_profile_url?: string;
    twitter_profile_url?: string;
  }) => {
    try {
      setIsProfileUpdating(true);
      await handleSaveAnswers(data, true);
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
      await handleSaveAnswers({ personal_experience: items });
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
      await handleSaveAnswers({ personal_education: items });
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
    certifications: import("@/types/user-profile").CertificationEntry[];
  }) => {
    try {
      setIsProfileUpdating(true);
      await handleSaveAnswers({
        personal_specializations: data.specializations.map((s) => s.value),
        personal_languages: data.languages.map((l) => l.value),
        personal_skills: data.skills.map((s) => s.value),
        personal_certifications: data.certifications,
      });

      setEditSpecializationsOpen(false);
      showSuccessToast("Expertise & Skills updated successfully!");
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
      await handleSaveAnswers({ personal_research_publications: items });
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

  const handleProfileIDChange = async (newProfileID: string) => {
    if (!user) return;
    try {
      setIsProfileUpdating(true);
      await updateMyProfileID(profile.profile_id, newProfileID);
      setProfile((prev) => ({ ...prev, profile_id: newProfileID }));
      showSuccessToast("Profile URL updated successfully!");
      setEditProfileIDOpen(false);
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to update profile URL. Please try again."
      );
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleToggleProfilePublic = async (newVal: boolean) => {
    setIsProfileUpdating(true);
    try {
      await updateMyProfileVisibility(user!.id, newVal);
      setProfile({
        ...profile,
        is_profile_visible: newVal,
      });
      showSuccessToast(
        `Profile set to ${newVal ? "Public" : "Private"} successfully`
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update profile visibility");
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleToggleOrgVisibility = async (
    orgId: string,
    isPublic: boolean
  ) => {
    await updateOrgProfileVisibility(orgId, isPublic);
    // Optimistically update local state immediately
    setUserInfo((prev) => ({
      ...prev,
      associated_orgs: (prev.associated_orgs || []).map((org) =>
        org.id === orgId ? { ...org, is_public: isPublic } : org
      ),
    }));
    // Re-fetch to ensure chips are fully in sync with server state
    await fetchUserOrgs();
  };

  const handleUpdatePassword = async () => {
    if (!user?.id) {
      showErrorToast("User session not found. Please refresh and try again.");
      return;
    }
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
    if (!user?.id) {
      showErrorToast("User session not found. Please refresh and try again.");
      return;
    }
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
    if (isPasswordUpdating) return;
    if (!allRequirementsMet) {
      showErrorToast("Please meet all password requirements before submitting.");
      return;
    }
    shouldShowSetPassword
      ? await handleSetPassword()
      : await handleUpdatePassword();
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
      <div className="w-full max-w-5xl mx-auto space-y-6 animate-pulse">
        {/* Profile card skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-md p-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-200 rounded w-48" />
              <div className="h-4 bg-gray-100 rounded w-32" />
              <div className="h-4 bg-gray-100 rounded w-56" />
            </div>
          </div>
        </div>
        {/* Tab bar skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 h-11 w-52" />
        {/* Section cards skeleton */}
        {[180, 220, 160].map((h, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-md p-6 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-28" />
            <div className="h-3 bg-gray-100 rounded w-full" />
            <div className="h-3 bg-gray-100 rounded w-5/6" />
            <div className="h-3 bg-gray-100 rounded w-4/6" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* ── Top Profile Card — same shell as Card.tsx / SiteInfoHeader ──────── */}
      <ProfileCard className="px-5 py-5 mb-6">
        <UserProfileInfoHeader
          profile={profile}
          editable
          answers={qaAnswers}
          getCountryNameFromCode={getCountryNameFromCode}
          onEdit={() => setEditPersonalOpen(true)}
          onProfilePhotoUpdate={handleProfilePhotoUpdate}
          onEditProfileId={() => {
            setEditProfileIDOpen(true);
          }}
          qrCodeUrl={profile.qr_code_url}
          isProfilePublic={profile.is_profile_visible || false}
          isProfilePublicToggling={isProfileUpdating}
          onToggleProfilePublic={handleToggleProfilePublic}
          viewProfileHref={user?.id ? `/u/${profile.profile_id}` : undefined}
        />
      </ProfileCard>

      {/* ── Tabs — same pattern as site profile page ──────────────────────── */}
      <div className="inline-flex items-center bg-white border border-gray-200 rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("user_info")}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "user_info" ? "text-blue-600 bg-blue-50 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
        >
          <Icon icon="tabler:user" className="w-4 h-4" />
          User Info
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "security" ? "text-blue-600 bg-blue-50 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
        >
          <Icon icon="tabler:shield-lock" className="w-4 h-4" />
          Security
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          USER INFO TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "user_info" && (
        <div className="space-y-6">
          {/* About — uses Card.tsx shell with EditOutlined absolute top-right */}
          <UserProfileAbout
            answers={qaAnswers}
            editable
            setEditAboutOpen={setEditAboutOpen}
          />

          {/* Experience */}
          <UserProfileExperience
            answers={qaAnswers}
            editable
            setEditExperienceOpen={setEditExperienceOpen}
          />

          {/* Education */}
          <UserProfileEducation
            answers={qaAnswers}
            editable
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
            answers={qaAnswers}
            editable
            onEdit={() => setEditSpecializationsOpen(true)}
          />

          {/* Research & Publications */}
          <UserProfilePublications
            answers={qaAnswers}
            editable
            setEditResearchOpen={setEditResearchOpen}
          />

          {/* Associated Organizations */}
          {(userInfo.associated_orgs?.length ?? 0) > 0 && (
            <UserProfileAssociatedOrganizations
              userInfo={userInfo}
              setEditOrgsOpen={setEditOrgsOpen}
            />
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          PRIVATE TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "security" && (
        <div className="space-y-6">
          {/* Account & Security */}
          {/* <UserAccountSecurityForm
            profile={profile}
            shouldShowSetPassword={shouldShowSetPassword}
          /> */}

          {/* Change / Set Password */}
          <UserPasswordUpdateForm
            shouldShowSetPassword={shouldShowSetPassword}
            handlePasswordFormSubmit={handlePasswordFormSubmit}
            isPasswordUpdating={isPasswordUpdating}
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            allRequirementsMet={allRequirementsMet}
          />

          {/* Notification Preferences */}
          {/* <UserNotificationSettings
            notifications={notifications}
            setNotifications={setNotifications}
          /> */}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          EDIT MODALS
      ══════════════════════════════════════════════════════════════════════ */}

      {/* Personal Info modal */}
      <ProfilePersonalInfoEditModal
        isOpen={editPersonalOpen}
        onClose={() => setEditPersonalOpen(false)}
        initialData={{ ...profile, personal_job_title: qaAnswers?.basic_information?.personal_job_title ?? "" }}
        onConfirm={handleSavePersonalInfo}
        loading={isProfileUpdating}
      />

      {/* About modal — placeholder */}
      <UserProfileAboutEditModal
        isOpen={editAboutOpen}
        onClose={() => setEditAboutOpen(false)}
        answers={qaAnswers}
        onConfirm={handleSaveAbout}
        loading={isProfileUpdating}
      />

      {/* Experience modal — placeholder */}
      <UserProfileExperienceEditModal
        isOpen={editExperienceOpen}
        onClose={() => setEditExperienceOpen(false)}
        answers={qaAnswers}
        onConfirm={handleSaveExperience}
        loading={isProfileUpdating}
      />

      {/* Education modal — placeholder */}
      <UserProfileEducationEditModal
        isOpen={editEducationOpen}
        onClose={() => setEditEducationOpen(false)}
        answers={qaAnswers}
        onConfirm={handleSaveEducation}
        loading={isProfileUpdating}
      />

      <UserProfileExpertiseEditModal
        isOpen={editSpecializationsOpen}
        onClose={() => setEditSpecializationsOpen(false)}
        answers={qaAnswers}
        onConfirm={handleSaveExpertise}
        loading={isProfileUpdating}
      />

      {/* Research modal */}
      <UserProfileResearchEditModal
        isOpen={editResearchOpen}
        onClose={() => setEditResearchOpen(false)}
        answers={qaAnswers}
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

      {/* Profile ID modal */}
      <ProfileIdModal
        isOpen={editProfileIDOpen}
        onClose={() => setEditProfileIDOpen(false)}
        currentProfileId={profile.profile_id}
        onConfirm={handleProfileIDChange}
        loading={isProfileUpdating}
      />
    </div>
  );
}
