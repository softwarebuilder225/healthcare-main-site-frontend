"use client";
import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  CameraOutlined,
  DeleteOutlined,
  UploadOutlined,
  PlusOutlined,
  LoadingOutlined,
  EnvironmentOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChipItems from "@/components/ui/ChipItems";
import ProfileInfoModal from "@/components/ui/manage/site/ProfileInfoModal";
import PrimaryContactModal from "@/components/ui/manage/site/PrimaryContactModal";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
import ContactInfo from "@/components/ui/ContactInfo";
import QASectionModal from "@/components/ui/manage/site/QASectionModal";
import Trials from "@/components/ui/manage/site/Trials";
import TeamCard from "@/components/ui/site-finder/TeamCard";
import CapabilitiesCard from "@/components/ui/site-finder/CapabilitiesCard";
import InfrastructureCard from "@/components/ui/site-finder/InfrastructureCard";
import AboutCard from "@/components/ui/site-finder/AboutCard";

import {
  getSiteDetailInfo,
  getSiteDetailQA,
  listSitePhotos,
  uploadSitePhotos,
  deleteSitePhoto,
  deleteAllSitePhotos,
} from "@/app/api/site/detail";
import {
  getQADefinitions,
  updateSiteQA,
  updateSiteContact,
} from "@/app/api/manage-sites";
import {
  renameSitesImmediate,
  updateSiteLocationsImmediate,
} from "@/app/api/kitsa-admin/site-curation/index";
import {
  getInitials,
  parseSocialProfileValue,
  formatSocialProfileValue,
} from "@/utils/index";

