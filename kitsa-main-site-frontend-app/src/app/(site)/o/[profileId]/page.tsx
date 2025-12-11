"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import {
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import { showErrorToast } from "@/components/ui/Toast";
import SocialProfiles from "@/components/ui/manage/org/SocialProfiles";
import SitesList from "@/components/ui/manage/org/SitesList";
import ContactInfo from "@/components/ui/ContactInfo";
import ProfileImage from "@/components/ui/ProfileImage";
import Spin from "@/components/ui/Spin";
import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
  getOrgPhotos,
} from "@/app/api/org";
import { parseSocialProfileValue, getInitials } from "@/utils/index";

export default function OrganizationViewPage() {
  const { profileId } = useParams();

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
          "tiktok_profile_url",
          "snapchat_profile_url",
          "twitter_profile_url",
          "linkedIn_page_url",
          "gitHub_profile_url",
          "youtube_channel_url",
          "pinterest_profile_url",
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

  const basicInfo = useMemo(() => {
    return qaData?.basic_information || {};
  }, [qaData]);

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

  return (
    <div className="w-full">
      <MainCard className="p-6 mb-6" border={true}>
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
                className={`w-24 h-24 rounded-lg flex items-center justify-center text-white text-2xl font-semibold bg-green-500`}
              >
                {getInitials(orgDetails?.name || "")}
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
      <div className="flex gap-0 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("about")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "about"
              ? "text-gray-800 border-b-2 border-gray-800"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          About
        </button>
        <button
          onClick={() => setActiveTab("sites")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "sites"
              ? "text-gray-800 border-b-2 border-gray-800"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Sites
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "about" && (
        <div className="space-y-6">
          {/* Overview Section */}
          <MainCard className="p-6" border={true}>
            <div className="flex items-center gap-2 mb-4">
              <Icon
                icon="tabler:wave-saw-tool"
                className="w-5 h-5 text-blue-600"
              />
              <h2 className="text-lg font-semibold text-gray-800">Overview</h2>
            </div>

            {/* Basic Information */}
            {basicInfo.site_overview && (
              <div className="mb-6">
                <div
                  className="tiptap-editor"
                  style={{
                    fontFamily:
                      "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                    lineHeight: "1.6",
                    fontSize: "16px",
                    color: "#1f2937",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: basicInfo.site_overview || "",
                  }}
                />
              </div>
            )}

            {/* Organization Photos Gallery */}
            {orgPhotos && orgPhotos.length > 0 && (
              <div className="mt-6">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {orgPhotos.map((photo: any, index: number) => (
                    <div
                      key={photo.photo_id || index}
                      className="flex-shrink-0 w-32 h-32 rounded-lg overflow-hidden"
                    >
                      <ProfileImage
                        src={photo.medium_url || photo.thumbnail_url || ""}
                        alt={photo.title || `Photo ${index + 1}`}
                        fallbackSrc=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </MainCard>

          {/* Key Contacts Section */}
          {(primaryContact?.name ||
            primaryContact?.role ||
            primaryContact?.email ||
            primaryContact?.phone ||
            secondaryContact?.name ||
            secondaryContact?.role ||
            secondaryContact?.email ||
            secondaryContact?.phone) && (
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

      {activeTab === "sites" && (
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
