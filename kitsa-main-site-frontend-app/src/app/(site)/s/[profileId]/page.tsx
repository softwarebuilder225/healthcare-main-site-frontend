"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import {
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import SocialProfiles from "@/components/ui/manage/site/SocialProfiles";
import ContactInfo from "@/components/ui/ContactInfo";
import ProfileImage from "@/components/ui/ProfileImage";
import StatisticsCard from "@/components/ui/site-finder/StatisticsCard";
import OverviewCard from "@/components/ui/site-finder/OverviewCard";
import CapabilitiesCard from "@/components/ui/site-finder/CapabilitiesCard";
import InfrastructureCard from "@/components/ui/site-finder/InfrastructureCard";
import AboutCard from "@/components/ui/site-finder/AboutCard";
import TeamCard from "@/components/ui/site-finder/TeamCard";
import Card from "@/components/ui/site-finder/Card";
import ChipItems from "@/components/ui/ChipItems";
import StatusBadge from "@/components/ui/site-finder/Badge";
import Trials from "@/components/ui/manage/site/Trials";
import {
  getSiteDetailInfo,
  getSiteDetailQA,
  listSitePhotos,
} from "@/app/api/site/detail";
import { getQADefinitions } from "@/app/api/manage-sites";
import {
  parseSocialProfileValue,
  formatDate,
  getInitials,
} from "@/utils/index";

const StatisticsSection: React.FC<{ statistics: any }> = ({ statistics }) => {
  const statItems = [
    {
      key: "active_trials_count",
      label: "Active Trials",
      value: statistics.active_trials_count,
      colorClass: "text-[#101828]",
    },
    {
      key: "recruiting_trials_count",
      label: "Recruiting",
      value: statistics.recruiting_trials_count,
      colorClass: "text-[#101828]",
    },
    {
      key: "total_trials_count",
      label: "Total Trials",
      value: statistics.total_trials_count,
      colorClass: "text-[#101828]",
    },
    {
      key: "unique_sponsors_count",
      label: "Sponsors",
      value: statistics.unique_sponsors_count,
      colorClass: "text-[#101828]",
    },
    {
      key: "unique_conditions_count",
      label: "Therapeutic Areas",
      value: statistics.unique_conditions_count,
      colorClass: "text-[#101828]",
    },
  ];

  const validStats = statItems.filter((item) => {
    const value = item.value;
    return (
      value !== undefined &&
      value !== null &&
      value !== "Unknown" &&
      value !== "None" &&
      (typeof value === "number" ? value > 0 : value.toString().trim() !== "")
    );
  });

  if (validStats.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-6 gap-4 px-4">
      {validStats.map((item) => {
        const displayValue = `${item.value}`;
        return (
          <StatisticsCard
            key={item.key}
            label={item.label}
            value={displayValue}
            colorClass={item.colorClass || "text-[#101828]"}
          />
        );
      })}
    </div>
  );
};

