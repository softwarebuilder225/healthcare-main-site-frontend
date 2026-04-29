"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import ProfileCard from "@/components/ui/user-profile/ProfileCard";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import SitesList from "@/components/ui/manage/org/SitesList";
import ProfileImage from "@/components/ui/ProfileImage";
import SiteInfoHeader from "@/components/ui/manage/org/SiteInfoHeader";
import OverviewCard from "@/components/ui/manage/org/OverviewCard";
import Spin from "@/components/ui/Spin";

import { getOrgInfo } from "@/app/api/profiles/org/info";
import { getOrgDetailQA } from "@/app/api/profiles/org/qa";
import { getOrgPhotos } from "@/app/api/profiles/org/photos";
import { getOrgSitesList } from "@/app/api/profiles/org/sites";
import { parseSocialProfileValue, getInitials } from "@/utils/index";
import { useAuth } from "@/components/contexts/AuthContext";
import { getActiveOrgRole, getActiveOrgProfileId, getActiveOrgType } from "@/utils/appPermissions";

export default function OrganizationViewPage() {
  const { profileId } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [orgSites, setOrgSites] = useState<any[]>([]);
  const [qaData, setQAData] = useState<Record<string, any>>({});
  const [isLoadingSites, setIsLoadingSites] = useState(false);
  const [activeTab, setActiveTab] = useState<"about" | "sites">("about");

  useEffect(() => {
    if (!profileId) return;
    const initialize = async () => {
      try {
        setLoading(true);
        const responseData = await getOrgInfo(String(profileId));
        if (responseData.status === "success") {
          const data = responseData.data;
          setOrgDetails(data);
          if (data.is_profile_visible === false) {
            // Allow access if the logged-in user is an admin/superadmin of this org,
            // or a Kitsa admin/superadmin
            let canView = false;
            if (user?.id) {
              const activeOrgRole = getActiveOrgRole();
              const activeOrgType = getActiveOrgType();
              const activeOrgProfileId = getActiveOrgProfileId();
              const isPrivilegedRole = activeOrgRole === "admin" || activeOrgRole === "superadmin";
              const isKitsa = activeOrgType === "kitsa";
              const isOrgMatch = activeOrgProfileId === String(profileId);
              canView = isPrivilegedRole && (isKitsa || isOrgMatch);
            }
            if (!canView) {
              setIsPrivate(true);
              return;
            }
          }
        }
        await Promise.all([
          fetchOrgPhotos(),
          fetchOrgSites(),
          fetchOrgQA(),
        ]);
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch organization information.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  const fetchOrgQA = async () => {
    try {
      const responseData = await getOrgDetailQA(String(profileId));
      if (responseData.status === "success" && responseData.data?.groups) {
        const socialProfileFields = [
          "facebook_page_url",
          "instagram_profile_url",
          "yelp_business_page_url",
          "twitter_profile_url",
          "linkedIn_page_url",
          "youtube_channel_url",
        ];
        const parsedGroups: Record<string, any> = {};
        Object.entries(responseData.data.groups).forEach(
          ([groupName, groupData]: [string, any]) => {
            if (groupName === "social_profiles" && typeof groupData === "object") {
              const parsedSocialProfiles: Record<string, any> = {};
              Object.entries(groupData).forEach(([questionId, value]: [string, any]) => {
                if (socialProfileFields.includes(questionId)) {
                  parsedSocialProfiles[questionId] = parseSocialProfileValue(value);
                } else {
                  parsedSocialProfiles[questionId] = value;
                }
              });
              parsedGroups[groupName] = parsedSocialProfiles;
            } else {
              parsedGroups[groupName] = groupData;
            }
          }
        );
        setQAData(parsedGroups);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization QA.");
    }
  };

  const fetchOrgSites = async () => {
    try {
      setIsLoadingSites(true);
      const responseData = await getOrgSitesList({
        profile_id: String(profileId),
        page: 0,
        limit: 100,
      });
      if (responseData.status === "success") {
        setOrgSites(responseData.data?.sites || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization sites.");
      setOrgSites([]);
    } finally {
      setIsLoadingSites(false);
    }
  };

  const fetchOrgPhotos = async () => {
    try {
      const responseData = await getOrgPhotos(String(profileId));
      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization photos.");
    }
  };

  const addressDetails = useMemo(
    () => ({
      address1: orgDetails?.address1 || "",
      address2: orgDetails?.address2 || "",
      city: orgDetails?.city || "",
      state: orgDetails?.state || "",
      postal_code: orgDetails?.postal_code || "",
      country: orgDetails?.country || "",
      latitude: orgDetails?.latitude,
      longitude: orgDetails?.longitude,
    }),
    [
      orgDetails?.address1,
      orgDetails?.address2,
      orgDetails?.city,
      orgDetails?.state,
      orgDetails?.postal_code,
      orgDetails?.country,
      orgDetails?.latitude,
      orgDetails?.longitude,
    ]
  );

  const locationLine = useMemo(
    () =>
      [addressDetails.city, addressDetails.state, addressDetails.postal_code]
        .filter(Boolean)
        .join(", "),
    [addressDetails.city, addressDetails.state, addressDetails.postal_code]
  );

  const contactInfo = useMemo(
    () => orgDetails?.contact || {},
    [
      orgDetails?.contact?.email,
      orgDetails?.contact?.website_url,
      orgDetails?.contact?.phone,
      orgDetails?.contact?.primary_contact_info,
      orgDetails?.contact?.secondary_contact_info,
    ]
  );

  const primaryContact = useMemo(
    () => contactInfo?.primary_contact_info || {},
    [
      contactInfo?.primary_contact_info?.name,
      contactInfo?.primary_contact_info?.role,
      contactInfo?.primary_contact_info?.email,
      contactInfo?.primary_contact_info?.phone,
    ]
  );

  const secondaryContact = useMemo(
    () => contactInfo?.secondary_contact_info || {},
    [
      contactInfo?.secondary_contact_info?.name,
      contactInfo?.secondary_contact_info?.role,
      contactInfo?.secondary_contact_info?.email,
      contactInfo?.secondary_contact_info?.phone,
    ]
  );

  const socialProfiles = useMemo(() => qaData?.social_profiles || {}, [qaData]);

  const hasAboutContent = useMemo(() => {
    const hasOverviewText = qaData?.basic_information?.org_overview;
    const hasPhotos = orgPhotos && orgPhotos.length > 0;
    const hasKeyContacts =
      primaryContact?.name ||
      primaryContact?.role ||
      primaryContact?.email ||
      primaryContact?.phone ||
      secondaryContact?.name ||
      secondaryContact?.role ||
      secondaryContact?.email ||
      secondaryContact?.phone;
    return hasOverviewText || hasPhotos || hasKeyContacts;
  }, [qaData, orgPhotos, primaryContact, secondaryContact]);

  useEffect(() => {
    if (!hasAboutContent && orgSites.length > 0 && activeTab === "about") {
      setActiveTab("sites");
    }
  }, [hasAboutContent, orgSites.length, activeTab]);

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
        <div className="w-full max-w-md bg-card border border-[#c8d0de] rounded-2xl shadow-md flex flex-col items-center gap-4 px-8 py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Icon icon="tabler:lock" className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-1">Private Organization</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This organization&apos;s profile is not publicly visible.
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

  if (!orgDetails) return null;

  const isVerified = orgDetails?.is_verified;
  const isAIEnabled = orgDetails?.is_ehr_connected;

  const handleShare = async () => {
    if (!profileId) return;
    const shareUrl = `${window.location.origin}/o/${profileId}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showSuccessToast("Link copied to clipboard");
    } catch {
      console.error("Failed to copy link");
    }
  };

  const orgInitials = getInitials(orgDetails?.name || "");
  const logoSrc =
    orgDetails?.profile_photo_medium_url ||
    orgDetails?.profile_photo_thumbnail_url ||
    orgDetails?.logo_url;

  // Normalize contacts to arrays
  const normalizeContact = (raw: any): any[] => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "object") {
      const numericKeys = Object.keys(raw).filter((k) => /^\d+$/.test(k));
      if (numericKeys.length > 0) {
        return numericKeys.sort((a, b) => Number(a) - Number(b)).map((k) => raw[k]);
      }
      if (raw.name || raw.role || raw.email || raw.phone) return [raw];
    }
    return [];
  };

  const primaryContacts = normalizeContact(contactInfo?.primary_contact_info);
  const secondaryContacts = normalizeContact(contactInfo?.secondary_contact_info);

  const hasKeyContacts =
    primaryContacts.some((c: any) => c.name || c.role) ||
    secondaryContacts.some((c: any) => c.name || c.role);

  return (
    <div className="w-full max-w-5xl mx-auto pt-6 pb-12 px-4 sm:px-6">
      {/* Share button */}
      <div className="flex items-center justify-end mb-4">
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Icon icon="tabler:share" className="w-4 h-4" />
          Share
        </button>
      </div>

      {/* ── Header card ── */}
      <ProfileCard className="px-5 pt-5 pb-4 mb-5">
        <div className="flex items-start gap-[18px]">
          {/* Org logo */}
          <div className="relative flex-shrink-0">
            {logoSrc ? (
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-border">
                <ProfileImage
                  src={logoSrc}
                  fallbackSrc="/images/site_placeholder.png"
                  alt={orgDetails?.name || "Organization"}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-xl bg-[#133882] flex items-center justify-center text-white text-[26px] font-bold select-none">
                {orgInitials}
              </div>
            )}
          </div>

          {/* Header info */}
          <SiteInfoHeader
            orgName={orgDetails?.name || ""}
            profileId={String(profileId)}
            qrCodeUrl={orgDetails?.qr_code_url}
            locationLine={locationLine}
            phone={contactInfo?.phone}
            email={contactInfo?.email}
            websiteUrl={contactInfo?.website_url}
            socialProfiles={socialProfiles}
            isVerified={isVerified}
            isAIEnabled={isAIEnabled}
            isProfilePublic={orgDetails?.is_profile_visible !== false}
          />
        </div>
      </ProfileCard>

      {/* ── Tabs ── */}
      {(hasAboutContent || orgSites.length > 0) && (
        <div className="inline-flex items-center text-muted-foreground bg-card border border-border rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
          {hasAboutContent && (
            <button
              onClick={() => setActiveTab("about")}
              className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "about" ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
            >
              About
            </button>
          )}
          {orgSites.length > 0 && (
            <button
              onClick={() => setActiveTab("sites")}
              className={`inline-flex items-center gap-2 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "sites" ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
            >
              Sites
              <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full leading-none">
                {orgSites.length}
              </span>
            </button>
          )}
        </div>
      )}

      {/* ── Tab content ── */}
      {hasAboutContent && activeTab === "about" && (
        <div className="flex flex-col gap-5">
          <OverviewCard
            title="Overview"
            qaData={qaData}
            sitePhotos={orgPhotos}
            latitude={addressDetails.latitude}
            longitude={addressDetails.longitude}
            siteName={orgDetails?.name}
          />

          {hasKeyContacts && (
            <ProfileCard>
              <div className="px-[22px] pt-5 pb-1">
                <h3 className="text-[15px] font-bold text-kitsa-navy">Key Contacts</h3>
              </div>
              <div className="px-[22px] pb-4 flex flex-col gap-[8px] mt-3">
                {primaryContacts
                  .filter((c: any) => c.name || c.role)
                  .map((contact: any, index: number) => (
                    <div
                      key={`primary-${index}`}
                      className="flex items-center gap-3 p-[10px_14px] rounded-lg bg-[#f8f9fb] border border-[#e8edf5]"
                    >
                      <div className="w-9 h-9 rounded-[7px] bg-[#133882] flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0">
                        {getInitials(contact.name || "?")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-[#0f1a2e]">
                          {contact.name || "—"}
                        </p>
                        {contact.role && (
                          <p className="text-[12px] text-[#6b7280] mt-[1px]">
                            {contact.role} · Primary
                          </p>
                        )}
                      </div>
                    </div>
                  ))}

                {secondaryContacts
                  .filter((c: any) => c.name || c.role)
                  .map((contact: any, index: number) => (
                    <div
                      key={`secondary-${index}`}
                      className="flex items-center gap-3 p-[10px_14px] rounded-lg bg-[#f8f9fb] border border-[#e8edf5]"
                    >
                      <div className="w-9 h-9 rounded-[7px] bg-[#133882] flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0">
                        {getInitials(contact.name || "?")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-[#0f1a2e]">
                          {contact.name || "—"}
                        </p>
                        {contact.role && (
                          <p className="text-[12px] text-[#6b7280] mt-[1px]">
                            {contact.role} · Secondary
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </ProfileCard>
          )}
        </div>
      )}

      {orgSites.length > 0 && activeTab === "sites" && (
        <SitesList
          sites={orgSites}
          isLoading={isLoadingSites}
          getSiteHref={(profileId) => `/s/${profileId}`}
          linkTarget="_blank"
          showVisibilityToggle={false}
        />
      )}
    </div>
  );
}
