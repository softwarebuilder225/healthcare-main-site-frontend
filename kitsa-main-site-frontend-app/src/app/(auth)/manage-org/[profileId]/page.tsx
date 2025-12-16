"use client";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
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
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ProfileInfoModal from "@/components/ui/manage/org/ProfileInfoModal";
import KeyContactModal from "@/components/ui/manage/org/KeyContactModal";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
import SitesList from "@/components/ui/manage/org/SitesList";
import QASectionModal from "@/components/ui/manage/org/QASectionModal";
import ContactInfo from "@/components/ui/ContactInfo";

import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
} from "@/app/api/org";
import {
  updateOrgContact,
  updateOrgLocation,
  updateOrgInfo,
  getOrgQADefinitions,
  updateOrgQA,
  uploadOrgPhotos,
  listOrgPhotos,
  deleteOrgPhoto,
  deleteAllOrgPhotos,
  uploadOrgProfilePhoto,
  deleteOrgProfilePhoto,
} from "@/app/api/manage-orgs";
import PhotoCropModal from "@/components/ui/profile/PhotoCropModal";
import GoogleMapsDataModal from "@/components/ui/manage/site/GoogleMapsDataModal";
import { getLocationDataGoogleMaps } from "@/app/api/manage-sites";
import {
  parseSocialProfileValue,
  formatSocialProfileValue,
  getInitials,
} from "@/utils/index";

