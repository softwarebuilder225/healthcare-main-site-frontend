"use client";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useParams } from "next/navigation";
import {
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import SocialProfiles from "@/components/ui/manage/org/SocialProfiles";
import Sites from "@/components/ui/manage/org/Sites";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import SiteImageSlider from "@/components/ui/SiteImageSlider";
import ContactInfo from "@/components/ui/ContactInfo";
import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
  getOrgPhotos,
} from "@/app/api/org";
import { normalizeUrl, parseSocialProfileValue } from "@/utils/index";

export default function InformationPage() {
  const { profileId } = useParams();

  const [loading, setLoading] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [orgSites, setOrgSites] = useState<any[]>([]);
  const [isLoadingSites, setIsLoadingSites] = useState(false);
  const [showMap, setShowMap] = useState(false); // Toggle between map and gallery
  const [qaData, setQAData] = useState<Record<string, any>>({});

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        // Fetch orgDetails first to get org_id
        await fetchOrgDetails();
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch organization details.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  // Fetch data that depends on orgDetails after it's loaded
  useEffect(() => {
    if (!orgDetails?.org_id) return;

    const fetchDependentData = async () => {
      try {
        await Promise.all([fetchOrgPhotos(), fetchOrgSites(), fetchOrgQA()]);
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch organization data.");
      }
    };
    fetchDependentData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgDetails?.org_id]);

  const fetchOrgDetails = async () => {
    if (!profileId) return;
    try {
      const responseData = await getOrgDetailInfo(String(profileId));
      if (responseData.status === "success") {
        const details = responseData.data;
        setOrgDetails(details);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization details.");
    }
  };

  const fetchOrgQA = async () => {
    if (!profileId) return;
    try {
      const responseData = await getOrgDetailQA(String(profileId));
      if (responseData.status === "success" && responseData.data?.groups) {
        // Parse social profile values from the API format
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
              // Parse social profile fields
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
    if (!profileId) return;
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
    if (!profileId || !orgDetails?.org_id) return;
    try {
      setIsLoadingPhotos(true);
      const responseData = await getOrgPhotos(String(profileId));
      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      console.error("Failed to fetch organization photos:", error?.message);
      showErrorToast(
        error?.message ||
          "Failed to fetch organization photos. Please try again."
      );
      setOrgPhotos([]);
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  // Address fields are at top level - memoized to recalculate when orgDetails changes
  // MUST be called before any early returns to follow Rules of Hooks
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

  const hasAddress = useMemo(
    () =>
      Boolean(
        addressDetails.address1 ||
          addressDetails.address2 ||
          addressDetails.city ||
          addressDetails.state ||
          addressDetails.postal_code ||
          addressDetails.country
      ),
    [addressDetails]
  );

  // Contact info is nested in contact object - memoized to recalculate when orgDetails changes
  // Use JSON.stringify to detect deep changes in the contact object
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

  // Get social profiles from QA data
  // MUST be called before any early returns to follow Rules of Hooks
  const socialProfiles = useMemo(() => {
    return qaData?.social_profiles || {};
  }, [qaData]);

  // Get basic information from QA data
  // MUST be called before any early returns to follow Rules of Hooks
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

  return (
    <div className="w-full">
      {orgDetails && (
        <div className="mb-6 w-full">
          {/* Original org detail section */}
          <div className="flex flex-col lg:flex-row gap-12 px-2 mb-6">
            <div className="w-full lg:w-[35%] min-h-[250px] flex flex-col gap-4">
              {/* Map/Gallery Toggle */}
              <div className="flex gap-2 mb-3">
                {orgPhotos && orgPhotos.length > 0 && (
                  <button
                    onClick={() => setShowMap(false)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      !showMap
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                    }`}
                  >
                    <Icon icon="tabler:photo" className="w-3 h-3 mr-1 inline" />
                    Gallery
                  </button>
                )}
                <button
                  onClick={() => setShowMap(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    showMap
                      ? "bg-blue-100 text-blue-700 border border-blue-200"
                      : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                  }`}
                >
                  <Icon icon="tabler:map-pin" className="w-3 h-3 mr-1 inline" />
                  Map
                </button>
              </div>

              {/* Conditional Rendering */}
              {orgPhotos && orgPhotos.length > 0 ? (
                <>
                  {showMap ? (
                    <SiteLocationMap
                      latitude={orgDetails?.latitude}
                      longitude={orgDetails?.longitude}
                      siteName={orgDetails?.name}
                    />
                  ) : (
                    <SiteImageSlider
                      siteName={orgDetails?.name}
                      photos={orgPhotos || []}
                      showOverlay={true}
                      showDots={true}
                      showCounter={true}
                    />
                  )}
                </>
              ) : (
                <SiteLocationMap
                  latitude={orgDetails?.latitude}
                  longitude={orgDetails?.longitude}
                  siteName={orgDetails?.name}
                />
              )}
            </div>
            <div className="w-full lg:w-[65%] flex flex-col">
              <MainCard className="flex flex-col p-6" border={true}>
                <div className="flex flex-col items-start gap-1 mb-4">
                  <p className="text-xl font-semibold text-gray-800 text-left">
                    {orgDetails?.name}
                  </p>
                  {hasAddress && (
                    <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                      {[addressDetails.address1, addressDetails.address2]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      {locationLine && `${locationLine} `}
                      {addressDetails.country || ""}
                    </p>
                  )}
                </div>

                {(contactInfo?.email ||
                  contactInfo?.website_url ||
                  contactInfo?.phone) && (
                  <div className="flex flex-col gap-2">
                    <h2 className="text-base font-medium text-gray-800 mb-2">
                      Organization Information
                    </h2>
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex flex-col gap-2 md:flex-row">
                        {contactInfo?.email && (
                          <div className="flex w-full md:w-1/3">
                            <ContactInfo
                              icon={
                                <MailOutlined className="text-sm text-[#4A5565]" />
                              }
                              title="Email"
                              value={contactInfo.email}
                              linkType="mailto"
                            />
                          </div>
                        )}
                        {contactInfo?.website_url && (
                          <div className="flex w-full md:w-1/3">
                            <ContactInfo
                              icon={
                                <GlobalOutlined className="text-sm text-[#4A5565]" />
                              }
                              title="Website"
                              value={contactInfo.website_url}
                              linkType="url"
                            />
                          </div>
                        )}
                        {contactInfo?.phone && (
                          <div className="flex w-full md:w-1/3">
                            <ContactInfo
                              icon={
                                <PhoneOutlined className="text-sm text-[#4A5565]" />
                              }
                              title="Phone"
                              value={contactInfo.phone}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </MainCard>

              <SocialProfiles
                socialProfiles={socialProfiles}
                isEditable={false}
                className="mt-4"
              />

              {(primaryContact?.name ||
                primaryContact?.role ||
                primaryContact?.email ||
                primaryContact?.phone) && (
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <div className="flex items-center gap-2 pb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Primary Contact
                    </h2>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-col gap-2 md:flex-row">
                      {primaryContact?.name && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Contact Person"
                            value={primaryContact.name}
                          />
                        </div>
                      )}
                      {primaryContact?.role && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Role"
                            value={primaryContact.role}
                          />
                        </div>
                      )}
                      {primaryContact?.email && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Email"
                            value={primaryContact.email}
                          />
                        </div>
                      )}
                      {primaryContact?.phone && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Phone"
                            value={primaryContact.phone}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </MainCard>
              )}

              {(secondaryContact?.name ||
                secondaryContact?.role ||
                secondaryContact?.email ||
                secondaryContact?.phone) && (
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <div className="flex items-center gap-2 pb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Secondary Contact
                    </h2>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-col gap-2 md:flex-row justify-between">
                      {secondaryContact?.name && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Contact Person"
                            value={secondaryContact.name}
                          />
                        </div>
                      )}
                      {secondaryContact?.role && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Role"
                            value={secondaryContact.role}
                          />
                        </div>
                      )}
                      {secondaryContact?.email && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Email"
                            value={secondaryContact.email}
                          />
                        </div>
                      )}
                      {secondaryContact?.phone && (
                        <div className="flex w-full md:w-1/4">
                          <ContactInfo
                            icon={
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            }
                            title="Phone"
                            value={secondaryContact.phone}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </MainCard>
              )}
            </div>
          </div>

          {/* Organization Info (QA) */}
          {basicInfo && Object.keys(basicInfo).length > 0 && (
            <div className="mb-6 w-full">
              <MainCard className="p-6" border={true}>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Basic Information
                  </h2>
                </div>
                <div className="mt-4">
                  {basicInfo.site_overview ? (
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
                  ) : (
                    <p className="text-sm text-gray-500">
                      No organization information available.
                    </p>
                  )}
                </div>
              </MainCard>
            </div>
          )}

          {/* Sites grid styled like FeaturedSites cards */}
          <Sites
            sites={orgSites}
            isLoading={isLoadingSites}
            getSiteHref={(profileId) => `/s/${profileId}`}
            linkTarget="_blank"
            showLoadingInSubtitle={true}
          />
        </div>
      )}
    </div>
  );
}
