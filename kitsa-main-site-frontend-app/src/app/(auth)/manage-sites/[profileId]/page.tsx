"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  EditOutlined,
  LoadingOutlined,
  PlusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";
import { MapPin, Users, Lock, Map, LayoutList, Zap, Cpu, Info } from "lucide-react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileInfoModal from "@/components/ui/manage/site/ProfileInfoModal";
import ProfileIdModal from "@/components/ui/manage/site/ProfileIdModal";
import PrimaryContactModal from "@/components/ui/manage/site/PrimaryContactModal";
import {
  normalizeContactInfo,
  type KeyContactEntry,
} from "@/components/ui/manage/org/KeyContactModal";
import QASectionModal from "@/components/ui/manage/site/QASectionModal";
import OverviewCard from "@/components/ui/manage/site/OverviewCard";
import OverviewEditModal from "@/components/ui/manage/site/EditOverviewModal";
import Photos from "@/components/ui/manage/site/Photos";
import EditPhotosModal from "@/components/ui/manage/site/EditPhotosModal";
import TrialsList from "@/components/ui/manage/site/TrialsList";
import TeamCard from "@/components/ui/site-finder/TeamCard";
import CapabilitiesCard from "@/components/ui/site-finder/CapabilitiesCard";
import InfrastructureCard from "@/components/ui/site-finder/InfrastructureCard";
import AboutCard from "@/components/ui/site-finder/AboutCard";
import TextField from "@/components/ui/TextField";
import GoogleMapsDataModal from "@/components/ui/manage/site/GoogleMapsDataModal";
import SiteInfoHeader from "@/components/ui/manage/site/SiteInfoHeader";

import PrivateMemberModal from "@/components/ui/manage/site/PrivateMemberModal";

import {
  getSiteInfo,
  updateSiteContact,
  updateSiteProfileId,
  toggleOrgAssociationIsPublic,
} from "@/app/api/profiles/sites/info";
import {
  getSitePhotos,
  deleteSitePhoto,
  deleteAllSitePhotos,
  uploadSitePhotos,
  setSitePhotoPrimary,
  reorderSitePhotos,
} from "@/app/api/profiles/sites/photos";
import {
  getSiteQADefinitions,
  getSiteDetailQA,
  updateSiteQA,
} from "@/app/api/profiles/sites/qa";
import {
  manageSiteTrials,
  addSiteTrial,
} from "@/app/api/profiles/sites/trials";
import { fetchSitesGoogleMaps } from "@/app/api/profiles/common/google_maps/fetch";

import {
  renameSitesImmediate,
  updateSiteLocationsImmediate,
} from "@/app/api/kitsa-admin/site-curation/index";
import {
  updateAffiliatedGroups,
  updateOrgSiteAssociation,
} from "@/app/api/kitsa-admin/site-curation/index";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  getInitials,
  parseSocialProfileValue,
  formatSocialProfileValue,
} from "@/utils/index";

import {
  getSiteTeamMembers,
  createSiteTeamMember,
  updateSiteTeamMember,
  deleteSiteTeamMember,
} from "@/app/api/profiles/sites/team_members";

import { SiteProfilePhoto, PrivateContact } from "@/types/sites/profile";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";