export default function InformationPage() {
  const { profileId } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [isProfileInfoModalOpen, setIsProfileInfoModalOpen] = useState(false);
  const [isKeyContactModalOpen, setIsKeyContactModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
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
      const responseData = await getOrgDetailInfo(String(profileId));
      if (responseData.status === "success") {
        const details = responseData.data;
        setOrgDetails(details);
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
      const responseData = await listOrgPhotos({
        profile_id: String(profileId),
      });
      if (responseData?.status === "success") {
        setOrgPhotos(responseData?.data?.photos || []);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to fetch organization photos");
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
          email: updates.contact.email,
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

      showSuccessToast("Profile information updated!");
      setIsProfileInfoModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile information");
    } finally {
      setModalLoading(false);
    }
  };

  // Combined handler for KeyContactModal
  const handleUpdateKeyContacts = async (updates: {
    primary?: {
      primary_contact_name?: string;
      primary_contact_role?: string;
      primary_contact_email?: string;
      primary_contact_phone?: string;
    };
    secondary?: {
      secondary_contact_name?: string;
      secondary_contact_role?: string;
      secondary_contact_email?: string;
      secondary_contact_phone?: string;
    };
  }) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);

      const contactUpdates: {
        primary_contact_info?: {
          name: string;
          role: string;
          email: string;
          phone: string;
        };
        secondary_contact_info?: {
          name: string;
          role: string;
          email: string;
          phone: string;
        };
      } = {};

      // Prepare primary contact update if changed
      if (updates.primary) {
        contactUpdates.primary_contact_info = {
          name: updates.primary.primary_contact_name?.trim() || "",
          role: updates.primary.primary_contact_role?.trim() || "",
          email: updates.primary.primary_contact_email?.trim() || "",
          phone: updates.primary.primary_contact_phone?.trim() || "",
        };
      }

      // Prepare secondary contact update if changed
      if (updates.secondary) {
        contactUpdates.secondary_contact_info = {
          name: updates.secondary.secondary_contact_name?.trim() || "",
          role: updates.secondary.secondary_contact_role?.trim() || "",
          email: updates.secondary.secondary_contact_email?.trim() || "",
          phone: updates.secondary.secondary_contact_phone?.trim() || "",
        };
      }

      // Update both contacts in a single API call
      if (Object.keys(contactUpdates).length > 0) {
        await updateOrgContact({
          org_id: orgDetails.org_id,
          ...contactUpdates,
        });

        // Update state with both contacts at once
        setOrgDetails((prev: any) => ({
          ...prev,
          contact: {
            ...prev.contact,
            ...contactUpdates,
          },
        }));
      }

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

    setShowLogoCropModal(false);
    setSelectedLogoImage(null);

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
      setLogoPreviewUrl("/images/profile.png");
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

      const photosData: Record<
        number,
        {
          file: File;
          title?: string;
          description?: string;
          is_primary?: boolean;
        }
      > = {};

      selectedFiles.forEach((file, index) => {
        const photoId = availableIds[index];
        photosData[photoId] = {
          file,
          title: file.name || `Organization photo ${photoId}`,
          description: `Uploaded organization photo ${photoId}`,
          is_primary: orgPhotos.length === 0 && index === 0,
        };
      });

      if (!orgDetails?.org_id) {
        showErrorToast("Organization ID is missing. Please refresh the page.");
        return;
      }

      const response = await uploadOrgPhotos({
        org_id: orgDetails.org_id,
        photos: photosData,
      });

      if (response?.status === "success") {
        showSuccessToast(response?.message || "Photos uploaded successfully!");
      } else {
        showSuccessToast("Photos uploaded successfully!");
      }

      setSelectedFiles([]);
      setShowPhotoUpload(false);
      await fetchOrgPhotos();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to upload organization photos.");
    } finally {
      setIsUploadingPhotos(false);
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

  const [activeTab, setActiveTab] = useState<"about" | "sites">("about");

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Spin size="large" />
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
            <div className="relative w-24 h-24 group">
              {shouldDeletePhoto ? (
                <div
                  className={`relative w-24 h-24 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center shadow-md`}
                >
                  <span className="text-2xl font-display font-bold text-[#1677FF]">
                    {orgInitials}
                  </span>
                </div>
              ) : logoPreviewUrl ||
                orgDetails?.profile_photo_medium_url ||
                orgDetails?.profile_photo_thumbnail_url ||
                orgDetails?.logo_url ? (
                <div className="w-24 h-24 rounded-lg overflow-hidden relative">
                  <ProfileImage
                    src={
                      logoPreviewUrl ||
                      orgDetails?.profile_photo_medium_url ||
                      orgDetails?.profile_photo_thumbnail_url ||
                      orgDetails?.logo_url ||
                      "/images/profile.png"
                    }
                    fallbackSrc="/images/profile.png"
                    alt={orgDetails?.name || "Organization"}
                    className={`w-full h-full object-cover transition-all duration-200 ${
                      isUploadingLogo || isDeletingLogo
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!isUploadingLogo && !isDeletingLogo) {
                        logoFileInputRef.current?.click();
                      }
                    }}
                  />
                  <div
                    className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-opacity duration-200 ${
                      isUploadingLogo || isDeletingLogo
                        ? "cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!isUploadingLogo && !isDeletingLogo) {
                        logoFileInputRef.current?.click();
                      }
                    }}
                  >
                    <CameraOutlined className="text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-lg relative">
                  <div
                    className={`w-full h-full rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center shadow-md transition-all duration-200 ${
                      isUploadingLogo || isDeletingLogo
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!isUploadingLogo && !isDeletingLogo) {
                        logoFileInputRef.current?.click();
                      }
                    }}
                  >
                    <span className="text-2xl font-display font-bold text-[#1677FF]">
                      {orgInitials}
                    </span>
                  </div>
                  <div
                    className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-opacity duration-200 rounded-lg ${
                      isUploadingLogo || isDeletingLogo
                        ? "cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!isUploadingLogo && !isDeletingLogo) {
                        logoFileInputRef.current?.click();
                      }
                    }}
                  >
                    <CameraOutlined className="text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              )}
              <input
                ref={logoFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoFileSelect}
                className="hidden"
                disabled={isUploadingLogo || isDeletingLogo}
              />
            </div>
          </div>

          {/* Right: Organization Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-semibold text-gray-800">
                    {orgDetails?.name}
                  </h1>
                  <Button
                    variant="quaternary"
                    size="small"
                    title="View Profile"
                    onClick={() => {
                      window.open(`/o/${profileId}`, "_blank");
                    }}
                    className="whitespace-nowrap shadow-none"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-1">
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
              {contactInfo?.phone && (
                <ContactInfo
                  icon={<PhoneOutlined className="text-[#4A5565]" />}
                  value={contactInfo.phone}
                  linkType="tel"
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
          onClick={() => setActiveTab("about")}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "about"
              ? "text-gray-900 bg-gray-100"
              : "text-gray-500"
          }`}
        >
          About
        </button>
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

      {/* Tab Content */}
      {activeTab === "about" && (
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
                onClick={() => setIsOrgInfoQAModalOpen(true)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Edit overview"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
            </div>

            {/* Basic Information */}
            {orgInfoGroup && formData.site_overview && (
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

            {/* Organization Photos Gallery */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-gray-800">
                  Organization Photos ({orgPhotos.length}/10)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="file"
                    id="org-photo-upload"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={orgPhotos.length >= 10}
                    className="hidden"
                  />
                  <label
                    htmlFor="org-photo-upload"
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
                        fallbackSrc="/images/profile.png"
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

          {/* Key Contacts Section */}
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
                  Key Contacts
                </h2>
              </div>
              <button
                onClick={() => setIsKeyContactModalOpen(true)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Edit key contacts"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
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

              {!primaryContact?.name && !secondaryContact?.name && (
                <p className="text-sm text-gray-500">
                  No contacts added yet. Click "Edit" to add contacts.
                </p>
              )}
            </div>
          </MainCard>
        </div>
      )}

      {orgSites.length > 0 && activeTab === "sites" && (
        <div>
          <SitesList
            sites={orgSites}
            isLoading={isLoadingSites}
            getSiteHref={(profileId) => `/manage-sites/${profileId}`}
            linkTarget="_blank"
            linkRel="noopener noreferrer"
            onToggleVisibility={async (profileId, isVisible) => {
              // Placeholder API call - to be replaced with actual API
              // await updateOrgSiteVisibility({ org_id: orgDetails.org_id, profile_id: profileId, is_visible: isVisible });
              console.log(
                "Update site visibility - Placeholder:",
                profileId,
                isVisible
              );
            }}
          />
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
            <p className="text-xs text-gray-500 mt-3">
              Uploaded files will be saved to the organization gallery.
            </p>
          </div>
        </div>
      )}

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

      {/* KeyContactModal - Combined modal for primary and secondary contacts */}
      {orgDetails && (
        <KeyContactModal
          isOpen={isKeyContactModalOpen}
          onClose={() => setIsKeyContactModalOpen(false)}
          onConfirm={handleUpdateKeyContacts}
          currentData={{
            primary_contact_info: contactInfo?.primary_contact_info || {},
            secondary_contact_info: contactInfo?.secondary_contact_info || {},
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

      {/* QA Section Modal for Organization Info */}
      {orgInfoGroup && (
        <QASectionModal
          isOpen={isOrgInfoQAModalOpen}
          onClose={() => setIsOrgInfoQAModalOpen(false)}
          onConfirm={(data) => handleUpdateQA(orgInfoGroup.group_name, data)}
          title={"Overview"}
          questions={orgInfoGroup.questions || []}
          formData={formData}
          onInputChange={handleInputChange}
          loading={modalLoading}
        />
      )}

      <GoogleMapsDataModal
        isOpen={isGoogleMapsModalOpen}
        onClose={() => setIsGoogleMapsModalOpen(false)}
        data={googleMapsData}
        profileId={String(profileId)}
      />
    </div>
  );
}
