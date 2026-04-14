"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import { useAuth } from "@/components/contexts/AuthContext";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import { getUserProfile, getUserQA } from "@/app/api/user/profile";
import { UserAnswer } from "@/types/user";
import { PersonalInfoFormData } from "@/types/user";
import { getCountryOptions, getCountryName } from "@/utils";
import Button from "@/components/ui/Button";
import UserProfileInfoHeader from "@/components/ui/user-profile/UserProfileInfoHeader";
import UserProfileAbout from "@/components/ui/user-profile/UserProfileAbout";
import UserProfileExperience from "@/components/ui/user-profile/UserProfileExperience";
import UserProfileEducation from "@/components/ui/user-profile/UserProfileEducation";
import UserProfilePublications from "@/components/ui/user-profile/UserProfilePublications";
import UserProfileExpertiseCard from "@/components/ui/user-profile/UserProfileExpertise";

// ─── Constants ────────────────────────────────────────────────────────────────

const initialProfile: PersonalInfoFormData = {
  name: "",
  user_uq_id: "",
  profile_id: "",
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
  qr_code_url: "",
  country: "",
};

// ─── Card shell ───────────────────────────────────────────────────────────────

const cardBase =
  "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserProfilePage({
  params,
}: {
  params: { profileId: string };
}) {
  const { profileId } = params;
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  const [qaAnswers, setQAAnswers] = useState<UserAnswer>({});

  const hasFetched = useRef(false);

  const countryOptions = useMemo(() => getCountryOptions(), []);

  const getCountryNameFromCode = (code: string | null | undefined) =>
    getCountryName(code, countryOptions);

  // ── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (hasFetched.current) return;

    const fetchData = async () => {
      hasFetched.current = true;
      setLoading(true);
      try {
        await Promise.all([fetchUserProfile(), fetchUserQAData()]);
      } catch (error) {
        console.error("Error loading user profile:", error);
        hasFetched.current = false;
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profileId]);

  const fetchUserProfile = async () => {
    try {
      const responseData = await getUserProfile(profileId);
      setProfile(responseData);

      // Check if profile is private and viewer is not the owner
      const isOwner = user?.id === String(responseData.user_id);

      if (responseData?.is_profile_visible === false && !isOwner) {
        setIsPrivate(true);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch user profile.");
      throw err;
    }
  };

  const fetchUserQAData = async () => {
    try {
      const { groups = {} } = await getUserQA(profileId);
      setQAAnswers(groups);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch user Q&A data.");
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  if (isPrivate) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
          <Icon icon="tabler:lock" className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-semibold text-gray-700">Private Profile</h2>
        <p className="text-sm text-gray-500">
          This user&apos;s profile is not publicly visible.
        </p>
        <button
          onClick={() => router.back()}
          className="mt-2 inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <Icon icon="tabler:arrow-left" className="w-4 h-4" />
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto pt-6 mb-10">
      {/* ── Top Profile Card ──────────────────────────────────────────────── */}
      <div className={`${cardBase} p-4 mb-6`}>
        <UserProfileInfoHeader
          profile={profile}
          answers={qaAnswers}
          getCountryNameFromCode={getCountryNameFromCode}
          // No edit actions for public view
          onEdit={undefined}
          onProfilePhotoUpdate={undefined}
          qrCodeUrl={profile.qr_code_url}
        />
      </div>

      {/* ── Profile Sections ──────────────────────────────────────────────── */}
      <div className="space-y-6">
        <UserProfileAbout answers={qaAnswers} setEditAboutOpen={undefined} />

        <UserProfileExperience
          answers={qaAnswers}
          setEditExperienceOpen={undefined}
        />

        <UserProfileEducation
          answers={qaAnswers}
          setEditEducationOpen={undefined}
        />

        <UserProfileExpertiseCard answers={qaAnswers} onEdit={undefined} />

        <UserProfilePublications
          answers={qaAnswers}
          setEditResearchOpen={undefined}
        />
      </div>
    </div>
  );
}
