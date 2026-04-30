"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import StatisticsCard from "@/components/ui/site-finder/StatisticsCard";
import CapabilitiesCard from "@/components/ui/site-finder/CapabilitiesCard";
import InfrastructureCard from "@/components/ui/site-finder/InfrastructureCard";
import AboutCard from "@/components/ui/site-finder/AboutCard";
import TeamCard from "@/components/ui/site-finder/TeamCard";
import Card from "@/components/ui/site-finder/Card";
import ChipItems from "@/components/ui/ChipItems";
import Trials from "@/components/ui/manage/site/Trials";
import OverviewCard from "@/components/ui/manage/site/OverviewCard";
import Photos from "@/components/ui/manage/site/Photos";
import SiteInfoHeader from "@/components/ui/manage/site/SiteInfoHeader";
import Table from "@/components/ui/table/Table";

import { PrivateContact } from "@/types/sites/profile";
import {
  normalizeContactInfo,
  type KeyContactEntry,
} from "@/components/ui/manage/org/KeyContactModal";

import { getSiteInfo } from "@/app/api/profiles/sites/info";
import { getSitePhotos } from "@/app/api/profiles/sites/photos";
import { getSiteTeamMembers } from "@/app/api/profiles/sites/team_members";
import {
  getSiteQADefinitions,
  getSiteDetailQA,
} from "@/app/api/profiles/sites/qa";
import { parseSocialProfileValue, getInitials } from "@/utils/index";