export default function SiteManagePage() {
  const { profileId } = useParams();
  const router = useRouter();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [isProfileInfoModalOpen, setIsProfileInfoModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isQAModalOpen, setIsQAModalOpen] = useState(false);
  const [isTeamExpertiseModalOpen, setIsTeamExpertiseModalOpen] =
    useState(false);
  const [isCapabilitiesModalOpen, setIsCapabilitiesModalOpen] = useState(false);
  const [isInfrastructureModalOpen, setIsInfrastructureModalOpen] =
    useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [isDeleteAllPhotosModalOpen, setIsDeleteAllPhotosModalOpen] =
    useState(false);
  const [isAllPhotosDeleting, setIsAllPhotosDeleting] = useState(false);

  // QA form state
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [qaData, setQAData] = useState<any>({});

  useEffect(() => {
    if (!profileId) return;
    const initialize = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchSiteDetails(),
          fetchSitePhotos(),
          fetchQADefinitions(),
        ]);
        await fetchSiteQA();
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
      const responseData: any = await getQADefinitions(String(profileId), {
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
      const responseData = await listSitePhotos({
        profile_id: String(profileId),
      });
      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch site photos.");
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
          email: updates.contact.email,
          primary_contact_info: siteDetails.primary_contact_info || {},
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

      showSuccessToast("Profile information updated!");
      setIsProfileInfoModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile information");
    } finally {
      setModalLoading(false);
    }
  };

  // Handler for PrimaryContactModal
  const handleUpdatePrimaryContact = async (data: any) => {
    if (!siteDetails?.site_id) {
      showErrorToast("Site ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      const updateData = {
        website_url: siteDetails.website_url || undefined,
        phone: siteDetails.phone || undefined,
        email: siteDetails.email || undefined,
        primary_contact_info: {
          name: data.primary_contact_name?.trim() || undefined,
          role: data.primary_contact_role?.trim() || undefined,
          email: data.primary_contact_email?.trim() || undefined,
          phone: data.primary_contact_phone?.trim() || undefined,
        },
      };
      const response = await updateSiteContact(String(profileId), updateData);
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Primary contact updated successfully!"
        );
        setSiteDetails({
          ...siteDetails,
          primary_contact_info: response?.data?.contact?.primary_contact_info,
        });
        setIsPrimaryContactModalOpen(false);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update primary contact.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const totalPhotos = orgPhotos.length + files.length;
    if (totalPhotos > 10) {
      showErrorToast(
        `You can upload a maximum of 10 photos. You currently have ${orgPhotos.length}.`
      );
      return;
    }

    setSelectedFiles(files);
    setShowPhotoUpload(true);
  };

  const handleUploadPhotos = async () => {
    if (!selectedFiles.length) return;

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

      if (availableIds.length < selectedFiles.length) {
        showErrorToast(
          `Not enough available photo slots. You can only upload ${availableIds.length} more photos.`
        );
        return;
      }

      const formData = new FormData();
      formData.append("profile_id", String(profileId));

      selectedFiles.forEach((file, index) => {
        const photoId = availableIds[index];
        formData.append(`photos[${photoId}][file]`, file);
        formData.append(`photos[${photoId}][title]`, `Site photo ${photoId}`);
        formData.append(
          `photos[${photoId}][description]`,
          `Uploaded site photo ${photoId}`
        );
        formData.append(
          `photos[${photoId}][is_primary]`,
          orgPhotos.length === 0 && index === 0 ? "true" : "false"
        );
      });

      const response = await uploadSitePhotos({
        profile_id: String(profileId),
        photos: formData,
      });

      if (response?.status === "success") {
        showSuccessToast(response?.message || "Photos uploaded successfully!");
      } else {
        showSuccessToast("Photos uploaded successfully!");
      }

      setSelectedFiles([]);
      setShowPhotoUpload(false);
      await fetchSitePhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to upload site photos.");
    } finally {
      setIsUploadingPhotos(false);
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

  const primaryContact = useMemo(
    () => siteDetails?.primary_contact_info || {},
    [
      siteDetails?.primary_contact_info?.name,
      siteDetails?.primary_contact_info?.role,
      siteDetails?.primary_contact_info?.email,
      siteDetails?.primary_contact_info?.phone,
    ]
  );

  const [activeTab, setActiveTab] = useState<"site-details" | "trials">(
    "site-details"
  );

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  if (!siteDetails) {
    return null;
  }

  // Get primary photo or use initials
  const primaryPhoto = orgPhotos.find((photo: any) => photo.is_primary);
  const siteName = siteDetails?.locations?.[0]?.name || "Site";
  const siteInitials = getInitials(siteName);

  // Read-only field renderer for display
  const renderReadOnlyField = (question: any) => {
    const { question_id, label, form_field_type, allowed_values } = question;
    const value = formData[question_id];

    switch (form_field_type) {
      case "number":
        return (
          <div
            key={question_id}
            className="mb-4 w-full md:w-full lg:w-1/3 pr-2"
          >
            <div className="flex flex-col">
              <span className="text-sm text-[#3E3E3E] mb-1">{label}</span>
              <span className="text-sm text-[#101828]">
                {value !== null && value !== undefined ? value : "N/A"}
              </span>
            </div>
          </div>
        );

      case "textarea":
        return (
          <div key={question_id} className="mb-4 w-full">
            <div className="flex flex-col">
              <span className="text-sm text-[#3E3E3E] mb-1">{label}</span>
              <span className="text-sm text-[#101828] whitespace-pre-wrap">
                {value || "N/A"}
              </span>
            </div>
          </div>
        );

      case "boolean":
        return (
          <div key={question_id} className="mb-4 w-full">
            <span className="text-sm text-[#101828]">
              {label}: {value ? "Yes" : "No"}
            </span>
          </div>
        );

      case "multiselect":
        const multiselectOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        const multiselectLabels: string[] = [];
        if (Array.isArray(value) && value.length > 0) {
          value.forEach((v: string) => {
            const labelOption = multiselectOptions.find(
              (opt: any) => opt.label === v
            );
            if (labelOption) {
              multiselectLabels.push(v);
            } else {
              const valueOption = multiselectOptions.find(
                (opt: any) => opt.value === v
              );
              multiselectLabels.push(valueOption?.label || v);
            }
          });
        }

        return (
          <div key={question_id} className="mb-4 w-full">
            <div className="flex flex-col">
              <span className="text-sm text-[#3E3E3E] mb-1">{label}</span>
              {multiselectLabels.length > 0 ? (
                <ChipItems items={multiselectLabels} size="medium" />
              ) : (
                <span className="text-sm text-gray-500">No items selected</span>
              )}
            </div>
          </div>
        );

      case "multiselect_with_other":
        const standardOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        const displayItems: string[] = [];
        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          (value.standard || []).forEach((v: string) => {
            const labelOption = standardOptions.find(
              (opt: any) => opt.label === v
            );
            if (labelOption) {
              displayItems.push(v);
            } else {
              const valueOption = standardOptions.find(
                (opt: any) => opt.value === v
              );
              displayItems.push(valueOption?.label || v);
            }
          });
          if (value.custom && Array.isArray(value.custom)) {
            displayItems.push(...value.custom);
          }
        } else if (Array.isArray(value)) {
          const standardSet = new Set(
            standardOptions.map((opt: any) => opt.value)
          );
          const standardLabelSet = new Set(
            standardOptions.map((opt: any) => opt.label)
          );
          value.forEach((v: string) => {
            if (standardSet.has(v)) {
              const option = standardOptions.find(
                (opt: any) => opt.value === v
              );
              displayItems.push(option?.label || v);
            } else if (standardLabelSet.has(v)) {
              displayItems.push(v);
            } else {
              displayItems.push(v);
            }
          });
        }

        return (
          <div key={question_id} className="mb-4 w-full">
            <div className="flex flex-col">
              <span className="text-sm text-[#3E3E3E] mb-1">{label}</span>
              {displayItems.length > 0 ? (
                <ChipItems items={displayItems} size="medium" />
              ) : (
                <span className="text-sm text-gray-500">No items selected</span>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div key={question_id} className="mb-4 w-full">
            <div className="flex flex-col">
              <span className="text-sm text-[#3E3E3E] mb-1">{label}</span>
              <span className="text-sm text-[#101828]">{value || "N/A"}</span>
            </div>
          </div>
        );
    }
  };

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

  const handleEditClick = (groupName: string) => {
    if (
      groupName === "site_info" ||
      groupName === "site_overview" ||
      groupName === "site_information" ||
      groupName === "basic_information"
    ) {
      setIsQAModalOpen(true);
    } else if (
      groupName === "team_expertise" ||
      groupName === "team_and_expertise"
    ) {
      setIsTeamExpertiseModalOpen(true);
    } else if (groupName === "capabilities_experience") {
      setIsCapabilitiesModalOpen(true);
    } else if (groupName === "infrastructure") {
      setIsInfrastructureModalOpen(true);
    } else if (groupName === "about") {
      setIsAboutModalOpen(true);
    }
  };

  const renderGroup = (group: any) => {
    const { group_name, questions, group_label } = group;
    if (group_name === "therapeautic_experience") return null;

    const groupTitle = group_label || getGroupTitle(group_name);

    // For "About" group, display all questions together without category grouping
    if (group_name === "about") {
      return (
        <div
          key={group_name}
          className="rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]"
        >
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {groupTitle}
            </h3>
            <button
              onClick={() => handleEditClick(group_name)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title={`Edit ${groupTitle}`}
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          </div>
          <div className="lg:flex lg:flex-wrap">
            {questions.map((question: any) => renderReadOnlyField(question))}
          </div>
        </div>
      );
    }

    // For other groups, group by category
    const groupedQuestions = questions.reduce((acc: any, question: any) => {
      const cat = question.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(question);
      return acc;
    }, {});

    const categoryEntries = Object.entries(groupedQuestions);
    const hasMultipleCategories = categoryEntries.length > 1;

    // If multiple categories, show group title with Edit icon at the top
    if (hasMultipleCategories) {
      return (
        <div
          key={group_name}
          className="rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]"
        >
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {groupTitle}
            </h3>
            <button
              onClick={() => handleEditClick(group_name)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title={`Edit ${groupTitle}`}
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          </div>
          {categoryEntries.map(
            ([categoryName, categoryQuestions]: [string, any]) => (
              <div
                key={`${group_name}-${categoryName}`}
                className="mb-4 last:mb-0"
              >
                <h4 className="text-base font-medium text-gray-700 mb-2">
                  {categoryName}
                </h4>
                <div className="lg:flex lg:flex-wrap">
                  {categoryQuestions.map((question: any) =>
                    renderReadOnlyField(question)
                  )}
                </div>
              </div>
            )
          )}
        </div>
      );
    }

    // Single category - show category name with Edit icon
    return categoryEntries.map(
      ([categoryName, categoryQuestions]: [string, any]) => (
        <div
          key={`${group_name}-${categoryName}`}
          className="rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]"
        >
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {categoryName}
            </h3>
            <button
              onClick={() => handleEditClick(group_name)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title={`Edit ${groupTitle}`}
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          </div>
          <div className="lg:flex lg:flex-wrap">
            {categoryQuestions.map((question: any) =>
              renderReadOnlyField(question)
            )}
          </div>
        </div>
      )
    );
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
    <div className="w-full">
      {/* <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 mb-4 transition-colors hover:opacity-80"
      >
        <ArrowLeftOutlined style={{ fontSize: "12px", color: "#4A5565" }} />
        <span className="text-sm text-gray-600 hover:underline hover:text-gray-600">
          Back
        </span>
      </button> */}
      {/* Profile Header Card */}
      <MainCard
        className="p-6 mb-6"
        border={true}
        boxShadow={true}
        rounded="rounded-lg"
      >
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
                  className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center shadow-md`}
                >
                  <span className="text-2xl font-display font-bold text-[#1677FF]">
                    {siteInitials}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Site Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-semibold text-gray-800">
                    {siteName}
                  </h1>
                  <Button
                    variant="quaternary"
                    size="small"
                    title="View Profile"
                    onClick={() => {
                      window.open(`/s/${profileId}`, "_blank");
                    }}
                    className="whitespace-nowrap shadow-none"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  <EnvironmentOutlined className="text-gray-500 pr-2" />
                  {locationLine && `${locationLine}`}
                </p>
              </div>
              <button
                onClick={() => setIsProfileInfoModalOpen(true)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                title="Edit profile information"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
            </div>

            {/* Contact Information */}
            <div className="flex flex-wrap gap-4 mb-4 items-center">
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
                socialProfiles={formData}
                iconOnly={true}
                className=""
              />
            </div>
          </div>
        </div>
      </MainCard>

      {/* Tabs */}
      <div className="inline-flex items-center text-gray-500 bg-white border border-gray-200 rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6">
        <button
          onClick={() => setActiveTab("site-details")}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "site-details"
              ? "text-gray-900 bg-gray-100"
              : "text-gray-500"
          }`}
        >
          Site Details
        </button>
        <button
          onClick={() => setActiveTab("trials")}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "trials"
              ? "text-gray-900 bg-gray-100"
              : "text-gray-500"
          }`}
        >
          Trials
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "site-details" && (
        <div className="space-y-6">
          {/* Overview Section */}
          <MainCard
            className="p-4"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div
                  className="mr-2"
                  style={{
                    width: "14px",
                    height: "14px",
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src={"/images/Sites/overview.svg"}
                    width={14}
                    height={14}
                    alt="Overview"
                  />
                </div>
                <h2 className="text-base font-medium text-[#133882] hover:text-[#0056D2]">
                  Overview
                </h2>
              </div>
              <button
                onClick={() => setIsQAModalOpen(true)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Edit overview"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
            </div>

            {/* Basic Information */}
            {formData.site_overview && (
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
                    __html: formData.site_overview || "",
                  }}
                />
              </div>
            )}

            {/* Site Photos Gallery */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-gray-800">
                  Site Photos ({orgPhotos.length}/10)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="file"
                    id="site-photo-upload"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={orgPhotos.length >= 10}
                    className="hidden"
                  />
                  <label
                    htmlFor="site-photo-upload"
                    className={`flex items-center gap-2 px-4 py-2 text-white shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] rounded-[26px] text-sm ${
                      orgPhotos.length >= 10
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-[#007BFF] hover:bg-[#1677ff] cursor-pointer"
                    }`}
                  >
                    <PlusOutlined />
                    {orgPhotos.length >= 10
                      ? "Max Photos (10/10)"
                      : "Add Photos"}
                  </label>
                  {orgPhotos.length > 0 && (
                    <Button
                      title="Delete All"
                      variant="tertiary"
                      size="medium"
                      onClick={() => setIsDeleteAllPhotosModalOpen(true)}
                      startIcon={<DeleteOutlined />}
                      className="text-red-600 hover:text-red-700"
                    />
                  )}
                </div>
              </div>

              {orgPhotos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CameraOutlined className="text-4xl mb-2" />
                  <p>No photos uploaded yet</p>
                </div>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {orgPhotos.map((photo: any, index: number) => (
                    <div
                      key={photo.photo_id || index}
                      className="relative group flex-shrink-0 w-32 h-32 rounded-lg overflow-hidden"
                    >
                      <ProfileImage
                        src={photo.medium_url || photo.thumbnail_url || ""}
                        alt={photo.title || `Photo ${index + 1}`}
                        fallbackSrc="/images/site_placeholder.png"
                        className="w-full h-full object-cover"
                      />
                      {photo.is_primary && (
                        <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                          Primary
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Button
                          title="Delete"
                          variant="tertiary"
                          size="small"
                          onClick={() => handleDeletePhoto(photo.photo_id)}
                          startIcon={<DeleteOutlined />}
                          className="bg-red-600 text-white hover:bg-red-700"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </MainCard>

          {/* Primary Contact Section */}
          <MainCard
            className="p-4"
            border={true}
            boxShadow={true}
            rounded="rounded-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 hover:cursor-pointer">
                <Icon icon="tabler:users" className="w-4 h-4 text-[#133882]" />
                <h2 className="text-base font-medium text-[#133882]">
                  Primary Contact
                </h2>
              </div>
              <button
                onClick={() => setIsPrimaryContactModalOpen(true)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Edit primary contact"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
            </div>

            <div className="space-y-4">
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

              {!primaryContact?.name && (
                <p className="text-sm text-gray-500">
                  No contact added yet. Click "Edit" to add contact.
                </p>
              )}
            </div>
          </MainCard>

          {/* Team & Expertise */}
          <TeamCard
            title="Team & Expertise"
            className="mt-4"
            icon="/images/Sites/team.svg"
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsTeamExpertiseModalOpen(true)}
          />

          {/* Capabilities & Experience */}
          <CapabilitiesCard
            title="Capabilities & Experience"
            className="mt-4"
            icon="/images/Sites/capabilities.svg"
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsCapabilitiesModalOpen(true)}
          />

          {/* Infrastructure */}
          <InfrastructureCard
            title="Infrastructure"
            className="mt-4"
            icon="/images/Sites/infrastructure.svg"
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsInfrastructureModalOpen(true)}
          />

          {/* About */}
          <AboutCard
            title="About"
            className="mt-4"
            icon="/images/Sites/overview.svg"
            qaData={qaData}
            showWhenEmpty={true}
            showEditIcon={true}
            onEditClick={() => setIsAboutModalOpen(true)}
          />
        </div>
      )}

      {activeTab === "trials" && <Trials profileId={profileId} />}

      {/* Upload Modal */}
      {showPhotoUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Upload Photos</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Selected {selectedFiles.length} file(s)
              </p>
              <div className="space-y-1">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="text-sm text-gray-700">
                    {file.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                title="Cancel"
                variant="tertiary"
                onClick={() => {
                  setShowPhotoUpload(false);
                  setSelectedFiles([]);
                }}
                className="flex-1"
              />
              <Button
                title={isUploadingPhotos ? "Uploading..." : "Upload"}
                variant="secondary"
                onClick={handleUploadPhotos}
                disabled={isUploadingPhotos}
                endIcon={
                  isUploadingPhotos ? (
                    <Spin size="small" color="white" />
                  ) : (
                    <UploadOutlined />
                  )
                }
                className="flex-1"
              />
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Uploaded files will be saved to the site gallery.
            </p>
          </div>
        </div>
      )}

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

      {/* PrimaryContactModal */}
      {siteDetails && (
        <PrimaryContactModal
          isOpen={isPrimaryContactModalOpen}
          onClose={() => setIsPrimaryContactModalOpen(false)}
          onConfirm={handleUpdatePrimaryContact}
          currentData={{
            primary_contact_info: siteDetails?.primary_contact_info || {},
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

        console.log("processedGroups", processedGroups);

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
              <QASectionModal
                isOpen={isQAModalOpen}
                onClose={() => setIsQAModalOpen(false)}
                onConfirm={(data) =>
                  handleUpdateQA(siteInfoGroup.group_name, data)
                }
                title="Edit Overview"
                questions={siteInfoGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
            {teamExpertiseGroup && (
              <QASectionModal
                isOpen={isTeamExpertiseModalOpen}
                onClose={() => setIsTeamExpertiseModalOpen(false)}
                onConfirm={(data) => handleUpdateQA("team_expertise", data)}
                title="Edit Team & Expertise"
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
                title="Edit Capabilities & Experience"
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
                title="Edit Infrastructure"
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
                title="Edit About"
                questions={aboutGroup.questions || []}
                formData={formData}
                onInputChange={handleInputChange}
                loading={modalLoading}
              />
            )}
          </>
        );
      })()}
    </div>
  );
}
