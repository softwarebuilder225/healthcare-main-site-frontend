"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";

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

// ─── Card shell ───────────────────────────────────────────────────────────────

const cardBase =
  "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  const { userId } = params;
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(initialProfile);
  const [qaAnswers, setQAAnswers] = useState<UserAnswer>({});

  const hasFetched = useRef(false);

  const isOwnProfile = user?.id === userId;

  const countryOptions = useMemo(() => getCountryOptions(), []);

  const getCountryNameFromCode = (code: string | null | undefined) =>
    getCountryName(code, countryOptions);

  // ── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!userId || hasFetched.current) return;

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
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const responseData = await getUserProfile(Number(userId));
      setProfile(responseData);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch user profile.");
      throw err;
    }
  };

  const fetchUserQAData = async () => {
    try {
      const { groups = {} } = await getUserQA(Number(userId));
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
        />

        {/* Edit profile button — only visible to the profile owner */}
        {isOwnProfile && (
          <div className="px-4">
            <Button
              variant="quaternary"
              size="small"
              title="Edit Profile"
              onClick={() => router.push("/settings/user-profile")}
              className="whitespace-nowrap shadow-md"
            />
          </div>
        )}
      </div>

      {/* ── Profile Sections ──────────────────────────────────────────────── */}
      <div className="space-y-6">
        <UserProfileAbout
          answers={qaAnswers}
          // No edit action for public view
          setEditAboutOpen={undefined}
        />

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
