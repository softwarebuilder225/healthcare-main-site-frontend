"use client";
import React, { useEffect, useRef, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import {
  EditOutlined,
  CameraOutlined,
  LoadingOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import ProfileCard from "@/components/ui/user-profile/ProfileCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileInfoModal from "@/components/ui/manage/org/ProfileInfoModal";
import ProfileIdModal from "@/components/ui/manage/org/ProfileIdModal";
import KeyContactModal, {
  normalizeContactInfo,
  type KeyContactEntry,
} from "@/components/ui/manage/org/KeyContactModal";
import SitesList from "@/components/ui/manage/org/SitesList";
import OverviewCard from "@/components/ui/manage/org/OverviewCard";
import OverviewEditModal from "@/components/ui/manage/org/EditOverviewModal";
import TextField from "@/components/ui/TextField";
import SiteInfoHeader from "@/components/ui/manage/org/SiteInfoHeader";

import {
  getOrgInfo,
  updateOrgInfo,
  updateOrgLocation,
  updateOrgContact,
  updateOrgProfileId,
} from "@/app/api/profiles/org/info";

import {
  getOrgPhotos,
  deleteOrgPhoto,
  deleteAllOrgPhotos,
  uploadOrgPhotos,
} from "@/app/api/profiles/org/photos";

import {
  getOrgDetailQA,
  getOrgQADefinitions,
  updateOrgQA,
} from "@/app/api/profiles/org/qa";

import {
  uploadOrgProfilePhoto,
  deleteOrgProfilePhoto,
} from "@/app/api/profiles/org/profile_photo";

import { getOrgSitesList, toggleOrgSiteIsPublic } from "@/app/api/profiles/org/sites";

import PhotoCropModal from "@/components/ui/profile/PhotoCropModal";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";
import GoogleMapsDataModal from "@/components/ui/manage/org/GoogleMapsDataModal";
import { fetchOrgGoogleMaps } from "@/app/api/profiles/common/google_maps/fetch";
import {
  parseSocialProfileValue,
  formatSocialProfileValue,
  getInitials,
} from "@/utils/index";
import { dispatchActiveOrgUpdated } from '@/utils/activeOrgEvent';

export default function ManageOrgProfilePage() {
  const { profileId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [isProfileInfoModalOpen, setIsProfileInfoModalOpen] = useState(false);
  const [isProfileIdModalOpen, setIsProfileIdModalOpen] = useState(false);
  const [isKeyContactModalOpen, setIsKeyContactModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [isDeleteAllPhotosModalOpen, setIsDeleteAllPhotosModalOpen] =
    useState(false);
  const [isAllPhotosDeleting, setIsAllPhotosDeleting] = useState(false);
  const [showLogoCropModal, setShowLogoCropModal] = useState(false);
  const [selectedLogoImage, setSelectedLogoImage] = useState<File | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isDeletingLogo, setIsDeletingLogo] = useState(false);
  const [isDeleteLogoModalOpen, setIsDeleteLogoModalOpen] = useState(false);
  const [croppedPhotoBlob, setCroppedPhotoBlob] = useState<Blob | null>(null);
  const [shouldDeletePhoto, setShouldDeletePhoto] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const [orgSites, setOrgSites] = useState<any[]>([]);
  const [isLoadingSites, setIsLoadingSites] = useState(false);
  const [isProfilePublic, setIsProfilePublic] = useState(true);
  const [isProfilePublicToggling, setIsProfilePublicToggling] = useState(false);

  // QA form state
  const [qaDefinitions, setQADefinitions] = useState<any[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isOrgInfoQAModalOpen, setIsOrgInfoQAModalOpen] = useState(false);

  // Google Maps integration state
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [googleMapsLinkError, setGoogleMapsLinkError] = useState("");
  const [googleMapsData, setGoogleMapsData] = useState<any>({});
  const [isFetchingGoogleMaps, setIsFetchingGoogleMaps] = useState(false);
  const [isGoogleMapsModalOpen, setIsGoogleMapsModalOpen] = useState(false);
  const [showMapsPanel, setShowMapsPanel] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        await fetchOrgDetails();
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch organization details.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [profileId]);

  // Fetch data that depends on org_id after orgDetails is loaded
  useEffect(() => {
    if (!orgDetails?.org_id) return;

    const fetchDependentData = async () => {
      try {
        await Promise.all([
          fetchOrgPhotos(),
          fetchQADefList(),
          fetchOrgSites(),
        ]);
        await fetchOrgQA();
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
      const responseData = await getOrgInfo(String(profileId));
      if (responseData.status === "success") {
        const details = responseData.data;
        setOrgDetails(details);
        // Initialise visibility toggle from the API value
        setIsProfilePublic(details.is_profile_visible !== false);

        // This is temporary, once we implement permission in the backend, we can remove this code
        // Update active-org in localStorage with new logo URL
        try {
          const activeOrg = localStorage.getItem("active-org");
          if (activeOrg) {
            const orgData = JSON.parse(activeOrg);
            if (orgData.profile_id === String(profileId)) {
              orgData.logo_url = details.logo_url || details.profile_photo_medium_url || details.profile_photo_thumbnail_url;
              localStorage.setItem("active-org", JSON.stringify(orgData));
              dispatchActiveOrgUpdated();
            }
          }
        } catch (error) {
          console.error("Error updating active-org in localStorage:", error);
        }
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization details.");
    }
  };

  // Reset photo state when orgDetails changes (after successful upload/delete)
  useEffect(() => {
    if (orgDetails && logoPreviewUrl) {
      // Clear preview URL when orgDetails updates (API now has the real URL)
      URL.revokeObjectURL(logoPreviewUrl);
      setLogoPreviewUrl(null);
      setCroppedPhotoBlob(null);
      setShouldDeletePhoto(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    orgDetails?.profile_photo_medium_url,
    orgDetails?.profile_photo_thumbnail_url,
    orgDetails?.logo_url,
  ]);

  const fetchQADefList = async () => {
    if (!orgDetails?.org_id) {
      return;
    }
    try {
      const responseData = await getOrgQADefinitions({
        org_id: orgDetails.org_id,
        include_inactive: false,
      });
      if (responseData.status === "success") {
        setQADefinitions(responseData.data?.groups || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch QA definitions.");
    }
  };

  const fetchOrgQA = async () => {
    if (!profileId) return;
    try {
      const responseData = await getOrgDetailQA(String(profileId));
      if (responseData.status === "success" && responseData.data?.groups) {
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
      const responseData = await getOrgPhotos(String(profileId));
      if (responseData.status === "success") {
        setOrgPhotos(responseData.data?.photos || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization photos");
    }
  };

  const handleUpdateProfileId = async (newProfileId: string) => {
    if (newProfileId === String(profileId)) {
      showErrorToast("Profile ID is the same as the current one.");
      return;
    }

    try {
      setModalLoading(true);
      await updateOrgProfileId({
        current_profile_id: String(profileId),
        profile_id: newProfileId,
      });

      // This is temporary, once we implement permission in the backend, we can remove this code
      // Update active-org in localStorage with new profile_id
      try {
        const activeOrg = localStorage.getItem("active-org");
        if (activeOrg) {
          const orgData = JSON.parse(activeOrg);
          orgData.profile_id = newProfileId;
          localStorage.setItem("active-org", JSON.stringify(orgData));
        }
        dispatchActiveOrgUpdated();
      } catch (error) {
        console.error("Error updating active-org in localStorage:", error);
      }

      showSuccessToast("Profile ID updated successfully");
      setIsProfileIdModalOpen(false);
      router.push(`/manage-org/${newProfileId}`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile ID");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateProfileInfo = async (updates: {
    name?: string;
    address?: Record<string, string | number>;
    contact?: { website?: string; phone?: string; email?: string };
    socialProfiles?: Record<string, string>;
  }) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);

      // Update name if changed
      if (updates.name) {
        await updateOrgInfo({ org_id: orgDetails.org_id, name: updates.name });
        setOrgDetails((prev: any) => ({
          ...prev,
          name: updates.name,
        }));

        // This is temporary, once we implement permission in the backend, we can remove this code
        // Update active-org in localStorage with new profile_id
        try {
          const activeOrg = localStorage.getItem("active-org");
          if (activeOrg) {
            const orgData = JSON.parse(activeOrg);
            if (orgData.profile_id === String(profileId)) {
              orgData.name = updates.name;
              localStorage.setItem("active-org", JSON.stringify(orgData));
              dispatchActiveOrgUpdated();
            }
          }
        } catch (error) {
          console.error("Error updating active-org in localStorage:", error);
        }
      }

      // Update address if changed
      if (updates.address) {
        await updateOrgLocation({
          org_id: orgDetails.org_id,
          address1: updates.address.address1 as string,
          address2: updates.address.address2 as string,
          city: updates.address.city as string,
          state: updates.address.state as string,
          postal_code: updates.address.postal_code as string,
          country: updates.address.country as string,
          latitude: updates.address.latitude as number,
          longitude: updates.address.longitude as number,
        });
        setOrgDetails((prev: any) => ({
          ...prev,
          ...updates.address,
        }));
      }

      // Update contact info if changed
      if (updates.contact) {
        await updateOrgContact({
          org_id: orgDetails.org_id,
          profile_id: String(profileId),
          email: updates.contact.email === "" || updates.contact.email === undefined ? null : updates.contact.email,
          website_url: updates.contact.website,
          phone: updates.contact.phone,
        });
        setOrgDetails((prev: any) => ({
          ...prev,
          contact: {
            ...prev.contact,
            email: updates.contact?.email,
            website_url: updates.contact?.website,
            phone: updates.contact?.phone,
          },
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
          await updateOrgQA({
            org_id: orgDetails.org_id,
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

  // Combined handler for KeyContactModal (supports up to 5 primary + 5 secondary).
  // Backend accepts JSON only: primary_contact_info / secondary_contact_info as objects with numeric keys, e.g. { "0": {...}, "1": {...} }.
  const handleUpdateKeyContacts = async (updates: {
    primary?: KeyContactEntry[];
    secondary?: KeyContactEntry[];
  }) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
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

      await updateOrgContact({
        org_id: orgDetails.org_id,
        profile_id: String(profileId),
        ...contactUpdates,
      });

      setOrgDetails((prev: any) => ({
        ...prev,
        contact: {
          ...prev.contact,
          ...contactUpdates,
        },
      }));

      showSuccessToast("Contacts updated successfully!");
      setIsKeyContactModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update key contacts");
    } finally {
      setModalLoading(false);
    }
  };

  const handleLogoFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedLogoImage(file);
      setShowLogoCropModal(true);
    } else if (file) {
      showErrorToast("Please select a valid image file");
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = "";
  };

  const handleLogoCropComplete = async (croppedImageBlob: Blob) => {
    // Store the cropped blob for upload
    setCroppedPhotoBlob(croppedImageBlob);
    setShouldDeletePhoto(false); // Reset delete flag if user crops a new photo

    // Update preview with the cropped blob
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoPreviewUrl(URL.createObjectURL(croppedImageBlob));

    // Upload immediately
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setIsUploadingLogo(true);
      await uploadOrgProfilePhoto({
        org_id: orgDetails.org_id,
        photo: croppedImageBlob,
      });
      showSuccessToast("Profile photo uploaded successfully!");

      // Refresh organization details to get updated logo URL
      await fetchOrgDetails();

      // Preview URL will be cleared by useEffect when orgDetails updates
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to upload profile photo");
      // Keep the preview on error so user can see what they selected
    } finally {
      setShowLogoCropModal(false);
      setSelectedLogoImage(null);
      setIsUploadingLogo(false);
    }
  };

  const handleLogoCropCancel = () => {
    setShowLogoCropModal(false);
    setSelectedLogoImage(null);
    // Don't clear croppedPhotoBlob or logoPreviewUrl here - user might want to retry
  };

  const handleDeleteLogo = async () => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setIsDeletingLogo(true);
      await deleteOrgProfilePhoto(orgDetails.org_id);
      showSuccessToast("Profile photo deleted successfully!");

      // Update preview to show placeholder
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
      setLogoPreviewUrl("/images/site_placeholder.png");
      setCroppedPhotoBlob(null);
      setShouldDeletePhoto(false);

      // Refresh organization details to get updated state
      await fetchOrgDetails();

      setIsDeleteLogoModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete profile photo");
    } finally {
      setIsDeletingLogo(false);
    }
  };

  const handleDeletePhoto = async (photoId: string | number) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      await deleteOrgPhoto({
        org_id: orgDetails.org_id,
        photo_id: Number(photoId),
      });
      showSuccessToast("Photo deleted successfully!");
      await fetchOrgPhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete organization photo.");
    }
  };

  const handleConfirmDeleteAllPhotos = async () => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setIsAllPhotosDeleting(true);
      await deleteAllOrgPhotos(orgDetails.org_id);
      showSuccessToast("All organization photos deleted successfully!");
      await fetchOrgPhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete organization photos.");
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

      const response = await updateOrgQA({
        org_id: orgDetails.org_id,
        answers: payload,
      });

      if (response.status === "success") {
        // Only update formData after successful API response
        const updatedFormData = { ...formData, ...updatedData };
        setFormData(updatedFormData);

        showSuccessToast(response?.message || "Section updated successfully!");
        setIsOrgInfoQAModalOpen(false);
      } else {
        showErrorToast(response.message || "Failed to update section");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update section.");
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
        profile_id: string;
        place_url?: string;
      } = {
        profile_id: String(profileId),
      };

      if (googleMapsLink.trim()) {
        requestData.place_url = googleMapsLink.trim();
      }

      const response = await fetchOrgGoogleMaps(requestData);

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

  // Normalize to arrays for display (API may return single object or array)
  const primaryContactsList = useMemo(
    () => normalizeContactInfo(contactInfo?.primary_contact_info as any),
    [contactInfo?.primary_contact_info]
  );

  const secondaryContactsList = useMemo(
    () => normalizeContactInfo(contactInfo?.secondary_contact_info as any),
    [contactInfo?.secondary_contact_info]
  );

  const [activeTab, setActiveTab] = useState(0);

  if (loading) {
    return (
      <div className="w-full space-y-5 animate-pulse">
        {/* Header card skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-md p-5">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-xl bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-200 rounded w-48" />
              <div className="h-4 bg-gray-100 rounded w-32" />
              <div className="h-4 bg-gray-100 rounded w-64" />
            </div>
          </div>
        </div>
        {/* Tab bar skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 h-11 w-48" />
        {/* Content cards skeleton */}
        {[240, 180].map((h, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-md p-6 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-28" />
            <div className="h-3 bg-gray-100 rounded w-full" />
            <div className="h-3 bg-gray-100 rounded w-5/6" />
            <div className="h-3 bg-gray-100 rounded w-4/6" />
          </div>
        ))}
      </div>
    );
  }

  // Find the org_info/org_overview/org_information/basic_information group
  const processGroups = (groups: any[]) => {
    return groups.filter(
      (g) =>
        g.group_name === "org_info" ||
        g.group_name === "org_overview" ||
        g.group_name === "org_information" ||
        g.group_name === "basic_information"
    );
  };

  const orgInfoGroups = processGroups(qaDefinitions);
  const orgInfoGroup = orgInfoGroups.length > 0 ? orgInfoGroups[0] : null;

  if (!orgDetails) {
    return null;
  }

  const orgInitials = getInitials(orgDetails.name || "");

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={[{ title: "Manage Organization" }]} />
      <PageHeader label="Organization" title={orgDetails.name || "Organization Profile"} />
      <div className="w-full">
      {/* Profile Header Card */}
      <ProfileCard className="px-5 pt-5 pb-4 mb-5">
        <div className="flex items-start gap-[18px]">
          {/* Avatar */}
          <div className="relative flex-shrink-0 group">
            {shouldDeletePhoto ? (
              <div className="w-20 h-20 rounded-xl bg-[#133882] flex items-center justify-center text-white text-[26px] font-bold select-none">
                {orgInitials}
              </div>
            ) : logoPreviewUrl ||
              orgDetails?.profile_photo_medium_url ||
              orgDetails?.profile_photo_thumbnail_url ||
              orgDetails?.logo_url ? (
              <div className="w-20 h-20 rounded-xl overflow-hidden relative border border-gray-200">
                <ProfileImage
                  src={
                    logoPreviewUrl ||
                    orgDetails?.profile_photo_medium_url ||
                    orgDetails?.profile_photo_thumbnail_url ||
                    orgDetails?.logo_url ||
                    "/images/site_placeholder.png"
                  }
                  fallbackSrc="/images/site_placeholder.png"
                  alt={orgDetails?.name || "Organization"}
                  className={`w-full h-full object-cover transition-all duration-200 ${isUploadingLogo || isDeletingLogo
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                    }`}
                  onClick={() => {
                    if (!isUploadingLogo && !isDeletingLogo) {
                      logoFileInputRef.current?.click();
                    }
                  }}
                />
                <button
                  type="button"
                  aria-label="Change organization logo"
                  className={`absolute inset-0 rounded-xl flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${isUploadingLogo || isDeletingLogo ? "cursor-not-allowed" : "cursor-pointer"
                    }`}
                  onClick={() => {
                    if (!isUploadingLogo && !isDeletingLogo) {
                      logoFileInputRef.current?.click();
                    }
                  }}
                  disabled={isUploadingLogo || isDeletingLogo}
                >
                  <CameraOutlined className="text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isUploadingLogo && !isDeletingLogo) {
                      setIsDeleteLogoModalOpen(true);
                    }
                  }}
                  disabled={isUploadingLogo || isDeletingLogo}
                  className={`absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all duration-200 shadow-md z-10 ${isUploadingLogo || isDeletingLogo
                    ? "opacity-50 cursor-not-allowed"
                    : "opacity-90 hover:opacity-100 cursor-pointer"
                    }`}
                  title="Delete logo"
                  aria-label="Delete organization logo"
                >
                  <DeleteOutlined className="text-xs" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                aria-label="Upload organization logo"
                className={`w-20 h-20 rounded-xl bg-[#133882] flex items-center justify-center text-white text-[26px] font-bold select-none transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3395FF] focus-visible:ring-offset-2 ${isUploadingLogo || isDeletingLogo ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                  }`}
                onClick={() => {
                  if (!isUploadingLogo && !isDeletingLogo) {
                    logoFileInputRef.current?.click();
                  }
                }}
                disabled={isUploadingLogo || isDeletingLogo}
              >
                <span aria-hidden="true">{orgInitials}</span>
              </button>
            )}
            <input
              ref={logoFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoFileSelect}
              className="hidden"
              disabled={isUploadingLogo || isDeletingLogo}
              aria-hidden="true"
              tabIndex={-1}
            />
          </div>

          {/* Organization Info */}
          <SiteInfoHeader
            orgName={orgDetails?.name || ""}
            profileId={String(profileId)}
            qrCodeUrl={orgDetails?.qr_code_url || ""}
            locationLine={locationLine}
            phone={contactInfo?.phone}
            email={contactInfo?.email}
            websiteUrl={contactInfo?.website_url}
            socialProfiles={formData}
            isManagePage={true}
            viewProfileHref={`/o/${profileId}`}
            onImportFromMaps={() => setShowMapsPanel((prev) => !prev)}
            onEdit={() => setIsProfileInfoModalOpen(true)}
            onEditProfileId={() => setIsProfileIdModalOpen(true)}
            isProfilePublic={isProfilePublic}
            isProfilePublicToggling={isProfilePublicToggling}
            onToggleProfilePublic={async (newVal) => {
              // Optimistic update
              setIsProfilePublic(newVal);
              setIsProfilePublicToggling(true);
              try {
                await updateOrgInfo({
                  org_id: orgDetails?.org_id,
                  profile_id: String(profileId),
                  is_profile_visible: newVal,
                });
                showSuccessToast(
                  `Profile set to ${newVal ? "Public" : "Private"} successfully`
                );
              } catch (err: any) {
                // Revert on failure
                setIsProfilePublic(!newVal);
                showErrorToast(err?.message || "Failed to update profile visibility");
              } finally {
                setIsProfilePublicToggling(false);
              }
            }}
          />
        </div>
      </ProfileCard>

      {/* Google Maps — collapsible panel, toggled from profile header */}
      {showMapsPanel && (
        <div className="bg-white border border-secondary-200 rounded-xl overflow-hidden mb-3">
          <div className="flex items-center justify-between px-4 py-2.5 bg-secondary-50 border-b border-secondary-200">
            <div className="flex items-center gap-2">
              <Icon icon="tabler:map-pin" className="w-4 h-4 text-website-100" />
              <span className="text-sm font-medium text-website-100">Import from Google Maps</span>
            </div>
            <button
              type="button"
              onClick={() => { setShowMapsPanel(false); setGoogleMapsLink(""); setGoogleMapsLinkError(""); }}
              className="p-1.5 rounded-md text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 transition-colors"
              aria-label="Close import panel"
            >
              <Icon icon="tabler:x" className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4">
            <p className="text-sm text-secondary-500 mb-3">
              Pull your location, hours, and photos directly from your Google Maps listing.
            </p>
            <div className="flex flex-col sm:flex-row items-end gap-3 w-full">
              <div className="flex-1 w-full">
                <TextField
                  label="Google Maps Link"
                  id="google_maps_link"
                  placeholder="https://maps.app.goo.gl/....."
                  value={googleMapsLink}
                  onChange={handleGoogleMapsLinkChange}
                  error={!!googleMapsLinkError}
                  helperText={googleMapsLinkError}
                />
              </div>
              <div className={`w-full sm:w-auto flex-shrink-0 ${googleMapsLinkError ? "mb-[22px]" : ""}`}>
                <Button
                  title={"Import"}
                  variant="secondary"
                  type="button"
                  onClick={handleFetchGoogleInfo}
                  disabled={isFetchingGoogleMaps}
                  className="w-full"
                  endIcon={
                    isFetchingGoogleMaps ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Organization sections"
        className="inline-flex items-center bg-white border border-gray-200 rounded-xl p-1 h-auto w-full justify-start shadow-sm mb-6"
      >
        <button
          role="tab"
          {...a11yProps(0)}
          aria-selected={activeTab === 0}
          onClick={() => setActiveTab(0)}
          className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === 0 ? "text-blue-600 bg-blue-50 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
        >
          <Icon icon="tabler:info-circle" className="w-4 h-4" />
          About
        </button>
        {orgSites.length > 0 && (
          <button
            role="tab"
            {...a11yProps(1)}
            aria-selected={activeTab === 1}
            onClick={() => setActiveTab(1)}
            className={`inline-flex items-center gap-1.5 justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === 1 ? "text-blue-600 bg-blue-50 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
          >
            <Icon icon="tabler:building-hospital" className="w-4 h-4" />
            Sites
            <span className={`text-xs px-1.5 py-0.5 rounded-full leading-none ${activeTab === 1 ? "bg-blue-100 text-blue-600" : "bg-gray-200 text-gray-600"
              }`}>
              {orgSites.length}
            </span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      <TabPanel value={activeTab} index={0} className="flex flex-col gap-5">
        {/* Overview Section */}
        <OverviewCard
          title="Overview"
          qaData={formData}
          sitePhotos={orgPhotos}
          latitude={addressDetails.latitude}
          longitude={addressDetails.longitude}
          siteName={orgDetails?.name}
          onEdit={() => setIsOrgInfoQAModalOpen(true)}
        />

        {/* Key Contacts Section */}
        <ProfileCard>
          <div className="px-4 pt-5 pb-3 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Icon icon="tabler:users" className="w-4 h-4 text-blue-500" />
              </div>
              <h3 className="text-[14px] font-semibold text-gray-800">Key Contacts</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsKeyContactModalOpen(true)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit key contacts"
              aria-label="Edit key contacts"
            >
              <EditOutlined style={{ fontSize: "14px" }} />
            </button>
          </div>
          <div className="px-6 py-4 flex flex-col gap-3">
            {primaryContactsList
              .filter((c) => c.name || c.role || c.email || c.phone)
              .map((contact, index) => (
                <div key={`primary-${index}`} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 shadow-sm">
                  <div className="w-9 h-9 rounded-[7px] bg-[#133882] flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0">
                    {getInitials(contact.name || "?")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[#0f1a2e] truncate">
                      {contact.name || "—"}
                    </p>
                    {contact.role && (
                      <p className="text-[12px] text-[#6b7280] mt-[1px] truncate">
                        {contact.role} · Primary
                      </p>
                    )}
                  </div>
                </div>
              ))}

            {secondaryContactsList
              .filter((c) => c.name || c.role || c.email || c.phone)
              .map((contact, index) => (
                <div key={`secondary-${index}`} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 shadow-sm">
                  <div className="w-9 h-9 rounded-[7px] bg-[#133882] flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0">
                    {getInitials(contact.name || "?")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[#0f1a2e] truncate">
                      {contact.name || "—"}
                    </p>
                    {contact.role && (
                      <p className="text-[12px] text-[#6b7280] mt-[1px] truncate">
                        {contact.role} · Secondary
                      </p>
                    )}
                  </div>
                </div>
              ))}

            {primaryContactsList.filter((c) => c.name || c.role || c.email || c.phone).length === 0 &&
              secondaryContactsList.filter((c) => c.name || c.role || c.email || c.phone).length === 0 && (
                <div className="flex flex-col items-center py-6 gap-2 text-center">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-1">
                    <Icon icon="tabler:users" className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-500">No contacts added yet</p>
                  <p className="text-xs text-gray-400">Add a primary contact so coordinators and sponsors know who to reach.</p>
                  <button
                    type="button"
                    onClick={() => setIsKeyContactModalOpen(true)}
                    className="mt-2 text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors"
                  >
                    + Add contact
                  </button>
                </div>
              )}
          </div>
        </ProfileCard>
      </TabPanel>

      {orgSites.length > 0 && (
        <TabPanel value={activeTab} index={1}>
          <SitesList
            sites={orgSites}
            isLoading={isLoadingSites}
            getSiteHref={(profileId) => `/manage-sites/${profileId}`}
            linkRel="noopener noreferrer"
            onToggleVisibility={async (profileId, isVisible) => {
              await toggleOrgSiteIsPublic({
                org_id: orgDetails.org_id,
                profile_id: profileId,
                is_public: isVisible,
              });
            }}
          />
        </TabPanel>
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
      {orgDetails && (
        <ProfileInfoModal
          isOpen={isProfileInfoModalOpen}
          onClose={() => setIsProfileInfoModalOpen(false)}
          onConfirm={handleUpdateProfileInfo}
          currentData={{
            name: orgDetails?.name || "",
            address: {
              address1: addressDetails.address1 || "",
              address2: addressDetails.address2 || "",
              city: addressDetails.city || "",
              state: addressDetails.state || "",
              postal_code: addressDetails.postal_code || "",
              country: addressDetails.country || "",
              latitude: addressDetails.latitude,
              longitude: addressDetails.longitude,
            },
            contact: {
              website: contactInfo?.website_url || "",
              phone: contactInfo?.phone || "",
              email: contactInfo?.email || "",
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
          orgName={orgDetails.name}
        />
      )}

      {/* KeyContactModal - Up to 5 primary + 5 secondary contacts */}
      {orgDetails && (
        <KeyContactModal
          isOpen={isKeyContactModalOpen}
          onClose={() => setIsKeyContactModalOpen(false)}
          onConfirm={handleUpdateKeyContacts}
          currentData={{
            primary_contact_info: contactInfo?.primary_contact_info ?? null,
            secondary_contact_info: contactInfo?.secondary_contact_info ?? null,
          }}
          loading={modalLoading}
        />
      )}

      <ConfirmModal
        isOpen={isDeleteAllPhotosModalOpen}
        onClose={() => setIsDeleteAllPhotosModalOpen(false)}
        onConfirm={handleConfirmDeleteAllPhotos}
        title="Delete All Photos"
        description="Are you sure you want to delete all organization photos? This action cannot be undone."
        confirmText="Delete All"
        loading={isAllPhotosDeleting}
        confirmLoadingEndIcon={<LoadingOutlined />}
      />

      {/* Logo Crop Modal */}
      {showLogoCropModal && selectedLogoImage && (
        <PhotoCropModal
          image={selectedLogoImage}
          onCropComplete={handleLogoCropComplete}
          onCancel={handleLogoCropCancel}
          isUploading={isUploadingLogo}
        />
      )}

      {/* Delete Logo Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteLogoModalOpen}
        onClose={() => setIsDeleteLogoModalOpen(false)}
        onConfirm={handleDeleteLogo}
        title="Delete Organization Logo"
        description="Are you sure you want to delete the organization logo? This action cannot be undone."
        confirmText="Delete Logo"
        loading={isDeletingLogo}
        confirmLoadingEndIcon={<LoadingOutlined />}
      />

      {/* Overview Edit Modal with Photo Management */}
      {orgInfoGroup && (
        <OverviewEditModal
          isOpen={isOrgInfoQAModalOpen}
          onClose={() => setIsOrgInfoQAModalOpen(false)}
          onConfirm={(data) => handleUpdateQA(orgInfoGroup.group_name, data)}
          title={"Overview"}
          questions={orgInfoGroup.questions || []}
          formData={formData}
          onInputChange={handleInputChange}
          loading={modalLoading}
          photos={orgPhotos}
          maxPhotos={10}
          onUploadPhotos={async (files: File[]) => {
            if (!orgDetails?.org_id) {
              showErrorToast(
                "Organization ID is missing. Please refresh the page."
              );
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

              const photosData: Record<
                number,
                {
                  file: File;
                  title?: string;
                  description?: string;
                  is_primary?: boolean;
                }
              > = {};

              files.forEach((file, index) => {
                const photoId = availableIds[index];
                photosData[photoId] = {
                  file,
                  title: file.name || `Organization photo ${photoId}`,
                  description: `Uploaded organization photo ${photoId}`,
                  is_primary: orgPhotos.length === 0 && index === 0,
                };
              });

              const response = await uploadOrgPhotos({
                org_id: orgDetails.org_id,
                photos: photosData,
              });

              if (response?.status === "success") {
                showSuccessToast(
                  response?.message || "Photos uploaded successfully!"
                );
              } else {
                showSuccessToast("Photos uploaded successfully!");
              }

              await fetchOrgPhotos();
            } catch (error: any) {
              showErrorToast(
                error?.message || "Failed to upload organization photos."
              );
            } finally {
              setIsUploadingPhotos(false);
            }
          }}
          onDeletePhoto={handleDeletePhoto}
          onDeleteAllPhotos={async () => {
            if (!orgDetails?.org_id) {
              showErrorToast(
                "Organization ID is missing. Please refresh the page."
              );
              return;
            }
            try {
              setIsAllPhotosDeleting(true);
              await deleteAllOrgPhotos(orgDetails.org_id);
              showSuccessToast("All organization photos deleted successfully!");
              await fetchOrgPhotos();
            } catch (error: any) {
              showErrorToast(
                error?.message || "Failed to delete organization photos."
              );
            } finally {
              setIsAllPhotosDeleting(false);
            }
          }}
          isUploadingPhotos={isUploadingPhotos}
          isDeletingPhotos={isAllPhotosDeleting}
        />
      )}

      <GoogleMapsDataModal
        isOpen={isGoogleMapsModalOpen}
        onClose={() => setIsGoogleMapsModalOpen(false)}
        data={googleMapsData}
        profileId={String(profileId)}
        onSyncComplete={async () => {
          await Promise.all([fetchOrgDetails(), fetchOrgPhotos()]);
        }}
      />
      </div>
    </div>
  );
}
