"use client";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import Link from "next/link";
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
import {
  MapPin,
  UserSearch,
  HeartHandshake,
  ReceiptText,
  Users,
} from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Icon } from "@iconify/react";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import TextField from "@/components/ui/TextField";
import EditOrgNameModal from "./EditOrgNameModal";
import EditOrgAddressModal from "./EditOrgAddressModal";
import SocialProfilesModal from "./SocialProfilesModal";
import PrimaryContactModal from "./PrimaryContactModal";
import SecondaryContactModal from "./SecondaryContactModal";
import ContactDetailsModal from "./ContactDetailsModal";
import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
} from "@/app/api/org";
import {
  updateOrgContact,
  updateOrgLocation,
  updateOrgProfile,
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
import OrgInformationModal from "./OrgInformationModal";
import PhotoCropModal from "@/components/ui/profile/PhotoCropModal";
import QASectionModal from "./QASectionModal";
import GoogleMapsDataModal from "../../manage-sites/[profileId]/GoogleMapsDataModal";
import { getLocationDataGoogleMaps } from "@/app/api/manage-sites";
import { normalizeUrl } from "@/utils/index";

const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};
const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};
const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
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

const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
  useFullHeight?: boolean;
}> = ({ latitude, longitude, siteName, onEdit, useFullHeight = false }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  const validLatitude = latitude && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude && isValidLongitude(longitude) ? longitude : null;

  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    try {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [validLongitude, validLatitude],
        zoom: 12,
        attributionControl: false,
      });
      mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");
      markerRef.current = new mapboxgl.Marker({ color: "#0E82FF", scale: 1.2 })
        .setLngLat([validLongitude, validLatitude])
        .addTo(mapRef.current);
      if (siteName) {
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<h3 class="font-semibold text-sm">${siteName}</h3>`
        );
        markerRef.current.setPopup(popup);
      }
    } catch (error) {
      console.error("Error initializing map:", error);
      return;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [validLatitude, validLongitude, siteName]);

  const heightClass = useFullHeight ? "h-full" : "h-[250px]";

  if (!validLatitude || !validLongitude) {
    return (
      <div
        className={`w-full ${heightClass} bg-gray-100 rounded-lg flex items-center justify-center relative group`}
      >
        <p className="text-gray-500 text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please check latitude and longitude values"
            : "Location not available"}
        </p>
        {onEdit && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-full ${heightClass} rounded-lg overflow-hidden border border-gray-200 relative group`}
    >
      <div ref={mapContainerRef} className="w-full h-full" />
      {onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors z-10"
          title="Edit coordinates"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
    </div>
  );
};

const SiteImageSlider: React.FC<{
  siteName?: string;
  photos: Array<{ medium_url?: string; title?: string }>;
}> = ({ siteName, photos }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === photos.length - 1
          ? 0
          : prevIndex + 1
        : 0
    );
  }, [photos]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === 0
          ? photos.length - 1
          : prevIndex - 1
        : 0
    );
  }, [photos]);

  useEffect(() => {
    if (isAutoPlaying && photos && photos.length > 1) {
      intervalRef.current = setInterval(nextSlide, 4000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, nextSlide, photos]);

  if (!photos || photos.length === 0) {
    return (
      <div className="relative w-full h-full">
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      </div>
    );
  }

  const active = photos[Math.min(currentIndex, photos.length - 1)];

  return (
    <div className="relative w-full h-full group">
      <ProfileImage
        src={active?.medium_url || ""}
        alt={active?.title || siteName || "Site image"}
        fallbackSrc=""
        className="w-full h-full object-cover rounded-[8px]"
      />

      {/* Navigation Arrows */}
      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
            aria-label="Previous image"
          >
            <Icon icon="tabler:chevron-left" className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
            aria-label="Next image"
          >
            <Icon icon="tabler:chevron-right" className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Play/Pause Button */}
      {photos.length > 1 && (
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
          aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
        >
          <Icon
            icon={isAutoPlaying ? "tabler:player-pause" : "tabler:player-play"}
            className="w-4 h-4"
          />
        </button>
      )}
    </div>
  );
};

