"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
import SitesList from "@/components/ui/manage/org/SitesList";
import ContactInfo from "@/components/ui/ContactInfo";
import ProfileImage from "@/components/ui/ProfileImage";
import Spin from "@/components/ui/Spin";
import OverviewCard from "@/components/ui/site-finder/OverviewCard";
import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
  getOrgPhotos,
} from "@/app/api/org";
import { parseSocialProfileValue, getInitials } from "@/utils/index";

export default function OrganizationViewPage() {
  const { profileId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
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
        await Promise.all([
          fetchOrgDetails(),
          fetchOrgPhotos(),
          fetchOrgSites(),
          fetchOrgQA(),
        ]);
      } catch (err: any) {
        console.error(
          err?.message || "Failed to fetch organization information."
        );
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  const fetchOrgDetails = async () => {
    try {
      const responseData = await getOrgDetailInfo(String(profileId));
      if (responseData.status === "success") {
        setOrgDetails(responseData.data);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization details.");
    }
  };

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
            if (
              groupName === "social_profiles" &&
              typeof groupData === "object"
            ) {
              const parsedSocialProfiles: Record<string, any> = {};
              Object.entries(groupData).forEach(
                ([questionId, value]: [string, any]) => {
                  if (socialProfileFields.includes(questionId)) {
                    parsedSocialProfiles[questionId] =
                      parseSocialProfileValue(value);
                  } else {
                    parsedSocialProfiles[questionId] = value;
                  }
                }
              );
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

  const socialProfiles = useMemo(() => {
    return qaData?.social_profiles || {};
  }, [qaData]);

  // Check if there's any about content to show
  const hasAboutContent = useMemo(() => {
    // Check if there's overview text (same logic as OverviewCard)
    const hasOverviewText =
      qaData?.basic_information?.site_overview ||
      qaData?.site_info?.site_overview ||
      qaData?.site_overview?.site_overview ||
      qaData?.site_information?.site_overview;

    // Check if there are photos
    const hasPhotos = orgPhotos && orgPhotos.length > 0;

    // Check if there are key contacts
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

  // Update active tab if about content is not available but sites are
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

  if (!orgDetails) {
    return null;
  }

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

  return (
    <div className="w-full">
      <div className="flex items-center justify-end mb-4">
        {/* <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 transition-colors hover:opacity-80"
        >
          <ArrowLeftOutlined style={{ fontSize: "12px", color: "#4A5565" }} />
          <span className="text-sm text-gray-600 hover:underline hover:text-gray-600">
            Back
          </span>
        </button> */}
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 transition-colors hover:opacity-80"
        >
          <Icon
            icon="tabler:share"
            style={{ fontSize: "12px", color: "#4A5565" }}
          />
          <span className="text-sm text-gray-600 hover:underline hover:text-gray-600">
            Share
          </span>
        </button>
      </div>
      <MainCard
        className="p-6 mb-6"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            {orgDetails?.profile_photo_medium_url ||
            orgDetails?.profile_photo_thumbnail_url ||
            orgDetails?.logo_url ? (
              <div className="w-24 h-24 rounded-lg overflow-hidden">
                <ProfileImage
                  src={
                    orgDetails?.profile_photo_medium_url ||
                    orgDetails?.profile_photo_thumbnail_url ||
                    orgDetails?.logo_url ||
                    "/images/profile.png"
                  }
                  fallbackSrc="/images/profile.png"
                  alt={orgDetails?.name || "Organization"}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center shadow-md`}
              >
                <span className="text-2xl font-display font-bold text-[#1677FF]">
                  {getInitials(orgDetails?.name || "")}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="mb-2">
              <h1 className="text-2xl font-semibold text-gray-800">
                {orgDetails?.name}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                <EnvironmentOutlined className="text-gray-500 pr-2" />{" "}
                {locationLine && `${locationLine}`}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 mb-4">
              {contactInfo?.phone && (
                <ContactInfo
                  icon={<PhoneOutlined className="text-[#4A5565]" />}
                  value={contactInfo.phone}
                  linkType="mailto"
                  inline={true}
                />
              )}
              {contactInfo?.email && (
                <ContactInfo
                  icon={<MailOutlined className="text-[#4A5565]" />}
                  value={contactInfo.email}
                  linkType="mailto"
                  inline={true}
                />
              )}
              {contactInfo?.website_url && (
                <ContactInfo
                  icon={<GlobalOutlined className="text-[#4A5565]" />}
                  value={contactInfo.website_url}
                  linkType="url"
                  inline={true}
                  stripProtocol={true}
                />
              )}
            </div>

            <SocialProfiles
              socialProfiles={socialProfiles}
              iconOnly={true}
              className=""
            />
          </div>
        </div>
      </MainCard>

      {/* Tabs */}
      {(hasAboutContent || orgSites.length > 0) && (
        <div className="inline-flex items-center text-gray-500 bg-white border border-gray-200 rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
          {hasAboutContent && (
            <button
              onClick={() => setActiveTab("about")}
              className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === "about"
                  ? "text-gray-900 bg-gray-100"
                  : "text-gray-500"
              }`}
            >
              About
            </button>
          )}
          {orgSites.length > 0 && (
            <button
              onClick={() => setActiveTab("sites")}
              className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === "sites"
                  ? "text-gray-900 bg-gray-100"
                  : "text-gray-500"
              }`}
            >
              Sites
            </button>
          )}
        </div>
      )}

      {/* Tab Content */}
      {hasAboutContent && activeTab === "about" && (
        <div className="space-y-6">
          {/* Overview Section */}
          <OverviewCard
            title="Overview"
            icon="/images/Sites/overview.svg"
            qaData={qaData}
            sitePhotos={orgPhotos}
          />

          {/* Key Contacts Section */}
          {(primaryContact?.name ||
            primaryContact?.role ||
            primaryContact?.email ||
            primaryContact?.phone ||
            secondaryContact?.name ||
            secondaryContact?.role ||
            secondaryContact?.email ||
            secondaryContact?.phone) && (
            <MainCard
              className="p-4"
              border={true}
              boxShadow={true}
              rounded="rounded-lg"
            >
              <div className="flex items-center gap-2 mb-4 hover:cursor-pointer">
                <Icon icon="tabler:users" className="w-4 h-4 text-[#133882]" />
                <h2 className="text-base font-medium text-[#133882]">
                  Key Contacts
                </h2>
              </div>

              <div className="space-y-4">
                {/* Primary Contact */}
                {primaryContact?.name && (
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold bg-green-500`}
                    >
                      {getInitials(primaryContact.name)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-gray-800">
                          {primaryContact.name}
                        </h3>
                        <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-[#007BFF] rounded-xl">
                          Primary
                        </span>
                      </div>
                      {primaryContact.role && (
                        <p className="text-sm text-gray-500">
                          {primaryContact.role}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Secondary Contact */}
                {secondaryContact?.name && (
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold bg-green-500`}
                    >
                      {getInitials(secondaryContact.name)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800 mb-1">
                        {secondaryContact.name}
                      </h3>
                      {secondaryContact.role && (
                        <p className="text-sm text-gray-500">
                          {secondaryContact.role}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </MainCard>
          )}
        </div>
      )}

      {orgSites.length > 0 && activeTab === "sites" && (
        <div>
          <SitesList
            sites={orgSites}
            isLoading={isLoadingSites}
            getSiteHref={(profileId) => `/s/${profileId}`}
            linkTarget="_blank"
            showVisibilityToggle={false}
          />
        </div>
      )}
    </div>
  );
}