export default function SiteViewPage() {
  const { profileId } = useParams();

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [sitePhotos, setSitePhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [qaData, setQAData] = useState<any>({});
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<"site-details" | "trials">(
    "site-details"
  );

  useEffect(() => {
    if (!profileId) return;
    const initialize = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchSiteDetails(),
          fetchQADefinitions(),
          fetchSitePhotos(),
        ]);
        await fetchSiteQA();
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch site information.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteDetailInfo({
        profile_id: String(profileId),
      });
      if (responseData.status === "success") {
        setSiteDetails(responseData.data);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site details.");
    }
  };

  const fetchQADefinitions = async () => {
    try {
      const responseData = await getQADefinitions({ include_inactive: false });
      setQADefinitions(responseData.data?.groups || []);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch QA definitions.");
    }
  };

  const fetchSiteQA = async () => {
    try {
      const responseData = await getSiteDetailQA({
        profile_id: String(profileId),
      });
      if (responseData.status === "success" && responseData.data?.groups) {
        const groupsData = responseData.data.groups || {};
        setQAData(groupsData);

        // Also build formData for social profiles
        const formDataFromAPI: Record<string, any> = {};
        const socialProfileFields = [
          "facebook_page_url",
          "instagram_profile_url",
          "yelp_business_page_url",
          "tiktok_profile_url",
          "snapchat_profile_url",
          "twitter_profile_url",
          "linkedIn_page_url",
          "gitHub_profile_url",
          "youtube_channel_url",
          "pinterest_profile_url",
        ];

        Object.entries(responseData.data.groups).forEach(
          ([, groupData]: [string, any]) => {
            Object.entries(groupData).forEach(
              ([questionId, value]: [string, any]) => {
                if (value !== null && value !== undefined) {
                  if (socialProfileFields.includes(questionId)) {
                    formDataFromAPI[questionId] =
                      parseSocialProfileValue(value);
                  } else if (
                    typeof value === "object" &&
                    value.standard !== undefined
                  ) {
                    formDataFromAPI[questionId] = {
                      standard: value.standard || [],
                      custom: value.custom || [],
                    };
                  } else if (Array.isArray(value)) {
                    formDataFromAPI[questionId] = value;
                  } else {
                    formDataFromAPI[questionId] = value;
                  }
                }
              }
            );
          }
        );

        setFormData(formDataFromAPI);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site QA.");
    }
  };

  const fetchSitePhotos = async () => {
    if (!profileId) return;
    try {
      setIsLoadingPhotos(true);
      const responseData = await listSitePhotos({
        profile_id: String(profileId),
      });
      if (responseData?.status === "success") {
        setSitePhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      console.error("Failed to fetch site photos:", error?.message);
      setSitePhotos([]);
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  const formattedConditions = useMemo(() => {
    return (
      siteDetails?.all_conditions?.map(
        (condition: any) =>
          `${condition.condition_name} (${condition.trial_count})`
      ) || []
    );
  }, [siteDetails?.all_conditions]);

  const formattedSponsors = useMemo(() => {
    return (
      siteDetails?.all_sponsors?.map(
        (sponsor: any) => `${sponsor.sponser_name} (${sponsor.trial_count})`
      ) || []
    );
  }, [siteDetails?.all_sponsors]);

  const addressDetails = useMemo(
    () => ({
      address: siteDetails?.locations?.[0]?.address || "",
      address2: siteDetails?.locations?.[0]?.address2 || "",
      city: siteDetails?.locations?.[0]?.city || "",
      state: siteDetails?.locations?.[0]?.state || "",
      zip: siteDetails?.locations?.[0]?.zip || "",
      country: siteDetails?.locations?.[0]?.country || "",
      latitude: siteDetails?.locations?.[0]?.latitude,
      longitude: siteDetails?.locations?.[0]?.longitude,
    }),
    [
      siteDetails?.locations?.[0]?.address,
      siteDetails?.locations?.[0]?.address2,
      siteDetails?.locations?.[0]?.city,
      siteDetails?.locations?.[0]?.state,
      siteDetails?.locations?.[0]?.zip,
      siteDetails?.locations?.[0]?.country,
      siteDetails?.locations?.[0]?.latitude,
      siteDetails?.locations?.[0]?.longitude,
    ]
  );

  const locationLine = useMemo(
    () =>
      [addressDetails.city, addressDetails.state, addressDetails.zip]
        .filter(Boolean)
        .join(", "),
    [addressDetails.city, addressDetails.state, addressDetails.zip]
  );

  const primaryContact = useMemo(
    () => siteDetails?.primary_contact_info || {},
    [
      siteDetails?.primary_contact_info?.name,
      siteDetails?.primary_contact_info?.role,
      siteDetails?.primary_contact_info?.email,
      siteDetails?.primary_contact_info?.phone,
    ]
  );

  const socialProfiles = useMemo(() => {
    // Get social profiles from formData (already parsed)
    const socialProfileFields = [
      "facebook_page_url",
      "instagram_profile_url",
      "yelp_business_page_url",
      "tiktok_profile_url",
      "snapchat_profile_url",
      "twitter_profile_url",
      "linkedIn_page_url",
      "gitHub_profile_url",
      "youtube_channel_url",
      "pinterest_profile_url",
    ];
    const profiles: Record<string, string> = {};
    socialProfileFields.forEach((field) => {
      if (formData[field]) {
        profiles[field] = formData[field];
      }
    });
    return profiles;
  }, [formData]);

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  // Get primary photo or use initials
  const primaryPhoto = sitePhotos.find((photo: any) => photo.is_primary);
  const siteName = siteDetails?.locations?.[0]?.name || "Site";
  const siteInitials = getInitials(siteName);
  const isVerified = true || siteDetails?.is_verified;
  const isAIEnabled = true || siteDetails?.is_ehr_connected;

  return (
    <div className="w-full">
      {/* Profile Header Card */}
      <MainCard className="p-6 mb-6" border={true}>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left: Avatar */}
          <div className="flex-shrink-0">
            <div className="w-24 h-24 rounded-lg overflow-hidden">
              {primaryPhoto ? (
                <ProfileImage
                  src={
                    primaryPhoto.medium_url ||
                    primaryPhoto.thumbnail_url ||
                    "/images/profile.png"
                  }
                  fallbackSrc="/images/profile.png"
                  alt={siteName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`w-24 h-24 rounded-lg flex items-center justify-center text-white text-2xl font-semibold bg-blue-500`}
                >
                  {siteInitials}
                </div>
              )}
            </div>
          </div>

          {/* Right: Site Info */}
          <div className="flex-1">
            <div className="mb-2">
              <h1 className="text-2xl font-semibold text-gray-800 mb-2">
                {siteName}
              </h1>
            </div>

            {/* Location, Contact, Social Profiles with Badges on Right */}
            <div className="flex items-center justify-between gap-4 pr-8">
              <div className="flex-1">
                {/* Location */}
                <p className="text-sm text-gray-600 mb-2">
                  <EnvironmentOutlined className="text-gray-500 pr-2" />
                  {locationLine && `${locationLine}`}
                </p>

                {/* Contact Information */}
                <div className="flex flex-wrap gap-4 mb-2">
                  {siteDetails?.phone && (
                    <ContactInfo
                      icon={<PhoneOutlined className="text-[#4A5565]" />}
                      value={siteDetails.phone}
                      linkType="tel"
                      inline={true}
                    />
                  )}
                  {siteDetails?.email && (
                    <ContactInfo
                      icon={<MailOutlined className="text-[#4A5565]" />}
                      value={siteDetails.email}
                      linkType="mailto"
                      inline={true}
                    />
                  )}
                  {siteDetails?.website_url && (
                    <ContactInfo
                      icon={<GlobalOutlined className="text-[#4A5565]" />}
                      value={siteDetails.website_url}
                      linkType="url"
                      inline={true}
                      stripProtocol={true}
                    />
                  )}
                </div>

                {/* Social Profiles */}
                <div className="flex gap-3 items-center">
                  <SocialProfiles
                    socialProfiles={socialProfiles}
                    isEditable={false}
                    iconOnly={true}
                    className=""
                  />
                </div>
              </div>

              {/* Badges - Vertically Centered */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {isVerified && (
                  <Image
                    src="/images/Sites/verified_badge.svg"
                    alt="Verified"
                    width={73}
                    height={73}
                  />
                )}
                {isAIEnabled && (
                  <Image
                    src="/images/Sites/ai_enabled_badge.svg"
                    alt="AI Enabled"
                    width={73}
                    height={73}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </MainCard>

      {/* Tabs */}
      <div className="flex gap-0 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("site-details")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "site-details"
              ? "text-gray-800 border-b-2 border-gray-800"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Site Details
        </button>
        <button
          onClick={() => setActiveTab("trials")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "trials"
              ? "text-gray-800 border-b-2 border-gray-800"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Trials
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "site-details" && (
        <div className="space-y-6">
          {/* Site Overview Section */}
          <div className="px-2">
            <OverviewCard
              title="Overview"
              icon="/images/Sites/overview.svg"
              qaData={qaData}
              sitePhotos={sitePhotos}
            />
          </div>

          {/* Statistics Section - Below Site Overview */}
          {siteDetails?.statistics &&
            Object.keys(siteDetails.statistics).length > 0 && (
              <div className="px-2">
                <div
                  className={`flex flex-col gap-4 pb-4 pt-4 rounded-xl bg-white relative border border-solid border-[#DDDDDD]`}
                >
                  <StatisticsSection statistics={siteDetails.statistics} />
                </div>
              </div>
            )}

          {/* Conditions */}
          {formattedConditions.length > 0 && (
            <div className="px-2">
              <Card
                className="mt-4"
                title="Conditions"
                icon="/images/Sites/conditions.svg"
              >
                <div className="flex flex-wrap gap-2">
                  <ChipItems items={formattedConditions} size="medium" />
                </div>
              </Card>
            </div>
          )}

          {/* Sponsors */}
          {formattedSponsors.length > 0 && (
            <div className="px-2">
              <Card
                className="mt-4"
                title="Sponsors"
                icon="/images/Sites/sponsors.svg"
              >
                <div className="flex flex-wrap gap-2">
                  <ChipItems items={formattedSponsors} size="medium" />
                </div>
              </Card>
            </div>
          )}

          {/* Team & Expertise */}
          <div className="px-2">
            <TeamCard
              title="Team & Expertise"
              className="mt-4"
              icon="/images/Sites/team.svg"
              qaData={qaData}
            />
          </div>

          {/* Capabilities & Experience */}
          <div className="px-2">
            <CapabilitiesCard
              title="Capabilities & Experience"
              className="mt-4"
              icon="/images/Sites/capabilities.svg"
              qaData={qaData}
            />
          </div>

          {/* Infrastructure */}
          <div className="px-2">
            <InfrastructureCard
              title="Infrastructure"
              className="mt-4"
              icon="/images/Sites/infrastructure.svg"
              qaData={qaData}
            />
          </div>

          {/* About */}
          <div className="px-2">
            <AboutCard
              title="About"
              className="mt-4"
              icon="/images/Sites/overview.svg"
              qaData={qaData}
            />
          </div>

          {/* Key Contacts Section */}
          {(primaryContact?.name ||
            primaryContact?.role ||
            primaryContact?.email ||
            primaryContact?.phone) && (
            <div className="px-2">
              <MainCard className="p-6" border={true}>
                <div className="flex items-center gap-2 mb-4">
                  <Icon icon="tabler:users" className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-800">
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
                </div>
              </MainCard>
            </div>
          )}
        </div>
      )}

      {activeTab === "trials" && <Trials profileId={profileId} />}
    </div>
  );
}