export default function InformationPage() {
  const { profileId } = useParams();
  const { user } = useAuth();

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
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isSecondaryContactModalOpen, setIsSecondaryContactModalOpen] =
    useState(false);
  const [isSocialProfilesModalOpen, setIsSocialProfilesModalOpen] =
    useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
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
      // Wait for orgDetails to be available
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
      setIsLoadingPhotos(true);
      const responseData = await listOrgPhotos({
        org_id: orgDetails.org_id,
        profile_id: String(profileId),
      });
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

  const handleSaveOrganizationInfo = async (data: {
    email?: string;
    website?: string;
    phone?: string;
  }) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      await updateOrgContact({
        org_id: orgDetails.org_id,
        email: data.email,
        website_url: data.website, // website from modal maps to website_url in API
        phone: data.phone,
      });
      // Update local state instead of refetching
      // Create a completely new contact object to ensure React detects the change
      setOrgDetails((prev: any) => {
        if (!prev) return prev;
        const updatedContact = {
          ...(prev.contact || {}),
          email: data.email !== undefined ? data.email : prev.contact?.email,
          website_url:
            data.website !== undefined
              ? data.website
              : prev.contact?.website_url,
          phone: data.phone !== undefined ? data.phone : prev.contact?.phone,
        };
        return {
          ...prev,
          contact: updatedContact,
        };
      });
      showSuccessToast("Organization information updated successfully!");
      setIsEditModalOpen(false);
    } catch (error: any) {
      showErrorToast(
        error?.message || "Failed to update organization information"
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleRenameOrg = async (newName: string) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      await updateOrgInfo({ org_id: orgDetails.org_id, name: newName.trim() });
      // Update local state instead of refetching
      setOrgDetails((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          name: newName.trim(),
        };
      });
      showSuccessToast("Organization name updated!");
      setIsRenameModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update organization name");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateAddress = async (
    addressData: Record<string, string | number>
  ) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      await updateOrgLocation({
        org_id: orgDetails.org_id,
        address1: addressData.address1 as string,
        address2: addressData.address2 as string,
        city: addressData.city as string,
        state: addressData.state as string,
        postal_code: addressData.postal_code as string,
        country: addressData.country as string,
        latitude: addressData.latitude as number,
        longitude: addressData.longitude as number,
      });
      // Update local state instead of refetching
      setOrgDetails((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          address1: addressData.address1 as string,
          address2: addressData.address2 as string,
          city: addressData.city as string,
          state: addressData.state as string,
          postal_code: addressData.postal_code as string,
          country: addressData.country as string,
          latitude: addressData.latitude as number,
          longitude: addressData.longitude as number,
        };
      });
      showSuccessToast("Organization address updated!");
      setIsAddressModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update organization address");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdatePrimaryContact = async (data: Record<string, string>) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      const primary_contact_info = {
        name: data.primary_contact_name?.trim() || "",
        role: data.primary_contact_role?.trim() || "",
        email: data.primary_contact_email?.trim() || "",
        phone: data.primary_contact_phone?.trim() || "",
      };
      await updateOrgContact({
        org_id: orgDetails.org_id,
        primary_contact_info,
      });
      // Update local state instead of refetching
      setOrgDetails((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          contact: {
            ...prev.contact,
            primary_contact_info,
          },
        };
      });
      showSuccessToast("Primary contact updated!");
      setIsPrimaryContactModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update primary contact");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateSecondaryContact = async (data: Record<string, string>) => {
    if (!orgDetails?.org_id) {
      showErrorToast("Organization ID is missing. Please refresh the page.");
      return;
    }
    try {
      setModalLoading(true);
      const secondary_contact_info = {
        name: data.secondary_contact_name?.trim() || "",
        role: data.secondary_contact_role?.trim() || "",
        email: data.secondary_contact_email?.trim() || "",
        phone: data.secondary_contact_phone?.trim() || "",
      };
      await updateOrgContact({
        org_id: orgDetails.org_id,
        secondary_contact_info,
      });
      // Update local state instead of refetching
      setOrgDetails((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          contact: {
            ...prev.contact,
            secondary_contact_info,
          },
        };
      });
      showSuccessToast("Secondary contact updated!");
      setIsSecondaryContactModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update secondary contact");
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
      const defMap = buildDefinitionMap(qaDefinitions);
      const payload: Record<string, any> = {};

      Object.entries(updatedFormData).forEach(([questionId, value]) => {
        const def = defMap[questionId];
        if (!def) return;

        // Handle social profile fields - format as string: "{'standard': '...'}"
        if (socialProfileFields.includes(questionId)) {
          const url = value as string;
          if (url && url.trim()) {
            payload[questionId] = formatSocialProfileValue(url);
          } else {
            // If empty, send empty string
            payload[questionId] = "";
          }
        } else if (def.form_field_type === "multiselect_with_other") {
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

      if (!orgDetails?.org_id) {
        showErrorToast("Organization ID is missing. Please refresh the page.");
        return;
      }

      const response = await updateOrgQA({
        org_id: orgDetails.org_id,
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
        showErrorToast(response.message || "Failed to update social profiles");
        // Don't update formData if API call failed
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update social profiles.");
      // Don't update formData if API call failed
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

      if (!orgDetails?.org_id) {
        showErrorToast("Organization ID is missing. Please refresh the page.");
        return;
      }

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

  return (
    <div className="w-full">
      {orgDetails && (
        <div className="mb-6 w-full">
          {/* Original org detail section (restored) */}
          <div className="flex flex-col lg:flex-row gap-12 px-2 mb-6">
            <div className="w-full lg:w-[35%] min-h-[250px] flex flex-col gap-4">
              {/* Organization Logo Section */}
              <MainCard className="p-6" border={true}>
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-32 h-32 group">
                    <ProfileImage
                      src={
                        shouldDeletePhoto
                          ? "/images/profile.png"
                          : logoPreviewUrl ||
                            orgDetails?.profile_photo_medium_url ||
                            orgDetails?.profile_photo_thumbnail_url ||
                            orgDetails?.logo_url ||
                            "/images/profile.png"
                      }
                      fallbackSrc="/images/profile.png"
                      alt="Organization Logo"
                      className={`w-32 h-32 rounded-full object-cover border border-gray-200 transition-all duration-200 ${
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
                      className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 rounded-full transition-opacity duration-200 ${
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
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileSelect}
                      className="hidden"
                      disabled={isUploadingLogo || isDeletingLogo}
                    />
                  </div>
                  {!shouldDeletePhoto &&
                    (logoPreviewUrl ||
                      orgDetails?.profile_photo_medium_url ||
                      orgDetails?.profile_photo_thumbnail_url ||
                      orgDetails?.logo_url) && (
                      <Button
                        title="Delete Logo"
                        variant="tertiary"
                        size="small"
                        type="button"
                        onClick={() => setIsDeleteLogoModalOpen(true)}
                        disabled={isUploadingLogo || isDeletingLogo}
                      />
                    )}
                </div>
              </MainCard>
              {isValidLatitude(orgDetails?.latitude) &&
                isValidLongitude(orgDetails?.longitude) && (
                  <SiteLocationMap
                    latitude={orgDetails?.latitude}
                    longitude={orgDetails?.longitude}
                    siteName={orgDetails?.name}
                  />
                )}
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
                      {orgDetails?.name}
                    </p>
                    <button
                      onClick={() => setIsRenameModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Edit organization name"
                    >
                      <EditOutlined
                        style={{ fontSize: "16px", color: "#4A5565" }}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {hasAddress ? (
                      <>
                        <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                          {[addressDetails.address1, addressDetails.address2]
                            .filter(Boolean)
                            .join(", ")}{" "}
                          {locationLine && `${locationLine} `}
                          {addressDetails.country || ""}
                        </p>
                        <button
                          onClick={() => setIsAddressModalOpen(true)}
                          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          title="Edit address"
                        >
                          <EditOutlined
                            style={{ fontSize: "16px", color: "#4A5565" }}
                          />
                        </button>
                      </>
                    ) : (
                      <Button
                        title="Add Address"
                        variant="tertiary"
                        size="small"
                        onClick={() => setIsAddressModalOpen(true)}
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Organization Information
                    </h2>
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors rounded-md"
                      aria-label="Edit organization information"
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
                            {contactInfo?.email &&
                            contactInfo.email !== "N/A" ? (
                              <a
                                href={`mailto:${contactInfo.email}`}
                                className="text-sm text-[#1677FF] hover:underline break-all"
                              >
                                {contactInfo.email}
                              </a>
                            ) : (
                              <span className="text-sm text-[#101828] break-all"></span>
                            )}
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
                            {contactInfo?.website_url &&
                            contactInfo.website_url !== "N/A" ? (
                              <a
                                href={normalizeUrl(contactInfo.website_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-[#1677FF] hover:underline break-all"
                              >
                                {contactInfo.website_url}
                              </a>
                            ) : (
                              <span className="text-sm text-[#101828] break-all"></span>
                            )}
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
                              {contactInfo?.phone || ""}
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Facebook
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.facebook_page_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Instagram
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.instagram_profile_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Yelp
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.yelp_business_page_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            TikTok
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.tiktok_profile_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Snapchat
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.snapchat_profile_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Twitter
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.twitter_profile_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            LinkedIn
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.linkedIn_page_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            GitHub
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.gitHub_profile_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            YouTube
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.youtube_channel_url
                              )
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
                          <span className="text-sm text-[#3E3E3E] break-all">
                            Pinterest
                          </span>
                          <a
                            href={normalizeUrl(
                              parseSocialProfileValue(
                                formData.pinterest_profile_url
                              )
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
                            {primaryContact?.name || ""}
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
                            {primaryContact?.role || ""}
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
                            {primaryContact?.email || ""}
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
                            {primaryContact?.phone || ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </MainCard>

              <MainCard className="flex flex-col p-6 mt-4" border={true}>
                <div className="flex items-center gap-2 pb-2">
                  <h2 className="text-base font-medium text-gray-800">
                    Secondary Contact
                  </h2>
                  <button
                    onClick={() => setIsSecondaryContactModalOpen(true)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit secondary contact"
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
                            {secondaryContact?.name || ""}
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
                            {secondaryContact?.role || ""}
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
                            {secondaryContact?.email || ""}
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
                            {secondaryContact?.phone || ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </MainCard>
            </div>
          </div>

          {/* Organization Photos */}
          <div className="mb-6 w-full">
            <MainCard className="p-6" border={true}>
              <div className="flex flex-col gap-2 md:flex-row justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Organization Photos
                  </h2>
                  <span className="text-sm text-gray-500">
                    ({orgPhotos.length}/10)
                  </span>
                </div>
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

              {isLoadingPhotos ? (
                <div className="flex justify-center py-8">
                  <Spin size="large" />
                </div>
              ) : orgPhotos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CameraOutlined className="text-4xl mb-2" />
                  <p>No photos uploaded yet</p>
                  <p className="text-sm">
                    Click &quot;Add Photos&quot; to upload organization photos
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                  {orgPhotos.map((photo: any) => (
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
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Modal */}
              {showPhotoUpload && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 className="text-lg font-semibold mb-4">
                      Upload Photos
                    </h3>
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
            </MainCard>
          </div>

          {/* Organization Info (QA) */}
          {orgInfoGroup && (
            <div className="mb-6 w-full">
              <MainCard className="p-6" border={true}>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {orgInfoGroup.group_label || "Organization Information"}
                  </h2>
                  <button
                    onClick={() => setIsOrgInfoQAModalOpen(true)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit organization information"
                  >
                    <EditOutlined
                      style={{ fontSize: "16px", color: "#4A5565" }}
                    />
                  </button>
                </div>
                <div className="mt-4">
                  {orgInfoGroup.questions &&
                  orgInfoGroup.questions.length > 0 ? (
                    <div className="flex flex-col gap-4">
                      {orgInfoGroup.questions.map((question: any) => {
                        const value = formData[question.question_id];
                        if (!value && value !== 0 && value !== false)
                          return null;

                        // Skip "Year Established" field
                        if (
                          question.question_id === "year_established" ||
                          question.label
                            ?.toLowerCase()
                            .includes("year established")
                        ) {
                          return null;
                        }

                        // Handle site_overview - render as HTML
                        if (question.question_id === "site_overview") {
                          return (
                            <div
                              key={question.question_id}
                              className="flex flex-col gap-1"
                            >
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
                                  __html: value || "",
                                }}
                              />
                            </div>
                          );
                        }

                        // Handle richtext fields - render HTML
                        if (question.form_field_type === "richtext") {
                          return (
                            <div
                              key={question.question_id}
                              className="flex flex-col gap-1"
                            >
                              <span className="text-sm font-medium text-gray-700">
                                {question.label}:
                              </span>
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
                                  __html: value || "",
                                }}
                              />
                            </div>
                          );
                        }

                        return (
                          <div
                            key={question.question_id}
                            className="flex flex-col gap-1"
                          >
                            <span className="text-sm font-medium text-gray-700">
                              {question.label}:
                            </span>
                            <span className="text-sm text-gray-600">
                              {Array.isArray(value)
                                ? value.join(", ")
                                : typeof value === "object" && value.standard
                                ? [
                                    ...(value.standard || []),
                                    ...(value.custom || []),
                                  ].join(", ")
                                : String(value)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No organization information available. Click "Edit" to add
                      information.
                    </p>
                  )}
                </div>
              </MainCard>
            </div>
          )}

          {/* Sites grid styled like FeaturedSites cards */}
          {isLoadingSites ||
            (orgSites.length > 0 && (
              <div className="w-full px-2">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Sites</h2>
                  <p className="text-sm text-[#3E3E3E]">
                    {!isLoadingSites && orgSites.length > 0 && (
                      <>
                        {orgSites.length} site{orgSites.length !== 1 ? "s" : ""}{" "}
                        found
                      </>
                    )}
                  </p>
                </div>

                {isLoadingSites ? (
                  <div className="flex justify-center py-8">
                    <Spin size="large" />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                    {orgSites.map((site: any) => {
                      const addressParts = [
                        site?.city,
                        site?.state,
                        site?.zip,
                      ].filter(Boolean);
                      const address = addressParts.join(", ");
                      const siteName =
                        site?.name ||
                        site?.kitsa_id ||
                        site?.profile_id ||
                        "Unknown Facility";

                      return (
                        <Link
                          key={site.id}
                          href={`/manage-sites/${site.profile_id}/information`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col cursor-pointer rounded-2xl overflow-hidden bg-white shadow-lg transition-colors hover:bg-gray-50"
                          onClick={(e) => {
                            // Allow button clicks to work
                            const target = e.target as HTMLElement;
                            if (target.closest("button")) {
                              e.preventDefault();
                              e.stopPropagation();
                            }
                          }}
                        >
                          {/* Image/Map Header */}
                          <div className="relative w-full h-32 overflow-hidden rounded-t-2xl">
                            {site?.primary_photo_url ? (
                              <div className="w-full h-full">
                                <ProfileImage
                                  src={site.primary_photo_url}
                                  alt={siteName}
                                  fallbackSrc=""
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : isValidLatitude(site?.latitude) &&
                              isValidLongitude(site?.longitude) ? (
                              <div className="w-full h-full">
                                <SiteLocationMap
                                  latitude={site.latitude}
                                  longitude={site.longitude}
                                  siteName={siteName}
                                  useFullHeight={true}
                                />
                              </div>
                            ) : (
                              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                <CameraOutlined className="text-gray-400 text-2xl" />
                              </div>
                            )}
                          </div>

                          {/* Title */}
                          <h2 className="text-sm font-bold text-secondary mx-3 mt-2 mb-2">
                            {siteName}
                          </h2>

                          {/* Address Section */}
                          {address && (
                            <div className="flex items-center text-[10px] text-gray-600 gap-2 mx-3 mb-3">
                              <div className="flex-shrink-0">
                                <MapPin size={14} color="#6b7280" />
                              </div>
                              <span>{address}</span>
                            </div>
                          )}

                          {/* Stats Section */}
                          <div className="flex flex-col gap-2 px-2 pb-4">
                            <div className="flex items-center pb-1.5 border-b border-secondary-50">
                              <div className="w-6 flex items-center justify-center mr-3">
                                <UserSearch size={16} color="#4299e1" />
                              </div>
                              <div className="flex-1 text-xs font-medium text-gray-600">
                                Currently Recruiting
                              </div>
                              <div className="text-xs font-medium text-gray-600 text-right">
                                {site?.statistics?.recruiting_trials_count ?? 0}
                              </div>
                            </div>

                            <div className="flex items-center pb-1.5 border-b border-secondary-50">
                              <div className="w-6 flex items-center justify-center mr-3">
                                <HeartHandshake size={16} color="#4299e1" />
                              </div>
                              <div className="flex-1 text-xs font-medium text-gray-600">
                                Sponsor Relationships
                              </div>
                              <div className="text-xs font-medium text-gray-600 text-right">
                                {site?.statistics?.unique_sponsors_count ?? 0}
                              </div>
                            </div>

                            <div className="flex items-center pb-1.5 border-b border-secondary-50">
                              <div className="w-6 flex items-center justify-center mr-3">
                                <ReceiptText size={16} color="#4299e1" />
                              </div>
                              <div className="flex-1 text-xs font-medium text-gray-600">
                                Conditions
                              </div>
                              <div className="text-xs font-medium text-gray-600 text-right">
                                {site?.statistics?.unique_conditions_count ?? 0}
                              </div>
                            </div>

                            <div className="flex items-center pb-1.5 border-b border-secondary-50">
                              <div className="w-6 flex items-center justify-center mr-3">
                                <Users size={16} color="#4299e1" />
                              </div>
                              <div className="flex-1 text-xs font-medium text-gray-600">
                                Total Trials
                              </div>
                              <div className="text-xs font-medium text-gray-600 text-right">
                                {site?.statistics?.total_trials_count ?? 0}
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
        </div>
      )}

      {orgDetails && (
        <EditOrgNameModal
          isOpen={isRenameModalOpen}
          onClose={() => setIsRenameModalOpen(false)}
          currentName={orgDetails?.name || ""}
          loading={modalLoading}
          onConfirm={handleRenameOrg}
        />
      )}

      {orgDetails && (
        <EditOrgAddressModal
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
          loading={modalLoading}
          currentAddress={{
            address1: addressDetails.address1 || "",
            address2: addressDetails.address2 || "",
            city: addressDetails.city || "",
            state: addressDetails.state || "",
            postal_code: addressDetails.postal_code || "",
            country: addressDetails.country || "",
            latitude: addressDetails.latitude,
            longitude: addressDetails.longitude,
          }}
          onConfirm={handleUpdateAddress}
          orgName={orgDetails.name}
        />
      )}

      {orgDetails && (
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
      )}

      {orgDetails && (
        <PrimaryContactModal
          isOpen={isPrimaryContactModalOpen}
          onClose={() => setIsPrimaryContactModalOpen(false)}
          onConfirm={handleUpdatePrimaryContact}
          currentData={{
            primary_contact_info: primaryContact,
          }}
          loading={modalLoading}
        />
      )}

      {orgDetails && (
        <SecondaryContactModal
          isOpen={isSecondaryContactModalOpen}
          onClose={() => setIsSecondaryContactModalOpen(false)}
          onConfirm={handleUpdateSecondaryContact}
          currentData={{
            secondary_contact_info: secondaryContact,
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

      {/* Contact Details Modal */}
      <ContactDetailsModal
        member={selectedMember}
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          setSelectedMember(null);
        }}
      />

      {/* Edit Organization Information Modal */}
      <OrgInformationModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        currentData={{
          email: contactInfo?.email || "",
          website: contactInfo?.website_url || "",
          phone: contactInfo?.phone || "",
        }}
        onConfirm={handleSaveOrganizationInfo}
        loading={modalLoading}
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
          title={orgInfoGroup.group_label || "Edit Organization Information"}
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
