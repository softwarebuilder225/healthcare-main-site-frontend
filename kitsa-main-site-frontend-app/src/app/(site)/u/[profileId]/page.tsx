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
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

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
        <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-md flex flex-col items-center gap-4 px-8 py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Icon icon="tabler:lock" className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-1">Private Profile</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This profile is private or is not publicly accessible.
            </p>
          </div>
          <div className="w-full border-t border-border pt-4">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary hover:underline transition-colors"
            >
              <Icon icon="tabler:arrow-left" className="w-4 h-4" />
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasExpertise =
    !!qaAnswers?.team_expertise?.personal_specializations?.length ||
    !!qaAnswers?.team_expertise?.personal_languages?.length ||
    !!qaAnswers?.team_expertise?.personal_skills?.length ||
    !!qaAnswers?.team_expertise?.personal_certifications?.length;

  return (
    <div className="w-full max-w-5xl mx-auto pt-6 pb-12 px-4 sm:px-6">
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <ProfileCard className="px-5 pt-5 pb-4 mb-5">
        <UserProfileInfoHeader
          profile={profile}
          answers={qaAnswers}
          getCountryNameFromCode={getCountryNameFromCode}
          onEdit={undefined}
          onProfilePhotoUpdate={undefined}
          qrCodeUrl={profile.qr_code_url}
        />
      </ProfileCard>

      {/* ── Profile sections — single column ─────────────────────────────── */}
      <div className="flex flex-col gap-5">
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

        {hasExpertise && (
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
