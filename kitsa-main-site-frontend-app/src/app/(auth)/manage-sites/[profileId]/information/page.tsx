"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
  CameraOutlined,
  DeleteOutlined,
  UploadOutlined,
  PlusOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileImage from "@/components/ui/ProfileImage";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import ChipItems from "@/components/ui/ChipItems";

import { EditSiteNameModal } from "../EditSiteNameModal";
import { EditSiteLocationModal } from "../EditSiteLocationModal";
import { EditSiteCoordsModal } from "../EditSiteCoordsModal";
import SiteInformationModal from "../SiteInformationModal";
import PrimaryContactModal from "../PrimaryContactModal";
import SocialProfilesModal from "../SocialProfilesModal";
import GoogleMapsDataModal from "../GoogleMapsDataModal";
import QASectionModal from "../QASectionModal";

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
  getLocationDataGoogleMaps,
} from "@/app/api/manage-sites";
import {
  renameSitesImmediate,
  updateSiteLocationsImmediate,
  updateSiteCoordinatesImmediate,
} from "@/app/api/kitsa-admin/site-curation/index";
import { updateSiteContact } from "@/app/api/manage-sites/index";

import { SiteLocationMap, SiteImageSlider } from "./components";

export default function InformationPage() {
  const { profileId } = useParams();
  const { user } = useAuth();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCoordinatesModalOpen, setIsCoordinatesModalOpen] = useState(false);
  const [isSiteInfoModalOpen, setIsSiteInfoModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isSocialProfilesModalOpen, setIsSocialProfilesModalOpen] =
    useState(false);
  const [isSiteInfoQAModalOpen, setIsSiteInfoQAModalOpen] = useState(false);
  const [isTeamExpertiseModalOpen, setIsTeamExpertiseModalOpen] =
    useState(false);
  const [isCapabilitiesModalOpen, setIsCapabilitiesModalOpen] = useState(false);
  const [isInfrastructureModalOpen, setIsInfrastructureModalOpen] =
    useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<string | null>(null);

  // QA form state
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Photo management state
  const [sitePhotos, setSitePhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [isDeleteAllPhotosModalOpen, setIsDeleteAllPhotosModalOpen] =
    useState(false);
  const [isAllPhotosDeleting, setIsAllPhotosDeleting] = useState(false);

  // Google Maps integration state
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [googleMapsLinkError, setGoogleMapsLinkError] = useState("");
  const [googleMapsData, setGoogleMapsData] = useState<any>({});
  const [isFetchingGoogleMaps, setIsFetchingGoogleMaps] = useState(false);
  const [isGoogleMapsModalOpen, setIsGoogleMapsModalOpen] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchSiteDetails(),
          fetchQADefList(),
          fetchSitePhotos(),
        ]);
        await fetchSiteQA();
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch site details.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  const fetchSiteDetails = async () => {
    const responseData = await getSiteDetailInfo({
      profile_id: String(profileId),
    });
    setSiteDetails(responseData.data);
  };

  const fetchQADefList = async () => {
    const responseData = await getQADefinitions({ include_inactive: false });
    setQADefinitions(responseData.data?.groups || []);
  };

  // Helper function to parse social profile string format: "{'standard': '...'}"
  const parseSocialProfileValue = (value: any): string => {
    if (!value) return "";
    if (typeof value === "string") {
      // Try to parse the string format: "{'standard': '...'}"
      try {
        // Replace single quotes with double quotes for JSON parsing
        const jsonString = value.replace(/'/g, '"');
        const parsed = JSON.parse(jsonString);
        if (parsed.standard) {
          return parsed.standard;
        }
      } catch (e) {
        // If parsing fails, return the value as-is (might be a plain URL)
        return value;
      }
    } else if (typeof value === "object" && value.standard) {
      return value.standard;
    }
    return value || "";
  };

  // Helper function to format social profile URL to string format: "{'standard': '...'}"
  const formatSocialProfileValue = (url: string): string => {
    if (!url || !url.trim()) return "";
    return JSON.stringify({ standard: url.trim() }).replace(/"/g, "'");
  };

  const fetchSiteQA = async () => {
    const responseData = await getSiteDetailQA({
      profile_id: String(profileId),
    });
    if (responseData.status === "success" && responseData.data?.groups) {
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
                // Handle social profile fields - parse the string format
                if (socialProfileFields.includes(questionId)) {
                  formDataFromAPI[questionId] = parseSocialProfileValue(value);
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
  };

  const fetchSitePhotos = async () => {
    try {
      setIsLoadingPhotos(true);
      const responseData = await listSitePhotos({
        profile_id: String(profileId),
      });
      if (responseData.status === "success") {
        setSitePhotos(responseData.data?.photos || []);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch site photos.");
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      // Check if adding these files would exceed the 10 photo limit
      const currentPhotoCount = sitePhotos.length;
      const totalPhotosAfterUpload = currentPhotoCount + files.length;

      if (totalPhotosAfterUpload > 10) {
        console.error(
          `You cannot upload more than 10 photos. You currently have ${currentPhotoCount} photos and are trying to upload ${
            files.length
          } more. Maximum allowed: ${10 - currentPhotoCount} additional photos.`
        );
        return;
      }

      setSelectedFiles(files);
      setShowPhotoUpload(true);
    }
  };

  const handleUploadPhotos = async () => {
    if (selectedFiles.length === 0) return;

    try {
      setIsUploadingPhotos(true);

      // Get existing photo IDs to avoid conflicts
      const existingPhotoIds = new Set(
        sitePhotos.map((photo) => photo.photo_id)
      );

      // Find available photo IDs (1-10) that are not already used
      const availableIds: number[] = [];
      for (let i = 1; i <= 10; i++) {
        if (!existingPhotoIds.has(i)) {
          availableIds.push(i);
        }
      }

      // Check if we have enough available IDs
      if (availableIds.length < selectedFiles.length) {
        console.error(
          `Not enough available photo slots. You can only upload ${availableIds.length} more photos.`
        );
        return;
      }

      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("profile_id", String(profileId));

      // Add photos to FormData with proper structure using available IDs
      selectedFiles.forEach((file, index) => {
        const photoId = availableIds[index]; // Use available ID
        formData.append(`photos[${photoId}][file]`, file);
        formData.append(`photos[${photoId}][title]`, `Site photo ${photoId}`);
        formData.append(
          `photos[${photoId}][description]`,
          `Uploaded site photo ${photoId}`
        );
        formData.append(
          `photos[${photoId}][is_primary]`,
          index === 0 ? "true" : "false"
        );
      });

      // Use the uploadSitePhotos function with FormData
      const response = await uploadSitePhotos({
        profile_id: String(profileId),
        photos: formData,
      });

      if (response.status === "success") {
        showSuccessToast("Photos uploaded successfully!");
        setShowPhotoUpload(false);
        setSelectedFiles([]);

        await fetchSitePhotos();
      } else {
        console.error(response.message || "Failed to upload photos");
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to upload photos");
    } finally {
      setIsUploadingPhotos(false);
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    try {
      const response = await deleteSitePhoto({
        profile_id: String(profileId),
        photo_id: photoId,
      });

      if (response.status === "success") {
        showSuccessToast("Photo deleted successfully!");

        // Update local state instead of API call
        // setSitePhotos((prev) =>
        //   prev.filter((photo) => photo.photo_id !== photoId)
        // );

        await fetchSitePhotos();
      } else {
        console.error(response.message || "Failed to delete photo");
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to delete photo");
    }
  };

  const handleDeleteAllPhotos = () => {
    setIsDeleteAllPhotosModalOpen(true);
  };

  const handleConfirmDeleteAllPhotos = async () => {
    try {
      setIsAllPhotosDeleting(true);
      const response = await deleteAllSitePhotos({
        profile_id: String(profileId),
      });

      if (response.status === "success") {
        showSuccessToast("All photos deleted successfully!");
        setIsDeleteAllPhotosModalOpen(false);

        // Update local state instead of API call
        setSitePhotos([]);
      } else {
        console.error(response.message || "Failed to delete photos");
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to delete photos");
    } finally {
      setIsAllPhotosDeleting(false);
    }
  };

  const handleInputChange = (questionId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [questionId]: value }));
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

  const buildPayloadFromFormData = () => {
    const defMap = buildDefinitionMap(qaDefinitions);
    const payload: Record<string, any> = {};

    Object.entries(formData).forEach(([questionId, value]) => {
      const def = defMap[questionId];
      if (!def) return;

      if (def.form_field_type === "multiselect_with_other") {
        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          const options = def?.allowed_values?.options || [];
          const standardValues = (value.standard || []).map((label: string) => {
            const option = options.find((opt: any) => opt.label === label);
            return option?.value || label;
          });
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

    return payload;
  };

  const handleUpdateQA = async (
    groupName: string,
    updatedData: Record<string, any>
  ) => {
    setModalLoading(true);
    try {
      // Build payload ONLY for the section being updated (updatedData)
      const defMap = buildDefinitionMap(qaDefinitions);
      const payload: Record<string, any> = {};

      // Only process the questions in the updated section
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

      const response = await updateSiteQA(Number(siteDetails?.site_id), {
        answers: payload,
      });

      if (response.status === "success") {
        // Only update formData after successful API response
        const updatedFormData = { ...formData, ...updatedData };
        setFormData(updatedFormData);

        showSuccessToast(response?.message || "Section updated successfully!");
        // Close the appropriate modal
        if (groupName === "site_info" || groupName === "basic_information") {
          setIsSiteInfoQAModalOpen(false);
        } else if (groupName === "team_expertise") {
          setIsTeamExpertiseModalOpen(false);
        } else if (groupName === "capabilities_experience") {
          setIsCapabilitiesModalOpen(false);
        } else if (groupName === "infrastructure") {
          setIsInfrastructureModalOpen(false);
        } else if (groupName === "about") {
          setIsAboutModalOpen(false);
        }
      } else {
        console.error(response.message || "Failed to update section");
        // Don't update formData if API call failed
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to update section.");
      // Don't update formData if API call failed
    } finally {
      setModalLoading(false);
    }
  };

  const handleRenameSite = async (newSiteName: string) => {
    setModalLoading(true);
    try {
      const response = await renameSitesImmediate({
        site_renames: [
          { site_id: Number(siteDetails.site_id), new_name: newSiteName },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for rename"
        );
        // Immediately reflect the updated site name in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              name: newSiteName,
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsRenameModalOpen(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to submit sites for rename");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateLocation = async (
    addressLine1: string,
    addressLine2: string,
    city: string,
    state: string,
    zipCode: string,
    country: string,
    latitude: number,
    longitude: number
  ) => {
    setModalLoading(true);
    try {
      const response = await updateSiteLocationsImmediate({
        site_locations: [
          {
            site_id: Number(siteDetails.site_id),
            address: addressLine1,
            address2: addressLine2,
            city,
            state,
            zip: zipCode,
            country,
            latitude,
            longitude,
            coordinate_source: "geocoded",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for location update"
        );
        // Immediately reflect the updated location and coordinates in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              address: addressLine1,
              address2: addressLine2,
              city,
              state,
              zip: zipCode,
              country,
              latitude,
              longitude,
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsLocationModalOpen(false);
      }
    } catch (err: any) {
      console.error(
        err?.message || "Failed to submit sites for location update"
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateCoordinates = async (
    latitude: string,
    longitude: string
  ) => {
    setModalLoading(true);
    try {
      const response = await updateSiteCoordinatesImmediate({
        site_coordinates: [
          {
            site_id: Number(siteDetails.site_id),
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            coordinate_source: "manual",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message ||
            "Successfully submitted site for coordinates update"
        );
        // Immediately reflect the updated coordinates in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              latitude: parseFloat(latitude),
              longitude: parseFloat(longitude),
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsCoordinatesModalOpen(false);
      }
    } catch (err: any) {
      console.error(
        err?.message || "Failed to submit sites for coordinates update"
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateSiteInfo = async (data: any) => {
    setModalLoading(true);
    try {
      const updateData = {
        website_url: data.website_url?.trim() || undefined,
        phone: data.phone?.trim() || undefined,
        email: data.email?.trim() || undefined,
        primary_contact_info: siteDetails.primary_contact_info || {},
        secondary_contact_info: siteDetails.secondary_contact_info || {},
      };
      const response = await updateSiteContact(
        Number(siteDetails.site_id),
        updateData
      );
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Site information updated successfully!"
        );
        setSiteDetails({
          ...siteDetails,
          website_url: response?.data?.contact?.website_url,
          phone: response?.data?.contact?.phone,
          email: response?.data?.contact?.email,
        });
        setIsSiteInfoModalOpen(false);
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to update site information.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdatePrimaryContact = async (data: any) => {
    setModalLoading(true);
    try {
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
        secondary_contact_info: siteDetails.secondary_contact_info || {},
      };
      const response = await updateSiteContact(
        Number(siteDetails.site_id),
        updateData
      );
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
      console.error(error?.message || "Failed to update primary contact.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateSocialProfiles = async (data: any) => {
    setModalLoading(true);
    try {
      // Social profile fields that need to be saved in the special string format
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

      // Update formData with social profile values (store as plain URLs for display)
      const updatedFormData = {
        ...formData,
        facebook_page_url: data.facebook_page_url?.trim() || "",
        instagram_profile_url: data.instagram_profile_url?.trim() || "",
        yelp_business_page_url: data.yelp_business_page_url?.trim() || "",
        tiktok_profile_url: data.tiktok_profile_url?.trim() || "",
        snapchat_profile_url: data.snapchat_profile_url?.trim() || "",
        twitter_profile_url: data.twitter_profile_url?.trim() || "",
        linkedIn_page_url: data.linkedIn_page_url?.trim() || "",
        gitHub_profile_url: data.gitHub_profile_url?.trim() || "",
        youtube_channel_url: data.youtube_channel_url?.trim() || "",
        pinterest_profile_url: data.pinterest_profile_url?.trim() || "",
      };

      // Build payload - format social profiles as strings: "{'standard': '...'}"
      const payload: Record<string, any> = {};

      socialProfileFields.forEach((fieldName) => {
        const url = (updatedFormData as Record<string, any>)[fieldName];
        if (url && url.trim()) {
          // Format as string: "{'standard': '...'}"
          payload[fieldName] = formatSocialProfileValue(url);
        } else {
          // If empty, send empty string or omit
          payload[fieldName] = "";
        }
      });

      const response = await updateSiteQA(Number(siteDetails?.site_id), {
        answers: payload,
      });

      if (response.status === "success") {
        // Only update formData after successful API response
        setFormData(updatedFormData);
        showSuccessToast(
          response?.message || "Social profiles updated successfully!"
        );
        setIsSocialProfilesModalOpen(false);
      } else {
        console.error(response.message || "Failed to update social profiles");
        // Don't update formData if API call failed
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to update social profiles.");
      // Don't update formData if API call failed
    } finally {
      setModalLoading(false);
    }
  };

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
        profile_id?: string;
        place_url?: string;
      } = {};

      if (googleMapsLink.trim()) {
        requestData.place_url = googleMapsLink.trim();
      } else {
        requestData.profile_id = String(profileId);
      }

      const response = await getLocationDataGoogleMaps(requestData);

      if (response.status === "success") {
        const data = Array.isArray(response?.google_maps_data?.data)
          ? response.google_maps_data.data[0]
          : response?.google_maps_data?.data ||
            response?.google_maps_data ||
            {};
        setGoogleMapsData(data);
        setIsGoogleMapsModalOpen(true);
        showSuccessToast("Google Maps data fetched successfully!");
      } else {
        console.error(response.message || "Failed to fetch Google Maps data");
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch Google Maps data");
    } finally {
      setIsFetchingGoogleMaps(false);
    }
  };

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

        // Convert values to labels for display
        // Handle both cases: if value is already a label, use it; if it's a value, convert to label
        const multiselectLabels: string[] = [];
        if (Array.isArray(value) && value.length > 0) {
          value.forEach((v: string) => {
            // Check if v is already a label
            const labelOption = multiselectOptions.find(
              (opt: any) => opt.label === v
            );
            if (labelOption) {
              multiselectLabels.push(v);
            } else {
              // Try to find by value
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

        // Build display array combining standard and custom
        const displayItems: string[] = [];
        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          // Convert standard values to labels
          (value.standard || []).forEach((v: string) => {
            // Check if v is already a label
            const labelOption = standardOptions.find(
              (opt: any) => opt.label === v
            );
            if (labelOption) {
              displayItems.push(v);
            } else {
              // Try to find by value
              const valueOption = standardOptions.find(
                (opt: any) => opt.value === v
              );
              displayItems.push(valueOption?.label || v);
            }
          });
          // Add custom values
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
              // It's a value, convert to label
              const option = standardOptions.find(
                (opt: any) => opt.value === v
              );
              displayItems.push(option?.label || v);
            } else if (standardLabelSet.has(v)) {
              // It's already a label
              displayItems.push(v);
            } else {
              // It's a custom value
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

  // Editable field renderer for modals
  const renderFormField = (question: any) => {
    const { question_id, label, form_field_type, allowed_values } = question;
    const value = formData[question_id];

    switch (form_field_type) {
      case "number":
        return (
          <div
            key={question_id}
            className="mb-4 w-full md:w-full lg:w-1/3 pr-2"
          >
            <TextField
              label={label}
              type="number"
              value={value || ""}
              onChange={(e) =>
                handleInputChange(question_id, parseInt(e.target.value) || null)
              }
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
              showArrow={false}
            />
          </div>
        );

      case "textarea":
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              multiple={true}
              rows={4}
              value={value || ""}
              onChange={(e) => handleInputChange(question_id, e.target.value)}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );

      case "boolean":
        return (
          <div key={question_id} className="mb-4 w-full">
            <Checkbox
              label={label}
              checked={value || false}
              onChange={(e) => handleInputChange(question_id, e.target.checked)}
            />
          </div>
        );

      case "multiselect":
        const multiselectOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <Autocomplete
              isMulti={true}
              options={multiselectOptions}
              value={
                value
                  ? value.map((v: string) => ({
                      label:
                        multiselectOptions.find((opt: any) => opt.value === v)
                          ?.label || v,
                      value: v,
                    }))
                  : []
              }
              onChange={(selected) => {
                const values = selected
                  ? selected.map((item: any) => item.value)
                  : [];
                handleInputChange(question_id, values);
              }}
              placeholder={`Select ${label.toLowerCase()}`}
              fullWidth
            />
          </div>
        );

      case "multiselect_with_other":
        const standardOptions =
          allowed_values?.options?.map((option: any) => ({
            label: option.label || option,
            value: option.value || option,
          })) || [];

        let standardValue: Array<{ label: string; value: string }> = [];
        let customValue: Array<{ label: string; value: string }> = [];

        if (
          value &&
          typeof value === "object" &&
          value.standard !== undefined
        ) {
          standardValue = (value.standard || []).map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = (value.custom || []).map((v: string) => ({
            label: v,
            value: v,
          }));
        } else if (Array.isArray(value)) {
          const standardSet = new Set(
            standardOptions.map((opt: any) => opt.value)
          );
          const standardValues: string[] = [];
          const customValues: string[] = [];
          value.forEach((v: string) => {
            if (standardSet.has(v)) standardValues.push(v);
            else customValues.push(v);
          });
          standardValue = standardValues.map((v: string) => ({
            label:
              standardOptions.find((opt: any) => opt.value === v)?.label || v,
            value: v,
          }));
          customValue = customValues.map((v: string) => ({
            label: v,
            value: v,
          }));
        }

        const handleStandardChange = (selected: any) => {
          const standardValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          const currentFormData = formData[question_id];
          let currentCustom: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentCustom = currentFormData.filter(
              (v: string) => !standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.custom
          ) {
            currentCustom = currentFormData.custom;
          }
          handleInputChange(question_id, {
            standard: standardValues,
            custom: currentCustom,
          });
        };

        const handleCustomChange = (selected: any) => {
          const customValues = selected
            ? selected.map((item: any) => item.value)
            : [];
          const currentFormData = formData[question_id];
          let currentStandard: string[] = [];
          if (Array.isArray(currentFormData)) {
            const standardSet = new Set(
              standardOptions.map((opt: any) => opt.value)
            );
            currentStandard = currentFormData.filter((v: string) =>
              standardSet.has(v)
            );
          } else if (
            currentFormData &&
            typeof currentFormData === "object" &&
            currentFormData.standard
          ) {
            currentStandard = currentFormData.standard;
          }
          handleInputChange(question_id, {
            standard: currentStandard,
            custom: customValues,
          });
        };

        // Filter out already selected options from the dropdown
        const selectedStandardValues = standardValue.map((item) => item.value);
        const availableOptions = standardOptions.filter(
          (option: any) => !selectedStandardValues.includes(option.value)
        );

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <div className="flex gap-3 flex-col xl:flex-row">
              <div className="flex-1">
                <Autocomplete
                  isMulti={true}
                  options={availableOptions}
                  value={standardValue}
                  onChange={handleStandardChange}
                  placeholder={`Select ${label.toLowerCase()}`}
                  fullWidth
                />
              </div>
              <div className="flex-1">
                <CreatableAutocomplete
                  isMulti={true}
                  options={[]}
                  value={customValue}
                  onChange={handleCustomChange}
                  placeholder={`Add custom ${label.toLowerCase()}`}
                  fullWidth
                />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div key={question_id} className="mb-4 w-full">
            <TextField
              label={label}
              type="text"
              value={value || ""}
              onChange={(e) => handleInputChange(question_id, e.target.value)}
              placeholder={`Enter ${label.toLowerCase()}`}
              fullWidth
            />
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
    // Handle site_info variations
    if (
      groupName === "site_info" ||
      groupName === "site_overview" ||
      groupName === "site_information" ||
      groupName === "basic_information"
    ) {
      setIsSiteInfoQAModalOpen(true);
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
    } else {
      console.log("Unknown group name:", groupName);
      // Try to find the group and open appropriate modal
      const processedGroups = processGroups(qaDefinitions);
      const group = processedGroups.find(
        (g: any) => g.group_name === groupName
      );
      if (group) {
        const groupLabel = group.group_label?.toLowerCase() || "";
        if (
          groupLabel.includes("site info") ||
          groupLabel.includes("site information") ||
          groupLabel.includes("basic information")
        ) {
          setIsSiteInfoQAModalOpen(true);
        } else if (
          groupLabel.includes("team") ||
          groupLabel.includes("expertise")
        ) {
          setIsTeamExpertiseModalOpen(true);
        } else if (
          groupLabel.includes("capabilities") ||
          groupLabel.includes("experience")
        ) {
          setIsCapabilitiesModalOpen(true);
        } else if (groupLabel.includes("infrastructure")) {
          setIsInfrastructureModalOpen(true);
        } else if (groupLabel.includes("about")) {
          setIsAboutModalOpen(true);
        }
      }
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
    const excludedGroups = [
      ...capabilityGroups,
      ...infrastructureGroups,
      ...aboutGroups,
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

    return [
      ...otherGroups,
      combinedCapabilityGroup,
      combinedInfrastructureGroup,
      combinedAboutGroup,
    ];
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {siteDetails && (
        <div className="mb-6 w-full">
          <div className="flex flex-col lg:flex-row gap-12 px-2 mb-6">
            <div className="w-full lg:w-[35%] min-h-[250px] flex flex-col gap-4">
              <SiteLocationMap
                latitude={siteDetails?.locations?.[0]?.latitude}
                longitude={siteDetails?.locations?.[0]?.longitude}
                siteName={siteDetails?.locations?.[0]?.name}
                onEdit={() => setIsCoordinatesModalOpen(true)}
              />
              {isKitsaAdmin && (
                <div className="flex flex-row justify-start gap-4 w-full">
                  <div className="text-website-400 flex-1">
                    <TextField
                      label=""
                      id="google_maps_link"
                      placeholder="Enter Google Maps Link - https://maps.app.goo.gl/....."
                      value={googleMapsLink}
                      onChange={handleGoogleMapsLinkChange}
                      error={!!googleMapsLinkError}
                      helperText={googleMapsLinkError}
                    />
                  </div>
                  <Button
                    title={
                      isFetchingGoogleMaps ? "Fetching..." : "Fetch Google Info"
                    }
                    variant="primary"
                    type="button"
                    onClick={handleFetchGoogleInfo}
                    disabled={isFetchingGoogleMaps}
                    endIcon={
                      isFetchingGoogleMaps ? (
                        <Spin size="small" color="white" />
                      ) : undefined
                    }
                  />
                </div>
              )}
            </div>
            <div className="w-full lg:w-[65%] flex flex-col">
              <MainCard className="flex flex-col p-6" border={true}>
                <div className="flex flex-col items-start gap-1 mb-4">
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-semibold text-gray-800 text-left">
                      {siteDetails?.locations?.[0]?.name}
                    </p>
                    <button
                      onClick={() => setIsRenameModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Edit site name"
                    >
                      <EditOutlined
                        style={{ fontSize: "16px", color: "#4A5565" }}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                      {siteDetails?.locations?.[0]?.address || ""}{" "}
                      {[
                        siteDetails?.locations?.[0]?.city,
                        siteDetails?.locations?.[0]?.state,
                        siteDetails?.locations?.[0]?.zip,
                      ]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      {siteDetails?.locations?.[0]?.country || ""}
                    </p>
                    <button
                      onClick={() => setIsLocationModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Edit location"
                    >
                      <EditOutlined
                        style={{ fontSize: "16px", color: "#4A5565" }}
                      />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Site Information
                    </h2>
                    <button
                      onClick={() => setIsSiteInfoModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Edit site information"
                    >
                      <EditOutlined
                        style={{ fontSize: "16px", color: "#4A5565" }}
                      />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-col gap-2 md:flex-row justify-between">
                      <div className="flex w-full md:w-1/3">
                        <div className="flex items-center gap-3 text-gray-700">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <MailOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm text-[#3E3E3E]">
                              Email
                            </span>
                            <span className="text-sm text-[#101828] break-all">
                              {siteDetails?.email || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full md:w-1/3">
                        <div className="flex items-center gap-3 text-gray-700">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <GlobalOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm text-[#3E3E3E]">
                              Website
                            </span>
                            <span className="text-sm text-[#101828] break-all">
                              {siteDetails?.website_url || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full md:w-1/3">
                        <div className="flex items-center gap-3">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <PhoneOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm text-[#3E3E3E]">
                              Phone
                            </span>
                            <span className="text-sm text-[#101828] break-all">
                              {siteDetails?.phone || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </MainCard>

              <MainCard className="flex flex-col p-6 mt-4" border={true}>
                <div className="flex items-center gap-2 pb-2">
                  <h2 className="text-base font-medium text-gray-800">
                    Social Profiles
                  </h2>
                  <button
                    onClick={() => setIsSocialProfilesModalOpen(true)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit social profiles"
                  >
                    <EditOutlined
                      style={{ fontSize: "16px", color: "#4A5565" }}
                    />
                  </button>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {parseSocialProfileValue(formData.facebook_page_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:facebook"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.facebook_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Facebook
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.facebook_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.facebook_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      formData.instagram_profile_url
                    ) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:instagram"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.instagram_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Instagram
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.instagram_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.instagram_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      formData.yelp_business_page_url
                    ) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:yelp"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.yelp_business_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Yelp
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.yelp_business_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.yelp_business_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.tiktok_profile_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:tiktok"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.tiktok_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            TikTok
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.tiktok_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.tiktok_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.snapchat_profile_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:snapchat"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.snapchat_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Snapchat
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.snapchat_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.snapchat_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.twitter_profile_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:twitter"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.twitter_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Twitter
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.twitter_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.twitter_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.linkedIn_page_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:linkedin"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.linkedIn_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            LinkedIn
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.linkedIn_page_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.linkedIn_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.gitHub_profile_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:github"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.gitHub_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            GitHub
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.gitHub_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.gitHub_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(formData.youtube_channel_url) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:youtube"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.youtube_channel_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            YouTube
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.youtube_channel_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.youtube_channel_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      formData.pinterest_profile_url
                    ) && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Icon
                          icon="simple-icons:pinterest"
                          className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <a
                            href={parseSocialProfileValue(
                              formData.pinterest_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#3E3E3E] hover:underline break-all"
                          >
                            Pinterest
                          </a>
                          <a
                            href={parseSocialProfileValue(
                              formData.pinterest_profile_url
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              formData.pinterest_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                  {!parseSocialProfileValue(formData.facebook_page_url) &&
                    !parseSocialProfileValue(formData.instagram_profile_url) &&
                    !parseSocialProfileValue(formData.yelp_business_page_url) &&
                    !parseSocialProfileValue(formData.tiktok_profile_url) &&
                    !parseSocialProfileValue(formData.snapchat_profile_url) &&
                    !parseSocialProfileValue(formData.twitter_profile_url) &&
                    !parseSocialProfileValue(formData.linkedIn_page_url) &&
                    !parseSocialProfileValue(formData.gitHub_profile_url) &&
                    !parseSocialProfileValue(formData.youtube_channel_url) &&
                    !parseSocialProfileValue(
                      formData.pinterest_profile_url
                    ) && (
                      <p className="text-sm text-gray-500">
                        No social profiles added
                      </p>
                    )}
                </div>
              </MainCard>

              <MainCard className="flex flex-col p-6 mt-4" border={true}>
                <div className="flex items-center gap-2 pb-2">
                  <h2 className="text-base font-medium text-gray-800">
                    Primary Contact
                  </h2>
                  <button
                    onClick={() => setIsPrimaryContactModalOpen(true)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit primary contact"
                  >
                    <EditOutlined
                      style={{ fontSize: "16px", color: "#4A5565" }}
                    />
                  </button>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex flex-col gap-2 md:flex-row justify-between">
                    <div className="flex w-full md:w-1/4">
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                          <UserOutlined className="text-sm text-[#4A5565]" />
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm text-[#3E3E3E]">
                            Contact Person
                          </span>
                          <span className="text-sm text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.name || "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex w-full md:w-1/4">
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                          <UserOutlined className="text-sm text-[#4A5565]" />
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm text-[#3E3E3E]">Role</span>
                          <span className="text-sm text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.role || "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex w-full md:w-1/4">
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                          <MailOutlined className="text-sm text-[#4A5565]" />
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm text-[#3E3E3E]">Email</span>
                          <span className="text-sm text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.email || "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex w-full md:w-1/4">
                      <div className="flex items-center gap-3">
                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                          <PhoneOutlined className="text-sm text-[#4A5565]" />
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm text-[#3E3E3E]">Phone</span>
                          <span className="text-sm text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.phone || "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </MainCard>
            </div>
          </div>
        </div>
      )}

      {/* Site Photos Section */}
      {siteDetails && (
        <div className="mb-6 w-full">
          <MainCard className="p-6" border={true}>
            <div className="flex flex-col gap-2 md:flex-row justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-800">
                  Site Photos
                </h2>
                <span className="text-sm text-gray-500">
                  ({sitePhotos.length}/10)
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="file"
                  id="photo-upload"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={sitePhotos.length >= 10}
                  className="hidden"
                />
                <label
                  htmlFor="photo-upload"
                  className={`flex items-center gap-2 px-4 py-2 text-white shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] rounded-[26px] text-sm ${
                    sitePhotos.length >= 10
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#007BFF] hover:bg-[#1677ff] cursor-pointer"
                  }`}
                >
                  <PlusOutlined />
                  {sitePhotos.length >= 10
                    ? "Max Photos (10/10)"
                    : "Add Photos"}
                </label>
                {sitePhotos.length > 0 && (
                  <Button
                    title="Delete All"
                    variant="tertiary"
                    size="medium"
                    onClick={handleDeleteAllPhotos}
                    startIcon={<DeleteOutlined />}
                    className="text-red-600 hover:text-red-700"
                  />
                )}
              </div>
            </div>

            {isLoadingPhotos ? (
              <div className="flex justify-center py-8">
                <Spin size="large" />
              </div>
            ) : sitePhotos.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CameraOutlined className="text-4xl mb-2" />
                <p>No photos uploaded yet</p>
                <p className="text-sm">
                  Click "Add Photos" to upload site photos
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                {sitePhotos.map((photo: any) => (
                  <div key={photo.photo_id} className="relative group">
                    <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                      <ProfileImage
                        src={photo.medium_url || ""}
                        alt={photo.title}
                        fallbackSrc=""
                        className="w-full h-full object-cover"
                      />
                    </div>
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
                    {/* <div className="mt-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {photo.title}
                      </p>
                      {photo.description && (
                        <p className="text-xs text-gray-500 truncate">
                          {photo.description}
                        </p>
                      )}
                    </div> */}
                  </div>
                ))}
              </div>
            )}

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
                </div>
              </div>
            )}
          </MainCard>
        </div>
      )}

      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {processGroups(qaDefinitions).map((group) => renderGroup(group))}
        </div>
      </div>

      <EditSiteNameModal
        isOpen={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        onConfirm={handleRenameSite}
        currentSiteName={siteDetails?.locations?.[0]?.name || ""}
        loading={modalLoading}
      />
      <EditSiteLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onConfirm={handleUpdateLocation}
        currentLocation={{
          address: siteDetails?.locations?.[0]?.address || "",
          address2: siteDetails?.locations?.[0]?.address2 || "",
          city: siteDetails?.locations?.[0]?.city || "",
          state: siteDetails?.locations?.[0]?.state || "",
          zip: siteDetails?.locations?.[0]?.zip || "",
          country: siteDetails?.locations?.[0]?.country || "",
          latitude: siteDetails?.locations?.[0]?.latitude || 0,
          longitude: siteDetails?.locations?.[0]?.longitude || 0,
        }}
        siteName={siteDetails?.locations?.[0]?.name || ""}
        loading={modalLoading}
      />
      <EditSiteCoordsModal
        isOpen={isCoordinatesModalOpen}
        onClose={() => setIsCoordinatesModalOpen(false)}
        onConfirm={handleUpdateCoordinates}
        currentLatitude={siteDetails?.locations?.[0]?.latitude || 0}
        currentLongitude={siteDetails?.locations?.[0]?.longitude || 0}
        siteName={siteDetails?.locations?.[0]?.name || ""}
        loading={modalLoading}
      />
      <SiteInformationModal
        isOpen={isSiteInfoModalOpen}
        onClose={() => setIsSiteInfoModalOpen(false)}
        onConfirm={handleUpdateSiteInfo}
        currentData={{
          website_url: siteDetails?.website_url,
          phone: siteDetails?.phone,
          email: siteDetails?.email,
        }}
        loading={modalLoading}
      />
      <PrimaryContactModal
        isOpen={isPrimaryContactModalOpen}
        onClose={() => setIsPrimaryContactModalOpen(false)}
        onConfirm={handleUpdatePrimaryContact}
        currentData={{
          primary_contact_info: siteDetails?.primary_contact_info,
        }}
        loading={modalLoading}
      />
      <SocialProfilesModal
        isOpen={isSocialProfilesModalOpen}
        onClose={() => setIsSocialProfilesModalOpen(false)}
        onConfirm={handleUpdateSocialProfiles}
        currentData={{
          facebook_page_url:
            parseSocialProfileValue(formData.facebook_page_url) || "",
          instagram_profile_url:
            parseSocialProfileValue(formData.instagram_profile_url) || "",
          yelp_business_page_url:
            parseSocialProfileValue(formData.yelp_business_page_url) || "",
          tiktok_profile_url:
            parseSocialProfileValue(formData.tiktok_profile_url) || "",
          snapchat_profile_url:
            parseSocialProfileValue(formData.snapchat_profile_url) || "",
          twitter_profile_url:
            parseSocialProfileValue(formData.twitter_profile_url) || "",
          linkedIn_page_url:
            parseSocialProfileValue(formData.linkedIn_page_url) || "",
          gitHub_profile_url:
            parseSocialProfileValue(formData.gitHub_profile_url) || "",
          youtube_channel_url:
            parseSocialProfileValue(formData.youtube_channel_url) || "",
          pinterest_profile_url:
            parseSocialProfileValue(formData.pinterest_profile_url) || "",
        }}
        loading={modalLoading}
      />

      <ConfirmModal
        isOpen={isDeleteAllPhotosModalOpen}
        onClose={() => setIsDeleteAllPhotosModalOpen(false)}
        onConfirm={handleConfirmDeleteAllPhotos}
        title="Delete All Photos"
        description="Are you sure you want to delete all photos? This action cannot be undone."
        confirmText="Delete All"
        loading={isAllPhotosDeleting}
        confirmLoadingEndIcon={<LoadingOutlined />}
      />

      <GoogleMapsDataModal
        isOpen={isGoogleMapsModalOpen}
        onClose={() => setIsGoogleMapsModalOpen(false)}
        data={googleMapsData}
        profileId={String(profileId)}
        onSyncComplete={async () => {
          await Promise.all([fetchSiteDetails(), fetchSitePhotos()]);
        }}
      />

      {/* QA Section Modals */}
      {(() => {
        const processedGroups = processGroups(qaDefinitions);

        // Try to find site_info group - check for exact match first, then try variations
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
              <QASectionModal
                isOpen={isSiteInfoQAModalOpen}
                onClose={() => setIsSiteInfoQAModalOpen(false)}
                onConfirm={(data) =>
                  handleUpdateQA(siteInfoGroup.group_name, data)
                }
                title="Edit Site Info"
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