const StatisticsSection: React.FC<{ statistics: any }> = ({ statistics }) => {
  const statItems = [
    {
      key: "active_trials_count",
      label: "Active Trials",
      value: statistics.active_trials_count,
      colorClass: "text-foreground",
    },
    {
      key: "recruiting_trials_count",
      label: "Recruiting",
      value: statistics.recruiting_trials_count,
      colorClass: "text-foreground",
    },
    {
      key: "total_trials_count",
      label: "Total Trials",
      value: statistics.total_trials_count,
      colorClass: "text-foreground",
    },
    {
      key: "unique_sponsors_count",
      label: "Sponsors",
      value: statistics.unique_sponsors_count,
      colorClass: "text-foreground",
    },
    {
      key: "unique_conditions_count",
      label: "Therapeutic Areas",
      value: statistics.unique_conditions_count,
      colorClass: "text-foreground",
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
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {validStats.map((item) => {
        const displayValue = `${item.value}`;
        return (
          <StatisticsCard
            key={item.key}
            label={item.label}
            value={displayValue}
            colorClass={item.colorClass || "text-foreground"}
          />
        );
      })}
    </div>
  );
};

export default function SiteViewPage() {
  const { profileId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [sitePhotos, setSitePhotos] = useState<any[]>([]);
  const [qaData, setQAData] = useState<any>({});
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<
    "site-details" | "trials" | "private"
  >("site-details");
  const [privateContacts, setPrivateContacts] = useState<PrivateContact[]>([]);
  const [activeOrganization, setActiveOrganization] = useState<any>(null);

  const eligibileToViewPrivateTab =
    activeOrganization?.org_type === "kitsa" ||
    activeOrganization?.org_type === "sponsor";

  const handleBackClick = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/l");
    }
  };

  useEffect(() => {
    const syncActiveOrganization = () => {
      try {
        const raw = localStorage.getItem("active-org");
        setActiveOrganization(raw ? JSON.parse(raw) : null);
      } catch {
        setActiveOrganization(null);
      }
    };

    syncActiveOrganization();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "active-org") {
        syncActiveOrganization();
      }
    };

    const handleCustomStorageChange = (e: any) => {
      if (e.detail?.key === "active-org") {
        syncActiveOrganization();
      }
    };

    const handleFocus = () => {
      syncActiveOrganization();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("localStorageChange", handleCustomStorageChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("localStorageChange", handleCustomStorageChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    if (!profileId) return;
    const initialize = async () => {
      try {
        setLoading(true);
        const apisToInvoke = [
          fetchSiteDetails(),
          fetchQADefinitions(),
          fetchSitePhotos(),
        ];
        await Promise.all(apisToInvoke);
        await fetchSiteQA();
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch site information.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  useEffect(() => {
    if (!profileId) return;

    if (!eligibileToViewPrivateTab) {
      setPrivateContacts([]);
      if (activeTab === "private") {
        setActiveTab("site-details");
      }
      return;
    }

    fetchSiteTeamMembers();
  }, [profileId, eligibileToViewPrivateTab, activeTab]);

  const fetchSiteTeamMembers = async () => {
    try {
      const responseData = await getSiteTeamMembers({
        profile_id: String(profileId),
      });
      if (responseData.status === "success") {
        setPrivateContacts(responseData.data?.members || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site team members.");
    }
  };

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteInfo({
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
      const responseData = await getSiteQADefinitions(String(profileId), {
        include_inactive: false,
      });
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
          "twitter_profile_url",
          "linkedIn_page_url",
          "youtube_channel_url",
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
      const responseData = await getSitePhotos({
        profile_id: String(profileId),
      });
      if (responseData?.status === "success") {
        setSitePhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      console.error("Failed to fetch site photos:", error?.message);
      setSitePhotos([]);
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

  const primaryContactsList = useMemo(
    () => normalizeContactInfo(siteDetails?.primary_contact_info as any),
    [siteDetails?.primary_contact_info]
  );

  const secondaryContactsList = useMemo(
    () => normalizeContactInfo(siteDetails?.secondary_contact_info as any),
    [siteDetails?.secondary_contact_info]
  );

  const socialProfiles = useMemo(() => {
    // Get social profiles from formData (already parsed)
    const socialProfileFields = [
      "facebook_page_url",
      "instagram_profile_url",
      "yelp_business_page_url",
      "twitter_profile_url",
      "linkedIn_page_url",
      "youtube_channel_url",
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

  const siteName = siteDetails?.locations?.[0]?.name || "Site";
  const isVerified = siteDetails?.is_verified;
  const isAIEnabled = siteDetails?.is_ehr_connected;

  const handleShare = async () => {
    if (!profileId) return;
    const shareUrl = `${window.location.origin}/s/${profileId}`;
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
          onClick={handleBackClick}
          className="inline-flex items-center gap-2 transition-colors hover:opacity-80"
        >
          <ArrowLeftOutlined style={{ fontSize: "12px", color: "#4A5565" }} />
          <span className="text-sm text-muted-foreground hover:underline hover:text-muted-foreground">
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
          <span className="text-sm text-muted-foreground hover:underline hover:text-muted-foreground">
            Share
          </span>
        </button>
      </div>
      {/* Profile Header Card */}
      <MainCard
        className="p-6 mb-6 bg-white"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Left: Photos/Map */}
          <div className="w-full sm:w-[45%]">
            <Photos
              photos={sitePhotos}
              latitude={addressDetails.latitude}
              longitude={addressDetails.longitude}
              siteName={siteName}
            />
          </div>

          {/* Right: Site Info */}
          <div className="w-full sm:w-[55%] flex flex-col">
            <SiteInfoHeader
              siteName={siteName}
              profileId={profileId}
              locationLine={locationLine}
              address={addressDetails.address}
              city={addressDetails.city}
              state={addressDetails.state}
              zip={addressDetails.zip}
              country={addressDetails.country}
              phone={siteDetails?.phone}
              email={siteDetails?.email}
              websiteUrl={siteDetails?.website_url}
              socialProfiles={socialProfiles}
              isVerified={isVerified}
              isAIEnabled={isAIEnabled}
              qrCodeUrl={siteDetails?.qr_code_url}
              kitsaId={siteDetails?.kitsa_id}
            />
          </div>
        </div>
      </MainCard>

      {/* Tabs */}
      <div className="inline-flex items-center text-muted-foreground bg-card border border-border rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
        <button
          onClick={() => setActiveTab("site-details")}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "site-details"
            ? "text-foreground bg-muted"
            : "text-muted-foreground"
            }`}
        >
          Site Details
        </button>
        <button
          onClick={() => setActiveTab("trials")}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "trials"
            ? "text-foreground bg-muted"
            : "text-muted-foreground"
            }`}
        >
          Trials
        </button>
        {eligibileToViewPrivateTab && privateContacts.length > 0 && (
          <button
            onClick={() => setActiveTab("private")}
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "private"
              ? "text-foreground bg-muted"
              : "text-muted-foreground"
              }`}
          >
            Private
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "site-details" && (
        <div className="space-y-6">
          {/* Site Overview Section */}
          <OverviewCard
            title="Site Overview"
            qaData={qaData}
            affiliatedGroups={siteDetails?.affiliated_groups || []}
            associatedOrganizations={siteDetails?.associated_organizations || []}
          />

          {/* Statistics Section - Below Site Overview */}
          {siteDetails?.statistics &&
            Object.keys(siteDetails.statistics).length > 0 && (
              <div
                className={`flex flex-col gap-4 p-5 rounded-xl bg-card relative border border-solid border-border`}
              >
                <StatisticsSection statistics={siteDetails.statistics} />
              </div>
            )}

          {/* Key Contacts Section */}
          {(() => {
            const allContacts = [
              ...primaryContactsList
                .filter((c) => c.name || c.role || c.email || c.phone)
                .map((c) => ({ ...c, type: "Primary" as const })),
              ...secondaryContactsList
                .filter((c) => c.name || c.role || c.email || c.phone)
                .map((c) => ({ ...c, type: "Secondary" as const })),
            ];
            if (allContacts.length === 0) return null;
            return (
              <MainCard
                className="overflow-hidden"
                border={true}
                boxShadow={true}
                rounded="rounded-lg"
              >
                <div className="px-4 pt-4 pb-3 flex items-center gap-2 border-b border-gray-100">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Icon icon="tabler:users" className="w-4 h-4" />
                  </div>
                  <h2 className="text-[14px] font-semibold text-gray-800">Key Contacts</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {allContacts.map((contact, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 bg-white border border-gray-200 shadow-sm rounded-xl"
                      >
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold bg-indigo-500 flex-shrink-0 text-xs">
                          {getInitials(contact.name || "?")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-800 truncate">
                              {contact.name || "—"}
                            </span>
                            <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full flex-shrink-0 ${
                              contact.type === "Primary"
                                ? "bg-blue-50 text-blue-600"
                                : "bg-gray-100 text-gray-500"
                            }`}>
                              {contact.type}
                            </span>
                          </div>
                          {contact.role && (
                            <p className="text-xs text-gray-400 truncate mt-0.5">{contact.role}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </MainCard>
            );
          })()}

          {/* Conditions */}
          {formattedConditions.length > 0 && (
            <Card
              className="mt-4"
              title="Conditions"
              icon={<Image src="/images/Sites/conditions.svg" width={16} height={16} alt="Conditions" />}
            >
              <div className="flex flex-wrap gap-2">
                <ChipItems items={formattedConditions} size="medium" />
              </div>
            </Card>
          )}

          {/* Sponsors */}
          {formattedSponsors.length > 0 && (
            <Card
              className="mt-4"
              title="Sponsors"
              icon={<Image src="/images/Sites/sponsors.svg" width={16} height={16} alt="Sponsors" />}
            >
              <div className="flex flex-wrap gap-2">
                <ChipItems items={formattedSponsors} size="medium" />
              </div>
            </Card>
          )}

          {/* Team & Expertise */}
          <TeamCard
            title="Team & Expertise"
            className="mt-4"
            icon={<Icon icon="tabler:users-group" className="w-4 h-4" />}
            qaData={qaData}
          />

          {/* Capabilities & Experience */}
          <CapabilitiesCard
            title="Capabilities & Experience"
            className="mt-4"
            icon={<Icon icon="tabler:bolt" className="w-4 h-4" />}
            qaData={qaData}
          />

          {/* Infrastructure */}
          <InfrastructureCard
            title="Infrastructure"
            className="mt-4"
            icon={<Icon icon="tabler:building-factory-2" className="w-4 h-4" />}
            qaData={qaData}
          />

          {/* About */}
          <AboutCard
            title="About"
            className="mt-4"
            icon={<Icon icon="tabler:info-circle" className="w-4 h-4" />}
            qaData={qaData}
          />
        </div>
      )}

      {activeTab === "trials" && <Trials profileId={profileId} />}

      {activeTab === "private" && privateContacts.length > 0 && (
        <div className="space-y-4">
          <MainCard
            className="p-4"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="flex items-center gap-2 mb-4">
              <Icon icon="tabler:lock" className="w-4 h-4 text-kitsa-navy" />
              <h2 className="text-base font-medium text-kitsa-navy">
                Private Team Members
              </h2>
            </div>

            <Table
              id="private-contacts-table"
              columns={[
                {
                  label: "Name",
                  accessor: "display_name",
                  sortable: true,
                  renderCell: (row: PrivateContact) => (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold bg-indigo-500 flex-shrink-0 text-xs">
                        {getInitials(row.full_name || "?")}
                      </div>
                      <span className="font-medium text-foreground text-sm">
                        {row.display_name || row.full_name || "—"}
                      </span>
                    </div>
                  ),
                },
                {
                  label: "Department",
                  accessor: "department",
                  sortable: true,
                  renderCell: (row: PrivateContact) => (
                    <span className="text-sm text-muted-foreground">
                      {row.department || "—"}
                    </span>
                  ),
                },
                {
                  label: "Role",
                  accessor: "role",
                  sortable: true,
                  renderCell: (row: PrivateContact) => (
                    <span className="text-sm text-muted-foreground">
                      {row.role || "—"}
                    </span>
                  ),
                },
                {
                  label: "Email",
                  accessor: "email",
                  sortable: true,
                  renderCell: (row: PrivateContact) => (
                    <span className="text-sm text-muted-foreground">
                      {row.email || "—"}
                    </span>
                  ),
                },
                {
                  label: "Phone",
                  accessor: "phone",
                  sortable: false,
                  renderCell: (row: PrivateContact) => (
                    <span className="text-sm text-muted-foreground">
                      {row.phone || row.mobile_phone || "—"}
                    </span>
                  ),
                },
              ]}
              data={privateContacts}
              loading={false}
              searchPlaceholder="Search team members..."
              filters={[]}
              onFilterChange={() => { }}
              onApplyFilters={() => { }}
              onRemoveFilter={() => { }}
              onResetFilters={() => { }}
            />
          </MainCard>
        </div>
      )}
    </div>
  );
}
