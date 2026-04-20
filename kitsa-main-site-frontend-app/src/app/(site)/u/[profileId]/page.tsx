"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import { useAuth } from "@/components/contexts/AuthContext";
import Spin from "@/components/ui/Spin";
import { getPublicUserProfile, getPublicUserQA, getPublicUserOrgs } from "@/app/api/user/profile";
import { UserAnswer } from "@/types/user";
import { PersonalInfoFormData } from "@/types/user";
import { getCountryOptions, getCountryName } from "@/utils";
import UserProfileInfoHeader from "@/components/ui/user-profile/UserProfileInfoHeader";
import UserProfileAbout from "@/components/ui/user-profile/UserProfileAbout";
import UserProfileExperience from "@/components/ui/user-profile/UserProfileExperience";
import UserProfileEducation from "@/components/ui/user-profile/UserProfileEducation";
import UserProfilePublications from "@/components/ui/user-profile/UserProfilePublications";
import UserProfileExpertiseCard from "@/components/ui/user-profile/UserProfileExpertise";
import UserProfileAssociatedOrganizations from "@/components/ui/user-profile/UserProfileAssociatedOrganizations";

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
  const [publicOrgs, setPublicOrgs] = useState<import("@/types/user-profile").AssociatedOrg[]>([]);

  const lastFetchKeyRef = useRef<string | null>(null);

  const countryOptions = useMemo(() => getCountryOptions(), []);

  const getCountryNameFromCode = (code: string | null | undefined) =>
    getCountryName(code, countryOptions);

  // ── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    const userId = user?.id ? String(user.id) : "";
    const fetchKey = `${profileId}:${userId}`;
    if (lastFetchKeyRef.current === fetchKey) return;
    lastFetchKeyRef.current = fetchKey;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch profile first — bail early if private or not found
        const responseData = await getPublicUserProfile(profileId);
        const isOwner = userId === String(responseData.user_id);

        if (!responseData?.is_profile_visible && !isOwner) {
          // Profile is private — stop here, do not load QA or set profile state
          setIsPrivate(true);
          return;
        }

        setIsPrivate(false);
        setProfile(responseData);

        // Fetch QA and public orgs in parallel
        await Promise.all([
          getPublicUserQA(profileId)
            .then(({ groups = {} }) => setQAAnswers(groups))
            .catch(() => { }),
          getPublicUserOrgs(profileId)
            .then((orgsData) => {
              const orgs = Array.isArray(orgsData) ? orgsData : orgsData?.orgs ?? [];
              setPublicOrgs(
                orgs.map((o: any) => ({
                  id: String(o.id),
                  name: o.name ?? "",
                  role: o.role ?? "",
                  department: o.department ?? undefined,
                  since_year: o.since_year ?? "",
                  is_active: o.is_active ?? true,
                  is_public: true,
                  profile_id: o.profile_id ?? undefined,
                }))
              );
            })
            .catch(() => { }),
        ]);
      } catch {
        // Any error (auth required, profile private, or truly not found) — show private screen
        setIsPrivate(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profileId, user?.id]);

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
      <div className="w-full flex items-center justify-center py-20 px-4">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md flex flex-col items-center gap-4 px-8 py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
            <Icon icon="tabler:lock" className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-1">Private Profile</h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              This profile is private or is not publicly accessible.
            </p>
          </div>
          <div className="w-full border-t border-gray-100 pt-4">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 hover:underline transition-colors"
            >
              <Icon icon="tabler:arrow-left" className="w-4 h-4" />
              Go back
            </button>
          </div>
        </div>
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
        {qaAnswers?.basic_information?.personal_bio && (
          <UserProfileAbout answers={qaAnswers} setEditAboutOpen={undefined} />
        )}

        {!!qaAnswers?.team_expertise?.personal_experience?.length && (
          <UserProfileExperience
            answers={qaAnswers}
            setEditExperienceOpen={undefined}
          />
        )}

        {!!qaAnswers?.team_expertise?.personal_education?.length && (
          <UserProfileEducation
            answers={qaAnswers}
            setEditEducationOpen={undefined}
          />
        )}

        {(!!qaAnswers?.team_expertise?.personal_specializations?.length ||
          !!qaAnswers?.team_expertise?.personal_languages?.length ||
          !!qaAnswers?.team_expertise?.personal_skills?.length ||
          !!qaAnswers?.team_expertise?.personal_certifications?.length) && (
            <UserProfileExpertiseCard answers={qaAnswers} onEdit={undefined} />
          )}

        {!!qaAnswers?.team_expertise?.personal_research_publications?.length && (
          <UserProfilePublications
            answers={qaAnswers}
            setEditResearchOpen={undefined}
          />
        )}

        {publicOrgs.length > 0 && (
          <UserProfileAssociatedOrganizations
            userInfo={{ associated_orgs: publicOrgs }}
          />
        )}
      </div>
    </div>
  );
}