export default function SiteManagePage() {
  const { profileId } = useParams();
  const router = useRouter();
  const lastInitializedProfileIdRef = useRef<string | null>(null);

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [isProfileInfoModalOpen, setIsProfileInfoModalOpen] = useState(false);
  const [isProfileIdModalOpen, setIsProfileIdModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [isTeamExpertiseModalOpen, setIsTeamExpertiseModalOpen] =
    useState(false);
  const [isCapabilitiesModalOpen, setIsCapabilitiesModalOpen] = useState(false);
  const [isInfrastructureModalOpen, setIsInfrastructureModalOpen] =
    useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [orgPhotos, setOrgPhotos] = useState<SiteProfilePhoto[]>([]);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [isDeleteAllPhotosModalOpen, setIsDeleteAllPhotosModalOpen] =
    useState(false);
  const [isAllPhotosDeleting, setIsAllPhotosDeleting] = useState(false);
  const [isSettingPrimary, setIsSettingPrimary] = useState(false);
  const [isEditPhotosModalOpen, setIsEditPhotosModalOpen] = useState(false);

  // QA form state
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [qaData, setQAData] = useState<any>({});

  // Affiliated groups & orgs state
  const [availableAffiliatedGroups, setAvailableAffiliatedGroups] = useState<string[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  // Google Maps integration state
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [googleMapsLinkError, setGoogleMapsLinkError] = useState("");
  const [googleMapsData, setGoogleMapsData] = useState<any>({});
  const [isFetchingGoogleMaps, setIsFetchingGoogleMaps] = useState(false);
  const [isGoogleMapsModalOpen, setIsGoogleMapsModalOpen] = useState(false);

  // Trials state
  const [siteTrials, setSiteTrials] = useState<any[]>([]);
  const [isLoadingTrials, setIsLoadingTrials] = useState(false);
  const [updatingTrialStatus, setUpdatingTrialStatus] = useState<string | null>(
    null
  );
  const [togglingVisibilityNctId, setTogglingVisibilityNctId] = useState<string | null>(null);

  // Private contacts (team members) state
  const [privateContacts, setPrivateContacts] = useState<PrivateContact[]>([]);
  const [isLoadingPrivateContacts, setIsLoadingPrivateContacts] =
    useState(false);
  const [isPrivateMemberModalOpen, setIsPrivateMemberModalOpen] =
    useState(false);
  const [editingMember, setEditingMember] = useState<PrivateContact | null>(
    null
  );
  const [isDeletingMember, setIsDeletingMember] = useState<number | null>(null);
  const [isConfirmDeleteMemberOpen, setIsConfirmDeleteMemberOpen] =
    useState(false);
  const [memberToDelete, setMemberToDelete] = useState<PrivateContact | null>(
    null
  );

  const [activeTab, setActiveTab] = useState<
    "site-details" | "trials" | "private"
  >("site-details");

  useEffect(() => {
    const normalizedProfileId = Array.isArray(profileId)
      ? profileId[0]
      : String(profileId || "");
    if (!normalizedProfileId) return;
    if (lastInitializedProfileIdRef.current === normalizedProfileId) return;
    lastInitializedProfileIdRef.current = normalizedProfileId;

    const initialize = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchSiteDetails(),
          fetchSitePhotos(),
          fetchQADefinitions(),
          fetchPrivateContacts(),
          fetchSiteCurationFilterValues(),
        ]);
        await fetchSiteQA();
        await fetchSiteTrials();
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch site details.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteInfo({
        profile_id: String(profileId),
      });
      if (responseData.status === "success") {
        setSiteDetails(responseData.data);
      } else {
        showErrorToast(responseData.message || "Failed to fetch site details.");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site details.");
    }
  };

  const fetchSiteCurationFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "site_finder",
      });
      setAvailableAffiliatedGroups(responseData?.affiliated_groups || []);
      setAllOrgs(responseData?.organizations || []);
    } catch (error: any) {
      console.error(error?.message || "Failed to fetch site curation filter values.");
    }
  };

  const fetchQADefinitions = async () => {
    try {
      const responseData: any = await getSiteQADefinitions(String(profileId), {
        include_inactive: false,
      });
      setQADefinitions(responseData.data?.groups || []);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site QA definitions.");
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
                  // Handle social profile fields - parse the string format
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
    try {
      const responseData = await getSitePhotos({
        profile_id: String(profileId),
      });
      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
      } else {
        showErrorToast(responseData.message || "Failed to fetch site photos.");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site photos.");
    }
  };

  const fetchSiteTrials = async () => {
    if (!profileId) return;
    try {
      setIsLoadingTrials(true);
      const responseData = await manageSiteTrials({
        profile_id: String(profileId),
        page: 0,
        limit: 100,
      });
      if (responseData.status === "success") {
        setSiteTrials(responseData.data.trials || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site trials.");
      setSiteTrials([]);
    } finally {
      setIsLoadingTrials(false);
    }
  };

  const fetchPrivateContacts = async () => {
    if (!profileId) return;
    try {
      setIsLoadingPrivateContacts(true);
      const responseData = await getSiteTeamMembers({
        profile_id: String(profileId),
      });
      if (responseData.status === "success") {
        setPrivateContacts(responseData.data?.members || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch team members.");
    } finally {
      setIsLoadingPrivateContacts(false);
    }
  };

  const handleSaveAffiliatedGroups = async (groups: string[]) => {
    if (!siteDetails?.kitsa_id) return;
    try {
      await updateAffiliatedGroups({
        kitsa_id: siteDetails.kitsa_id,
        affiliated_groups: groups,
      });
      setSiteDetails((prev: any) => ({ ...prev, affiliated_groups: groups }));
      showSuccessToast("Affiliated groups updated successfully");
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update affiliated groups.");
    }
  };

  const handleUpdateOrgVisibility = async (orgId: number, isPublic: boolean) => {
    if (!siteDetails?.site_id) return;
    // Find the org so we have its profile_id
    const org = (siteDetails?.associated_organizations || []).find(
      (o: any) => o.org_id === orgId
    );
    if (!org) return;
    try {
      await toggleOrgAssociationIsPublic({
        profile_id: String(profileId),
        org_id: orgId,
        is_public: isPublic,
      });
      // Sync local siteDetails so the chip reflects the new state
      setSiteDetails((prev: any) => ({
        ...prev,
        associated_organizations: (prev?.associated_organizations || []).map(
          (o: any) => (o.org_id === orgId ? { ...o, is_public: isPublic } : o)
        ),
      }));
      showSuccessToast(
        `Organization set to ${isPublic ? "Visible" : "Hidden"} successfully`
      );
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update organization visibility.");
      throw error; // re-throw so EditOverviewModal reverts its optimistic state
    }
  };

  const handleAddTrial = async (nctId: string) => {
    if (!profileId) {
      showErrorToast("Profile ID is missing. Please refresh the page.");
      return;
    }

    try {
      await addSiteTrial({
        profile_id: String(profileId),
        nct_id: nctId,
        is_visible: true,
      });
      showSuccessToast(`Trial ${nctId} added successfully!`);
      await fetchSiteTrials();
    } catch (error: any) {
      showErrorToast(
        error?.message || `Failed to add trial ${nctId}. Please try again.`
      );
      throw error;
    }
  };

  const handleToggleTrialVisibility = async (trial: any) => {
    if (!trial.nct_id) {
      showErrorToast("NCT ID is missing for this trial.");
      return;
    }

    const newVisibility = !trial.is_visible;

    try {
      setTogglingVisibilityNctId(trial.nct_id);
      // Use addSiteTrial for upsert - it will update existing trial
      const response = await addSiteTrial({
        profile_id: String(profileId),
        nct_id: trial.nct_id,
        is_visible: newVisibility,
        // Preserve existing recruitment_status if it exists (not null/undefined)
        // Convert display label to enum value before sending to the backend
        recruitment_status:
          trial.recruitment_status &&
            typeof trial.recruitment_status === "string"
            ? convertStatusToEnum(trial.recruitment_status)
            : undefined,
      });

      // Update state with actual backend response to ensure sync
      if (response?.status === "success" && response?.data) {
        setSiteTrials((prev) =>
          prev.map((t) =>
            t.nct_id === trial.nct_id
              ? {
                ...t,
                is_visible: response.data.is_visible ?? newVisibility,
                recruitment_status:
                  response.data.recruitment_status ?? t.recruitment_status,
              }
              : t
          )
        );
      }

      showSuccessToast(
        `Trial visibility ${newVisibility ? "enabled" : "disabled"
        } successfully!`
      );
    } catch (error: any) {
      showErrorToast(
        error?.message || "Failed to update trial visibility. Please try again."
      );
    } finally {
      setTogglingVisibilityNctId(null);
    }
  };

  // Helper function to convert display text to enum value
  const convertStatusToEnum = (status: string): string => {
    // Mapping from display text to enum values
    const displayToEnum: Record<string, string> = {
      Recruiting: "RECRUITING",
      "Not Yet Recruiting": "NOT_YET_RECRUITING",
      "Not yet recruiting": "NOT_YET_RECRUITING",
      "Active, Not Recruiting": "ACTIVE_NOT_RECRUITING",
      "Active, not recruiting": "ACTIVE_NOT_RECRUITING",
      "Enrolling by Invitation": "ENROLLING_BY_INVITATION",
      "Enrolling by invitation": "ENROLLING_BY_INVITATION",
      Suspended: "SUSPENDED",
      Terminated: "TERMINATED",
      Completed: "COMPLETED",
      Withdrawn: "WITHDRAWN",
      Available: "AVAILABLE",
    };

    // If already an enum value, return as-is
    if (
      [
        "RECRUITING",
        "NOT_YET_RECRUITING",
        "ACTIVE_NOT_RECRUITING",
        "ENROLLING_BY_INVITATION",
        "SUSPENDED",
        "TERMINATED",
        "COMPLETED",
        "WITHDRAWN",
        "AVAILABLE",
      ].includes(status)
    ) {
      return status;
    }

    // Try to convert from display text
    return displayToEnum[status] || status;
  };

  const handleUpdateTrialRecruitmentStatus = async (
    trial: any,
    recruitmentStatus: string
  ) => {
    if (!trial.nct_id) {
      showErrorToast("NCT ID is missing for this trial.");
      return;
    }

    // Convert display text to enum value if needed
    const enumStatus = convertStatusToEnum(recruitmentStatus);

    try {
      // Set loading state for this specific trial
      setUpdatingTrialStatus(trial.nct_id);

      // Use addSiteTrial for upsert - it will update existing trial
      const response = await addSiteTrial({
        profile_id: String(profileId),
        nct_id: trial.nct_id,
        recruitment_status: enumStatus,
        // Only include is_visible if it's explicitly a boolean (not null or undefined)
        is_visible:
          typeof trial.is_visible === "boolean" ? trial.is_visible : undefined,
      });

      // Update state with actual backend response to ensure sync
      if (response?.status === "success" && response?.data) {
        setSiteTrials((prev) =>
          prev.map((t) =>
            t.nct_id === trial.nct_id
              ? {
                ...t,
                recruitment_status:
                  response.data.recruitment_status ?? enumStatus,
                is_visible: response.data.is_visible ?? t.is_visible,
              }
              : t
          )
        );
      }

      showSuccessToast("Recruitment status updated successfully!");
    } catch (error: any) {
      showErrorToast(
        error?.message ||
        "Failed to update recruitment status. Please try again."
      );
    } finally {
      // Clear loading state
      setUpdatingTrialStatus(null);
    }
  };

  const handleUpdateProfileId = async (newProfileId: string) => {
    if (!siteDetails?.site_id) {
      showErrorToast("Site ID is missing. Please refresh the page.");
      return;
    }

    if (newProfileId === String(profileId)) {
      showErrorToast("Profile ID is the same as the current one.");
      return;
    }

    try {
      setModalLoading(true);
      await updateSiteProfileId({
        current_profile_id: String(profileId),
        new_profile_id: newProfileId,
      });
      showSuccessToast("Profile ID updated successfully");
      setIsProfileIdModalOpen(false);
      router.push(`/manage-sites/${newProfileId}`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile ID");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateProfileInfo = async (updates: {
    name?: string;
    address?: Record<string, string | number>;
    contact?: { website_url?: string; phone?: string; email?: string };
    socialProfiles?: Record<string, string>;
  }) => {
    if (!siteDetails?.site_id) {
      showErrorToast("Site ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);

      // Update name if changed
      if (updates.name) {
        await renameSitesImmediate({
          site_renames: [
            { site_id: Number(siteDetails.site_id), new_name: updates.name },
          ],
          reason: "Calling from Site Management Page",
          user_id: activeOrganization?.user_id,
        });
        setSiteDetails((prev: any) => ({
          ...prev,
          locations: prev.locations?.map((loc: any, idx: number) =>
            idx === 0 ? { ...loc, name: updates.name } : loc
          ),
        }));
      }

      // Update address if changed
      if (updates.address) {
        await updateSiteLocationsImmediate({
          site_locations: [
            {
              site_id: Number(siteDetails.site_id),
              address: updates.address.address as string,
              address2: updates.address.address2 as string,
              city: updates.address.city as string,
              state: updates.address.state as string,
              zip: updates.address.zip as string,
              country: updates.address.country as string,
              latitude: updates.address.latitude as number,
              longitude: updates.address.longitude as number,
              coordinate_source: "geocoded",
            },
          ],
          reason: "Calling from Site Management Page",
          user_id: activeOrganization?.user_id,
        });
        setSiteDetails((prev: any) => ({
          ...prev,
          locations: prev.locations?.map((loc: any, idx: number) =>
            idx === 0
              ? {
                ...loc,
                address: updates.address?.address,
                address2: updates.address?.address2,
                city: updates.address?.city,
                state: updates.address?.state,
                zip: updates.address?.zip,
                country: updates.address?.country,
                latitude: updates.address?.latitude,
                longitude: updates.address?.longitude,
              }
              : loc
          ),
        }));
      }

      // Update contact info if changed
      if (updates.contact) {
        await updateSiteContact(String(profileId), {
          website_url: updates.contact.website_url,
          phone: updates.contact.phone,
          email:
            updates.contact.email === "" || updates.contact.email === undefined
              ? null
              : updates.contact.email,
          primary_contact_info: siteDetails.primary_contact_info || {},
          secondary_contact_info: siteDetails.secondary_contact_info || {},
        });
        setSiteDetails((prev: any) => ({
          ...prev,
          website_url: updates.contact?.website_url,
          phone: updates.contact?.phone,
          email: updates.contact?.email,
        }));
      }

      // Update social profiles if changed
      if (updates.socialProfiles) {
        const defMap = buildDefinitionMap(qaDefinitions);
        const payload: Record<string, any> = {};

        Object.entries(updates.socialProfiles).forEach(
          ([questionId, value]) => {
            const def = defMap[questionId];
            if (!def) return;
            const url = value as string;
            if (url && url.trim()) {
              payload[questionId] = formatSocialProfileValue(url);
            } else {
              payload[questionId] = "";
            }
          }
        );

        if (Object.keys(payload).length > 0) {
          await updateSiteQA(String(profileId), {
            answers: payload,
          });

          setFormData((prev: any) => ({
            ...prev,
            ...updates.socialProfiles,
          }));
        }
      }

      showSuccessToast("Profile information updated");
      setIsProfileInfoModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile information");
    } finally {
      setModalLoading(false);
    }
  };

  // Handler for PrimaryContactModal (Key Contacts: up to 5 primary + 5 secondary).
  // Backend accepts JSON only: primary_contact_info / secondary_contact_info as objects with numeric keys.
  const handleUpdateKeyContacts = async (updates: {
    primary?: KeyContactEntry[];
    secondary?: KeyContactEntry[];
  }) => {
    if (!siteDetails?.site_id) {
      showErrorToast("Site ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);

      type ContactEntry = {
        name: string;
        role: string;
        email: string | null;
        phone: string;
      };
      const contactUpdates: {
        primary_contact_info?: Record<string, ContactEntry>;
        secondary_contact_info?: Record<string, ContactEntry>;
      } = {};

      if (updates.primary !== undefined) {
        if (updates.primary.length > 0) {
          const arr = updates.primary.map((c) => ({
            name: c.name?.trim() || "",
            role: c.role?.trim() || "",
            email: c.email?.trim() || null,
            phone: c.phone?.trim() || "",
          }));
          contactUpdates.primary_contact_info = Object.fromEntries(
            arr.map((c, i) => [String(i), c])
          );
        } else {
          contactUpdates.primary_contact_info = {};
        }
      }

      if (updates.secondary !== undefined) {
        if (updates.secondary.length > 0) {
          const arr = updates.secondary.map((c) => ({
            name: c.name?.trim() || "",
            role: c.role?.trim() || "",
            email: c.email?.trim() || null,
            phone: c.phone?.trim() || "",
          }));
          contactUpdates.secondary_contact_info = Object.fromEntries(
            arr.map((c, i) => [String(i), c])
          );
        } else {
          contactUpdates.secondary_contact_info = {};
        }
      }

      const updateData = {
        website_url: siteDetails.website_url || undefined,
        phone: siteDetails.phone || undefined,
        email:
          siteDetails.email === "" || siteDetails.email === undefined
            ? null
            : siteDetails.email,
        ...contactUpdates,
      };

      console.log('updateData', updateData)

      const response = await updateSiteContact(String(profileId), updateData);
      if (response?.status === "success") {
        showSuccessToast(response?.message || "Contacts updated successfully!");
        setSiteDetails((prev: any) => ({
          ...prev,
          primary_contact_info:
            response?.data?.contact !== undefined
              ? response.data.contact.primary_contact_info
              : "primary_contact_info" in contactUpdates
                ? contactUpdates.primary_contact_info
                : prev.primary_contact_info,
          secondary_contact_info:
            response?.data?.contact !== undefined
              ? response.data.contact.secondary_contact_info
              : "secondary_contact_info" in contactUpdates
                ? contactUpdates.secondary_contact_info
                : prev.secondary_contact_info,
        }));
        setIsPrimaryContactModalOpen(false);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update key contacts.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string | number) => {
    if (!profileId) {
      showErrorToast("Profile ID is missing. Please refresh the page.");
      return;
    }
    try {
      await deleteSitePhoto({
        profile_id: String(profileId),
        photo_id: Number(photoId),
      });
      showSuccessToast("Photo deleted successfully!");
      await fetchSitePhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete site photo.");
    }
  };

  const handleSetPrimaryPhoto = async (photoId: string | number) => {
    try {
      setIsSettingPrimary(true);

      const response = await setSitePhotoPrimary({
        profile_id: String(profileId),
        photo_id: Number(photoId),
      });

      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Photo set as primary successfully!"
        );
        await fetchSitePhotos();
      } else {
        showErrorToast(response?.message || "Failed to set photo as primary.");
      }
    } catch (error: any) {
      showErrorToast(
        error?.message || "Failed to set photo as primary. Please try again."
      );
    } finally {
      setIsSettingPrimary(false);
    }
  };

  const handleReorderPhotos = async (orderedPhotoIds: number[]) => {
    try {
      const responseData = await reorderSitePhotos({
        profile_id: String(profileId),
        photo_ids: orderedPhotoIds,
      });

      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
        showSuccessToast("Photos reordered successfully!");
      } else {
        showErrorToast(responseData.message || "Failed to fetch site photos.");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to reorder photos.");
    }
  };

  const handleConfirmDeleteAllPhotos = async () => {
    if (!profileId) {
      showErrorToast("Profile ID is missing. Please refresh the page.");
      return;
    }
    try {
      setIsAllPhotosDeleting(true);
      await deleteAllSitePhotos({
        profile_id: String(profileId),
      });
      showSuccessToast("All site photos deleted successfully!");
      await fetchSitePhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete site photos.");
    } finally {
      setIsAllPhotosDeleting(false);
      setIsDeleteAllPhotosModalOpen(false);
    }
  };

  const buildDefinitionMap = (groups: any[]) => {
    const defMap: Record<string, any> = {};
    groups.forEach((group) => {
      (group.questions || []).forEach((q: any) => {
        defMap[q.question_id] = q;
      });
    });
    return defMap;
  };

  const handleInputChange = (questionId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleUpdateQA = async (
    groupName: string,
    updatedData: Record<string, any>
  ) => {
    setModalLoading(true);
    try {
      const defMap = buildDefinitionMap(qaDefinitions);
      const payload: Record<string, any> = {};

      Object.entries(updatedData).forEach(([questionId, value]) => {
        const def = defMap[questionId];
        if (!def) return;

        if (def.form_field_type === "multiselect_with_other") {
          if (
            value &&
            typeof value === "object" &&
            value.standard !== undefined
          ) {
            const options = def?.allowed_values?.options || [];
            const standardValues = (value.standard || []).map(
              (label: string) => {
                const option = options.find((opt: any) => opt.label === label);
                return option?.value || label;
              }
            );
            payload[questionId] = {
              standard: standardValues,
              custom: value.custom || [],
            };
          } else if (Array.isArray(value)) {
            const options = def?.allowed_values?.options || [];
            const standardSet = new Set(
              options.map((opt: any) =>
                opt?.value !== undefined ? opt.value : opt
              )
            );
            const selectedValues: string[] = value as string[];
            const standard: string[] = [];
            const custom: string[] = [];
            selectedValues.forEach((v) => {
              if (standardSet.has(v)) standard.push(v);
              else if (typeof v === "string" && v.trim().length > 0)
                custom.push(v);
            });
            payload[questionId] = { standard, custom };
          } else {
            payload[questionId] = { standard: [], custom: [] };
          }
        } else if (def.form_field_type === "multiselect") {
          const options = def?.allowed_values?.options || [];
          const convertedValues = (value || []).map((label: string) => {
            const option = options.find((opt: any) => opt.label === label);
            return option?.value || label;
          });
          payload[questionId] = convertedValues;
        } else {
          payload[questionId] = value;
        }
      });

      const response = await updateSiteQA(String(profileId), {
        answers: payload,
      });

      if (response.status === "success") {
        const updatedFormData = { ...formData, ...updatedData };
        setFormData(updatedFormData);

        // Optimistically update qaData so OverviewCard reflects changes immediately,
        // without waiting for fetchSiteQA (which may return stale data on fast saves)
        setQAData((prev: any) => {
          if (!prev) return prev;
          const newData = { ...prev };
          Object.entries(updatedData).forEach(([questionId, value]) => {
            let found = false;
            // Search existing groups for this question ID and update in place
            Object.keys(newData).forEach((group) => {
              if (
                newData[group] &&
                typeof newData[group] === "object" &&
                Object.prototype.hasOwnProperty.call(newData[group], questionId)
              ) {
                newData[group] = { ...newData[group], [questionId]: value };
                found = true;
              }
            });
            // If not found (key was null/missing from API), locate group via qaDefinitions
            if (!found) {
              for (const defGroup of qaDefinitions) {
                const hasQuestion = (defGroup.questions || []).some(
                  (q: any) => q.question_id === questionId
                );
                if (hasQuestion) {
                  newData[defGroup.group_name] = {
                    ...(newData[defGroup.group_name] || {}),
                    [questionId]: value,
                  };
                  break;
                }
              }
            }
          });
          return newData;
        });

        // Refetch QA data to ensure qaData is in sync with the API
        await fetchSiteQA();

        showSuccessToast(response?.message || "Section updated successfully!");
        setIsQAModalOpen(false);
        setIsTeamExpertiseModalOpen(false);
        setIsCapabilitiesModalOpen(false);
        setIsInfrastructureModalOpen(false);
        setIsAboutModalOpen(false);
      } else {
        showErrorToast(response.message || "Failed to update section");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update section.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleAddOrUpdateMember = async (memberData: PrivateContact | PrivateContact[]) => {
    try {
      setModalLoading(true);
      if (editingMember) {
        const data = memberData as PrivateContact;
        await updateSiteTeamMember(String(profileId), editingMember.id, {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          role: data.role,
          phone: data.phone,
          title: data.title,
          department: data.department,
          credentials: data.credentials,
          notes: data.notes,
        });
        showSuccessToast("Team member updated successfully!");
      } else {
        const members = Array.isArray(memberData) ? memberData : [memberData];
        const toPayload = (m: PrivateContact) => ({
          first_name: m.first_name,
          last_name: m.last_name,
          role: m.role,
          email: m.email || undefined,
          phone: m.phone || undefined,
          title: m.title || undefined,
          department: m.department || undefined,
          credentials: m.credentials,
          notes: m.notes || undefined,
        });
        await createSiteTeamMember({
          profile_id: String(profileId),
          members: members.map(toPayload),
        });
        showSuccessToast(
          members.length === 1
            ? "Team member added successfully!"
            : `${members.length} team members added successfully!`
        );
      }
      await fetchPrivateContacts();
      setIsPrivateMemberModalOpen(false);
      setEditingMember(null);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to save team member.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteMember = async (member: PrivateContact) => {
    setMemberToDelete(member);
    setIsConfirmDeleteMemberOpen(true);
  };

  const handleConfirmDeleteMember = async () => {
    if (!memberToDelete) return;
    try {
      setIsDeletingMember(memberToDelete.id);
      await deleteSiteTeamMember(String(profileId), memberToDelete.id);
      showSuccessToast("Team member removed successfully!");
      await fetchPrivateContacts();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to remove team member.");
    } finally {
      setIsDeletingMember(null);
      setIsConfirmDeleteMemberOpen(false);
      setMemberToDelete(null);
    }
  };

  const handleEditMember = (member: PrivateContact) => {
    setEditingMember(member);
    setIsPrivateMemberModalOpen(true);
  };

  // Address fields are at locations[0] level - memoized to recalculate when siteDetails changes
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

  const validateGoogleMapsLink = (link: string): boolean => {
    if (!link.trim()) {
      return true; // Empty is valid (will use profile_id)
    }
    return link.trim().startsWith("https://maps.app.goo.gl/");
  };

  const handleGoogleMapsLinkChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setGoogleMapsLink(value);

    // Validate on change
    if (value.trim() && !validateGoogleMapsLink(value)) {
      setGoogleMapsLinkError(
        "Google Maps link must begin with https://maps.app.goo.gl/"
      );
    } else {
      setGoogleMapsLinkError("");
    }
  };

  const handleFetchGoogleInfo = async () => {
    // Validate if link is provided
    if (googleMapsLink.trim() && !validateGoogleMapsLink(googleMapsLink)) {
      setGoogleMapsLinkError(
        "Google Maps link must begin with https://maps.app.goo.gl/"
      );
      return;
    }

    try {
      setIsFetchingGoogleMaps(true);
      setGoogleMapsLinkError("");

      const requestData: {
        profile_id: string;
        place_url?: string;
      } = {
        profile_id: String(profileId),
      };

      if (googleMapsLink.trim()) {
        requestData.place_url = googleMapsLink.trim();
      }

      const response = await fetchSitesGoogleMaps(requestData);

      if (response.status === "success") {
        // Extract data from nested structure: response.data.google_maps_data.data[0]
        const googleMapsData = response?.data?.google_maps_data;
        const data = Array.isArray(googleMapsData?.data)
          ? googleMapsData.data[0]
          : googleMapsData?.data || googleMapsData || response?.data || {};

        if (data && Object.keys(data).length > 0) {
          setGoogleMapsData(data);
          setIsGoogleMapsModalOpen(true);
          showSuccessToast("Google Maps data fetched successfully!");
        } else {
          showErrorToast("No data found in Google Maps response");
        }
      } else {
        showErrorToast(response.message || "Failed to fetch Google Maps data");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch Google Maps data");
    } finally {
      setIsFetchingGoogleMaps(false);
    }
  };

  const primaryContactsList = useMemo(
    () => normalizeContactInfo(siteDetails?.primary_contact_info as any),
    [siteDetails?.primary_contact_info]
  );

  const secondaryContactsList = useMemo(
    () => normalizeContactInfo(siteDetails?.secondary_contact_info as any),
    [siteDetails?.secondary_contact_info]
  );

  if (loading) {
    return (
      <div className="w-full animate-pulse space-y-6">
        {/* Header card skeleton */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-full sm:w-[45%] h-56 bg-muted rounded-lg" />
            <div className="w-full sm:w-[55%] space-y-3 pt-2">
              <div className="h-6 bg-muted rounded w-2/3" />
              <div className="h-4 bg-muted rounded w-1/2" />
              <div className="h-4 bg-muted rounded w-1/3" />
              <div className="h-4 bg-muted rounded w-2/5" />
              <div className="flex gap-2 mt-4">
                <div className="h-8 bg-muted rounded-full w-24" />
                <div className="h-8 bg-muted rounded-full w-24" />
              </div>
            </div>
          </div>
        </div>
        {/* Google Maps skeleton */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex gap-4">
            <div className="flex-1 h-10 bg-muted rounded-lg" />
            <div className="h-10 w-36 bg-muted rounded-full" />
          </div>
        </div>
        {/* Tab bar skeleton */}
        <div className="flex gap-2 bg-card border border-border rounded-xl p-1">
          <div className="h-9 w-28 bg-muted rounded-lg" />
          <div className="h-9 w-20 bg-muted rounded-lg" />
          <div className="h-9 w-20 bg-muted rounded-lg" />
        </div>
        {/* Content skeleton */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-6">
              <div className="h-5 bg-muted rounded w-40 mb-4" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-5/6" />
                <div className="h-4 bg-muted rounded w-4/6" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!siteDetails) {
    return null;
  }

  // Get primary photo or use initials
  const siteName = siteDetails?.locations?.[0]?.name || "Site";
  const isVerified = siteDetails?.is_verified;

  const getGroupTitle = (groupName: string) => {
    const titleMap: Record<string, string> = {
      site_info: "Site Info",
      basic_information: "Site Info",
      site_overview: "Site Info",
      site_information: "Site Info",
      team_expertise: "Team & Expertise",
      capabilities_experience: "Capabilities & Experience",
      infrastructure: "Infrastructure",
      about: "About",
    };
    return titleMap[groupName] || groupName;
  };

  const processGroups = (groups: any[]) => {
    const capabilityGroups = [
      "phase_capabilities",
      "additional_capabilities",
      "essential_capabilities",
    ];
    const infrastructureGroups = [
      "infra_statistics",
      "imaging_equipment",
      "laboratory_capabilities",
    ];
    const aboutGroups = ["amenities", "accessibility"];
    const siteInfoGroups = [
      "site_info",
      "site_overview",
      "site_information",
      "basic_information",
    ];
    const excludedGroups = [
      ...capabilityGroups,
      ...infrastructureGroups,
      ...aboutGroups,
      ...siteInfoGroups,
      "social_profiles",
    ];
    const otherGroups = groups.filter(
      (group) => !excludedGroups.includes(group.group_name)
    );

    const phaseGroup = groups.find(
      (g) => g.group_name === "phase_capabilities"
    );
    const additionalGroup = groups.find(
      (g) => g.group_name === "additional_capabilities"
    );
    const essentialGroup = groups.find(
      (g) => g.group_name === "essential_capabilities"
    );

    const combinedCapabilityGroup = {
      group_name: "capabilities_experience",
      group_label: "Capabilities & Experience",
      questions: [
        ...(phaseGroup?.questions || []),
        ...(additionalGroup?.questions || []),
        ...(essentialGroup?.questions || []),
      ],
    };

    const infraStatsGroup = groups.find(
      (g) => g.group_name === "infra_statistics"
    );
    const imagingGroup = groups.find(
      (g) => g.group_name === "imaging_equipment"
    );
    const labGroup = groups.find(
      (g) => g.group_name === "laboratory_capabilities"
    );

    const combinedInfrastructureGroup = {
      group_name: "infrastructure",
      group_label: "Infrastructure",
      questions: [
        ...(infraStatsGroup?.questions || []),
        ...(imagingGroup?.questions || []),
        ...(labGroup?.questions || []),
      ],
    };

    const amenitiesGroup = groups.find((g) => g.group_name === "amenities");
    const accessibilityGroup = groups.find(
      (g) => g.group_name === "accessibility"
    );

    const combinedAboutGroup = {
      group_name: "about",
      group_label: "About",
      questions: [
        ...(amenitiesGroup?.questions || []),
        ...(accessibilityGroup?.questions || []),
      ],
    };

    // Find and combine site info groups
    const siteInfoGroup = groups.find((g) => g.group_name === "site_info");
    const siteOverviewGroup = groups.find(
      (g) => g.group_name === "site_overview"
    );
    const siteInformationGroup = groups.find(
      (g) => g.group_name === "site_information"
    );
    const basicInformationGroup = groups.find(
      (g) => g.group_name === "basic_information"
    );

    // Combine all site info related groups into one
    const allSiteInfoQuestions = [
      ...(siteInfoGroup?.questions || []),
      ...(siteOverviewGroup?.questions || []),
      ...(siteInformationGroup?.questions || []),
      ...(basicInformationGroup?.questions || []),
    ];

    // Only create combined group if there are questions
    const combinedSiteInfoGroup =
      allSiteInfoQuestions.length > 0
        ? {
          group_name: "site_info",
          group_label: "Site Info",
          questions: allSiteInfoQuestions,
        }
        : null;

    return [
      ...otherGroups,
      ...(combinedSiteInfoGroup ? [combinedSiteInfoGroup] : []),
      combinedCapabilityGroup,
      combinedInfrastructureGroup,
      combinedAboutGroup,
    ];
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={[{ title: "Manage Sites", to: "/manage-sites" }, { title: siteName }]} />
      <PageHeader label="Site Management" title={siteName} />
      <div className="w-full">
      {/* <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 mb-4 transition-colors hover:opacity-80"
      >
        <ArrowLeftOutlined style={{ fontSize: "12px", color: "#4A5565" }} />
        <span className="text-sm text-muted-foreground hover:underline hover:text-muted-foreground">
          Back
        </span>
      </button> */}
      {/* Profile Header Card */}
      <MainCard
        className="p-6 pr-4 mb-6 bg-white"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Left: Photos/Map */}
          <div className="w-full sm:w-[45%]">
            <Photos
              photos={orgPhotos}
              latitude={addressDetails.latitude}
              longitude={addressDetails.longitude}
              siteName={siteName}
              onEdit={() => setIsEditPhotosModalOpen(true)}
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
              socialProfiles={formData}
              isManagePage={true}
              isVerified={isVerified}
              onViewProfile={() => {
                window.open(`/s/${profileId}`);
              }}
              onEdit={() => setIsProfileInfoModalOpen(true)}
              onEditProfileId={() => setIsProfileIdModalOpen(true)}
              qrCodeUrl={siteDetails?.qr_code_url}
              kitsaId={siteDetails?.kitsa_id}
            />
          </div>
        </div>
      </MainCard>

      {/* Google Maps Fetch Section */}
      <MainCard
        className="mb-6 overflow-hidden bg-white"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
        <div className="px-6 pt-4 pb-3 flex items-center gap-2 border-b border-border">
          <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
            <Icon icon="tabler:map-pin" className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-foreground">Google Maps</h2>
            <p className="text-xs text-muted-foreground">Fetch and sync site info from Google Maps</p>
          </div>
        </div>
        <div className="p-6">
          <div className="flex flex-row justify-start gap-4 w-full items-center">
            <div className="flex-1">
              <TextField
                label=""
                id="google_maps_link"
                placeholder="Paste a Google Maps link — https://maps.app.goo.gl/..."
                value={googleMapsLink}
                onChange={handleGoogleMapsLinkChange}
                error={!!googleMapsLinkError}
                helperText={googleMapsLinkError}
              />
            </div>
            <Button
              title={"Fetch Info"}
              variant="secondary"
              type="button"
              size="small"
              onClick={handleFetchGoogleInfo}
              disabled={isFetchingGoogleMaps}
              endIcon={
                isFetchingGoogleMaps ? (
                  <Spin size="small" color="white" />
                ) : undefined
              }
            />
          </div>
        </div>
      </MainCard>

      {/* Tabs */}
      <div className="inline-flex items-center text-muted-foreground bg-card border border-border rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
        <button
          onClick={() => setActiveTab("site-details")}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "site-details"
            ? "text-primary bg-primary/5 shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-background"
            }`}
        >
          <Icon icon="tabler:building-hospital" className="w-4 h-4" />
          Site Details
        </button>
        <button
          onClick={() => setActiveTab("trials")}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "trials"
            ? "text-primary bg-primary/5 shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-background"
            }`}
        >
          <Icon icon="tabler:clipboard-list" className="w-4 h-4" />
          Trials
        </button>
        <button
          onClick={() => setActiveTab("private")}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === "private"
            ? "text-primary bg-primary/5 shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-background"
            }`}
        >
          <Icon icon="tabler:lock" className="w-4 h-4" />
          Private
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "site-details" && (
        <div className="space-y-6">
          {/* Overview Section */}
          <OverviewCard
            title="Site Overview"
            qaData={qaData}
            onEdit={() => setIsQAModalOpen(true)}
            affiliatedGroups={siteDetails?.affiliated_groups || []}
            associatedOrganizations={siteDetails?.associated_organizations || []}
          />

          {/* Primary Contact Section */}
          <MainCard
            className="overflow-hidden bg-white"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
                  <Icon icon="tabler:users" className="w-4 h-4" />
                </div>
                <h2 className="text-[14px] font-semibold text-foreground">Key Contacts</h2>
              </div>
              <button
                onClick={() => setIsPrimaryContactModalOpen(true)}
                className="p-1.5 text-muted-foreground hover:text-muted-foreground hover:bg-muted rounded-lg transition-colors"
                title="Edit key contacts"
              >
                <EditOutlined style={{ fontSize: "14px" }} />
              </button>
            </div>

            <div className="p-6">
              {(() => {
                const allContacts = [
                  ...primaryContactsList
                    .filter((c) => c.name || c.role || c.email || c.phone)
                    .map((c) => ({ ...c, type: "Primary" as const })),
                  ...secondaryContactsList
                    .filter((c) => c.name || c.role || c.email || c.phone)
                    .map((c) => ({ ...c, type: "Secondary" as const })),
                ];
                if (allContacts.length === 0) {
                  return (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
                        <Icon icon="tabler:users" className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">No contacts added yet</p>
                      <p className="text-xs text-muted-foreground mt-1">Add primary and secondary contacts for this site</p>
                      <button
                        onClick={() => setIsPrimaryContactModalOpen(true)}
                        className="mt-3 text-xs text-primary hover:text-primary font-medium transition-colors"
                      >
                        + Add contact
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="space-y-3">
                    {allContacts.map((contact, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 bg-card border border-border shadow-sm rounded-xl"
                      >
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold bg-indigo-500 flex-shrink-0 text-xs">
                          {getInitials(contact.name || "?")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground truncate">
                              {contact.name || "—"}
                            </span>
                            <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full flex-shrink-0 ${contact.type === "Primary"
                              ? "bg-primary/5 text-primary"
                              : "bg-muted text-muted-foreground"
                              }`}>
                              {contact.type}
                            </span>
                          </div>
                          {contact.role && (
                            <p className="text-xs text-muted-foreground truncate mt-0.5">{contact.role}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </MainCard>

          {/* Team & Expertise */}
          <TeamCard
            title="Team & Expertise"
            className="mt-4"
            icon={<Icon icon="tabler:users-group" className="w-4 h-4" />}
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsTeamExpertiseModalOpen(true)}
          />

          {/* Capabilities & Experience */}
          <CapabilitiesCard
            title="Capabilities & Experience"
            className="mt-4"
            icon={<Icon icon="tabler:bolt" className="w-4 h-4" />}
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsCapabilitiesModalOpen(true)}
          />

          {/* Infrastructure */}
          <InfrastructureCard
            title="Infrastructure"
            className="mt-4"
            icon={<Icon icon="tabler:building-factory-2" className="w-4 h-4" />}
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsInfrastructureModalOpen(true)}
          />

          {/* About */}
          <AboutCard
            title="About"
            className="mt-4"
            icon={<Icon icon="tabler:info-circle" className="w-4 h-4" />}
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsAboutModalOpen(true)}
          />
        </div>
      )}

      {activeTab === "trials" && (
        <TrialsList
          trials={siteTrials}
          isLoading={isLoadingTrials}
          profileId={profileId}
          linkTarget="_blank"
          linkRel="noopener noreferrer"
          onAddTrial={handleAddTrial}
          onToggleVisibility={handleToggleTrialVisibility}
          onUpdateRecruitmentStatus={handleUpdateTrialRecruitmentStatus}
          updatingTrialStatus={updatingTrialStatus}
          togglingVisibilityNctId={togglingVisibilityNctId}
        />
      )}

      {activeTab === "private" && (
        <div className="space-y-4">
          <MainCard
            className="overflow-hidden bg-white"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <Icon icon="tabler:lock" className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-[14px] font-semibold text-foreground">Private Team Members</h2>
                  <p className="text-xs text-muted-foreground">Only visible to your organization</p>
                </div>
              </div>
              <Button
                title="Add Member"
                variant="secondary"
                type="button"
                onClick={() => {
                  setEditingMember(null);
                  setIsPrivateMemberModalOpen(true);
                }}
                startIcon={<PlusOutlined />}
                className="inline-flex items-center gap-1 h-7 px-3.5 rounded-full bg-primary/5 border-0 shadow-none text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
              />
            </div>
            <div className="p-6">

              <Table
                id="private-team-members-table"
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
                  {
                    label: "Actions",
                    accessor: "actions",
                    sortable: false,
                    renderCell: (row: PrivateContact) => (
                      <ActionCell
                        buttons={[
                          {
                            icon: <EditOutlined className="text-[#1890ff]" />,
                            onClick: () => handleEditMember(row),
                            ariaLabel: "edit-member",
                          },
                          {
                            icon:
                              isDeletingMember === row.id ? (
                                <LoadingOutlined className="text-red-400" />
                              ) : (
                                <DeleteOutlined className="text-red-400" />
                              ),
                            onClick: () => handleDeleteMember(row),
                            ariaLabel: "delete-member",
                          },
                        ]}
                      />
                    ),
                  },
                ]}
                data={privateContacts}
                loading={isLoadingPrivateContacts}
                searchPlaceholder="Search team members..."
                filters={[]}
                onFilterChange={() => { }}
                onApplyFilters={() => { }}
                onRemoveFilter={() => { }}
                onResetFilters={() => { }}
              />
            </div>
          </MainCard>
        </div>
      )}

      {/* ProfileIdModal - Modal for editing profile ID */}
      <ProfileIdModal
        isOpen={isProfileIdModalOpen}
        onClose={() => setIsProfileIdModalOpen(false)}
        onConfirm={handleUpdateProfileId}
        currentProfileId={String(profileId)}
        loading={modalLoading}
      />

      {/* ProfileInfoModal - Combined modal for name, address, contact, and social profiles */}
      {siteDetails && (
        <ProfileInfoModal
          isOpen={isProfileInfoModalOpen}
          onClose={() => setIsProfileInfoModalOpen(false)}
          onConfirm={handleUpdateProfileInfo}
          currentData={{
            name: siteDetails?.locations?.[0]?.name || "",
            address: {
              address: addressDetails.address || "",
              address2: addressDetails.address2 || "",
              city: addressDetails.city || "",
              state: addressDetails.state || "",
              zip: addressDetails.zip || "",
              country: addressDetails.country || "",
              latitude: addressDetails.latitude,
              longitude: addressDetails.longitude,
            },
            contact: {
              website_url: siteDetails?.website_url || "",
              phone: siteDetails?.phone || "",
              email: siteDetails?.email || "",
            },
            socialProfiles: {
              facebook_page_url:
                parseSocialProfileValue(formData.facebook_page_url) || "",
              instagram_profile_url:
                parseSocialProfileValue(formData.instagram_profile_url) || "",
              yelp_business_page_url:
                parseSocialProfileValue(formData.yelp_business_page_url) || "",
              twitter_profile_url:
                parseSocialProfileValue(formData.twitter_profile_url) || "",
              linkedIn_page_url:
                parseSocialProfileValue(formData.linkedIn_page_url) || "",
              youtube_channel_url:
                parseSocialProfileValue(formData.youtube_channel_url) || "",
            },
          }}
          loading={modalLoading}
          siteName={siteName}
        />
      )}

      {/* PrimaryContactModal - Key Contacts (up to 5 primary + 5 secondary) */}
      {siteDetails && (
        <PrimaryContactModal
          isOpen={isPrimaryContactModalOpen}
          onClose={() => setIsPrimaryContactModalOpen(false)}
          onConfirm={handleUpdateKeyContacts}
          currentData={{
            primary_contact_info: siteDetails?.primary_contact_info ?? null,
            secondary_contact_info: siteDetails?.secondary_contact_info ?? null,
          }}
          loading={modalLoading}
        />
      )}

      <ConfirmModal
        isOpen={isDeleteAllPhotosModalOpen}
        onClose={() => setIsDeleteAllPhotosModalOpen(false)}
        onConfirm={handleConfirmDeleteAllPhotos}
        title="Delete All Photos"
        description="Are you sure you want to delete all site photos? This action cannot be undone."
        confirmText="Delete All"
        loading={isAllPhotosDeleting}
        confirmLoadingEndIcon={<LoadingOutlined />}
      />

      {/* QA Section Modals */}
      {(() => {
        const processedGroups = processGroups(qaDefinitions);

        const siteInfoGroup = processedGroups.find(
          (g) =>
            g.group_name === "site_info" ||
            g.group_name === "site_overview" ||
            g.group_name === "site_information" ||
            g.group_name === "basic_information" ||
            (g.group_label && g.group_label.toLowerCase().includes("site info"))
        );

        const teamExpertiseGroup = processedGroups.find(
          (g) => g.group_name === "team_expertise"
        );
        const capabilitiesGroup = processedGroups.find(
          (g) => g.group_name === "capabilities_experience"
        );
        const infrastructureGroup = processedGroups.find(
          (g) => g.group_name === "infrastructure"
        );
        const aboutGroup = processedGroups.find(
          (g) => g.group_name === "about"
        );

        return (
          <>
            {siteInfoGroup && (
              <OverviewEditModal
                isOpen={isQAModalOpen}
                onClose={() => setIsQAModalOpen(false)}
                onConfirm={(data) =>
                  handleUpdateQA(siteInfoGroup.group_name, data)
                }
                title="Site Overview"
                questions={siteInfoGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
                affiliatedGroups={siteDetails?.affiliated_groups || []}
                availableAffiliatedGroups={availableAffiliatedGroups}
                onSaveAffiliatedGroups={handleSaveAffiliatedGroups}
                associatedOrganizations={siteDetails?.associated_organizations || []}
                onUpdateOrgVisibility={handleUpdateOrgVisibility}
              />
            )}
            {teamExpertiseGroup && (
              <QASectionModal
                isOpen={isTeamExpertiseModalOpen}
                onClose={() => setIsTeamExpertiseModalOpen(false)}
                onConfirm={(data) => handleUpdateQA("team_expertise", data)}
                title="Team & Expertise"
                subtitle="Update your site's team qualifications and area of expertise."
                headerIcon={<Icon icon="tabler:users-group" className="h-5 w-5" />}
                questions={teamExpertiseGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
            {capabilitiesGroup && (
              <QASectionModal
                isOpen={isCapabilitiesModalOpen}
                onClose={() => setIsCapabilitiesModalOpen(false)}
                onConfirm={(data) =>
                  handleUpdateQA("capabilities_experience", data)
                }
                title="Capabilities & Experience"
                subtitle="Update your site's phase capabilities, therapy areas, and experience."
                headerIcon={<Icon icon="tabler:bolt" className="h-5 w-5" />}
                questions={capabilitiesGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
            {infrastructureGroup && (
              <QASectionModal
                isOpen={isInfrastructureModalOpen}
                onClose={() => setIsInfrastructureModalOpen(false)}
                onConfirm={(data) => handleUpdateQA("infrastructure", data)}
                title="Infrastructure"
                subtitle="Update your site's facilities, equipment, and laboratory capabilities."
                headerIcon={<Icon icon="tabler:building-factory-2" className="h-5 w-5" />}
                questions={infrastructureGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
            {aboutGroup && (
              <QASectionModal
                isOpen={isAboutModalOpen}
                onClose={() => setIsAboutModalOpen(false)}
                onConfirm={(data) => handleUpdateQA("about", data)}
                title="About"
                subtitle="Update your site's accessibility and amenities information."
                headerIcon={<Icon icon="tabler:info-circle" className="h-5 w-5" />}
                questions={aboutGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
          </>
        );
      })()}

      <GoogleMapsDataModal
        isOpen={isGoogleMapsModalOpen}
        onClose={() => setIsGoogleMapsModalOpen(false)}
        data={googleMapsData}
        profileId={String(profileId)}
        existingPhotos={orgPhotos}
        maxPhotos={10}
        onSyncComplete={async () => {
          await Promise.all([fetchSiteDetails(), fetchSitePhotos()]);
        }}
      />

      {/* Edit Photos Modal */}
      <EditPhotosModal
        isOpen={isEditPhotosModalOpen}
        onClose={() => setIsEditPhotosModalOpen(false)}
        photos={orgPhotos}
        maxPhotos={10}
        onUploadPhotos={async (files: File[]) => {
          if (!profileId) {
            showErrorToast("Profile ID is missing. Please refresh the page.");
            return;
          }

          try {
            setIsUploadingPhotos(true);

            const existingPhotoIds = new Set(
              orgPhotos
                .map((photo: any) => Number(photo.photo_id))
                .filter((value) => Number.isFinite(value))
            );
            const availableIds: number[] = [];
            for (let i = 1; i <= 10; i++) {
              if (!existingPhotoIds.has(i)) {
                availableIds.push(i);
              }
            }

            if (availableIds.length < files.length) {
              showErrorToast(
                `Not enough available photo slots. You can only upload ${availableIds.length} more photos.`
              );
              return;
            }

            const formDataObj = new FormData();
            formDataObj.append("profile_id", String(profileId));

            files.forEach((file, index) => {
              const photoId = availableIds[index];
              formDataObj.append(`photos[${photoId}][file]`, file);
              formDataObj.append(
                `photos[${photoId}][title]`,
                `Site photo ${photoId}`
              );
              formDataObj.append(
                `photos[${photoId}][description]`,
                `Uploaded site photo ${photoId}`
              );
              formDataObj.append(
                `photos[${photoId}][is_primary]`,
                orgPhotos.length === 0 && index === 0 ? "true" : "false"
              );
            });

            const response = await uploadSitePhotos({
              profile_id: String(profileId),
              photos: formDataObj,
            });

            if (response?.status === "success") {
              showSuccessToast(
                response?.message || "Photos uploaded successfully!"
              );
            } else {
              showSuccessToast("Photos uploaded successfully!");
            }

            await fetchSitePhotos();
          } catch (error: any) {
            showErrorToast(error?.message || "Failed to upload site photos.");
          } finally {
            setIsUploadingPhotos(false);
          }
        }}
        onDeletePhoto={handleDeletePhoto}
        onSetPrimaryPhoto={handleSetPrimaryPhoto}
        onReorderPhotos={handleReorderPhotos}
        onDeleteAllPhotos={async () => {
          if (!profileId) {
            showErrorToast("Profile ID is missing. Please refresh the page.");
            return;
          }
          try {
            setIsAllPhotosDeleting(true);
            await deleteAllSitePhotos({
              profile_id: String(profileId),
            });
            showSuccessToast("All site photos deleted successfully!");
            await fetchSitePhotos();
          } catch (error: any) {
            showErrorToast(error?.message || "Failed to delete site photos.");
          } finally {
            setIsAllPhotosDeleting(false);
          }
        }}
        isUploadingPhotos={isUploadingPhotos}
        isDeletingPhotos={isAllPhotosDeleting}
        isSettingPrimary={isSettingPrimary}
      />

      {/* Confirm Delete Member Modal */}
      <ConfirmModal
        isOpen={isConfirmDeleteMemberOpen}
        onClose={() => {
          setIsConfirmDeleteMemberOpen(false);
          setMemberToDelete(null);
        }}
        onConfirm={handleConfirmDeleteMember}
        title="Remove Team Member"
        description={`Are you sure you want to remove "${memberToDelete?.full_name || "this member"
          }"? This action cannot be undone.`}
        confirmText="Remove"
        loading={!!isDeletingMember}
        confirmLoadingEndIcon={<LoadingOutlined />}
      />

      {/* Private Member Add/Edit Modal */}
      <PrivateMemberModal
        isOpen={isPrivateMemberModalOpen}
        onClose={() => {
          setIsPrivateMemberModalOpen(false);
          setEditingMember(null);
        }}
        onConfirm={handleAddOrUpdateMember}
        currentData={editingMember}
        loading={modalLoading}
      />
      </div>
    </div>
  );
}
