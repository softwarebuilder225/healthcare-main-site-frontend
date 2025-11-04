"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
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
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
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

import { EditSiteNameModal } from "../EditSiteNameModal";
import { EditSiteLocationModal } from "../EditSiteLocationModal";
import { EditSiteCoordsModal } from "../EditSiteCoordsModal";
import SiteInformationModal from "../SiteInformationModal";
import PrimaryContactModal from "../PrimaryContactModal";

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

const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
}> = ({ latitude, longitude, siteName, onEdit }) => {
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

  if (!validLatitude || !validLongitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center relative group">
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
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200 relative group">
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

// Simple image slider for Google Maps photos
const SiteImageSlider: React.FC<{
  siteName?: string;
  photos: Array<{ photo_url?: string; photo_url_large?: string }>;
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
  const imageUrl = active?.photo_url_large || active?.photo_url || "";

  return (
    <div className="relative w-full h-full group">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={siteName || "Site image"}
          className="w-full h-full object-cover rounded-[8px]"
        />
      ) : (
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      )}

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

      {/* Dots indicator */}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? "bg-white" : "bg-white/50"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Google Maps Data Modal Component
const GoogleMapsDataModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  data: any;
}> = ({ isOpen, onClose, data }) => {
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [thumbnailStartIndex, setThumbnailStartIndex] = useState(0);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Reset selections when modal opens with new data
  useEffect(() => {
    if (isOpen) {
      setSelectedPhotos(new Set());
      setThumbnailStartIndex(0);
    }
  }, [isOpen, data]);

  if (!isOpen || !data || Object.keys(data).length === 0) return null;

  const photos = data.photos_sample || [];
  const workingHours = data.working_hours || {};
  const about = data.about || {};
  const aboutDetails = about.details || {};

  // Format rating
  const rating = data.rating;
  const reviewCount = data.review_count || 0;

  // Handle photo selection
  const togglePhotoSelection = (photoId: string) => {
    setSelectedPhotos((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(photoId)) {
        newSet.delete(photoId);
      } else {
        newSet.add(photoId);
      }
      return newSet;
    });
  };

  // Handle thumbnail navigation
  const handleThumbnailPrev = () => {
    setThumbnailStartIndex((prev) => Math.max(0, prev - 1));
  };

  const handleThumbnailNext = () => {
    const maxStart = Math.max(0, photos.length - 5);
    setThumbnailStartIndex((prev) => Math.min(maxStart, prev + 1));
  };

  // Get visible thumbnails (5 at a time)
  const visibleThumbnails = photos.slice(
    thumbnailStartIndex,
    thumbnailStartIndex + 5
  );
  const canGoPrev = thumbnailStartIndex > 0;
  const canGoNext = thumbnailStartIndex + 5 < photos.length;

  // Handle import
  const handleImport = () => {
    if (selectedPhotos.size === 0) {
      showErrorToast("Please select at least one photo to import");
      return;
    }
    // TODO: Implement import functionality
    showSuccessToast(`Importing ${selectedPhotos.size} photo(s)...`);
    console.log("Selected photos:", Array.from(selectedPhotos));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-y-auto bg-black bg-opacity-40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-full max-w-2xl bg-white rounded-lg shadow-lg my-8 mx-4 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800">
            Google Maps Information
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <Icon icon="tabler:x" className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Main Photo Slider */}
          {photos.length > 0 && (
            <>
              <div className="w-full" style={{ height: "300px" }}>
                <SiteImageSlider siteName={data.name} photos={photos} />
              </div>

              {/* Thumbnail Slider */}
              <div className="w-full">
                <div className="relative">
                  {/* Navigation Buttons */}
                  {photos.length > 5 && (
                    <>
                      <button
                        onClick={handleThumbnailPrev}
                        disabled={!canGoPrev}
                        className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg transition-all ${
                          canGoPrev
                            ? "hover:bg-gray-50 cursor-pointer"
                            : "opacity-50 cursor-not-allowed"
                        }`}
                        aria-label="Previous thumbnails"
                      >
                        <Icon
                          icon="tabler:chevron-left"
                          className="w-5 h-5 text-gray-700"
                        />
                      </button>
                      <button
                        onClick={handleThumbnailNext}
                        disabled={!canGoNext}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg transition-all ${
                          canGoNext
                            ? "hover:bg-gray-50 cursor-pointer"
                            : "opacity-50 cursor-not-allowed"
                        }`}
                        aria-label="Next thumbnails"
                      >
                        <Icon
                          icon="tabler:chevron-right"
                          className="w-5 h-5 text-gray-700"
                        />
                      </button>
                    </>
                  )}

                  {/* Thumbnail Grid */}
                  <div className="grid grid-cols-5 gap-2 px-8">
                    {visibleThumbnails.map((photo: any, index: number) => {
                      const photoId =
                        photo.photo_id ||
                        `photo-${thumbnailStartIndex + index}`;
                      const isSelected = selectedPhotos.has(photoId);
                      const imageUrl =
                        photo.photo_url_large || photo.photo_url || "";

                      return (
                        <div
                          key={photoId}
                          className="relative group cursor-pointer"
                          onClick={() => togglePhotoSelection(photoId)}
                        >
                          <div className="aspect-square rounded-lg overflow-hidden border-2 border-transparent group-hover:border-blue-500 transition-all">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={`Thumbnail ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200" />
                            )}
                          </div>
                          {/* Checkmark Circle */}
                          <div
                            className={`absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-blue-600 opacity-100"
                                : "bg-white/90 border-2 border-gray-400 opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {isSelected && (
                              <Icon
                                icon="tabler:check"
                                className="w-4 h-4 text-white"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Import Button */}
                <div className="flex justify-center mt-4">
                  <Button
                    title={
                      selectedPhotos.size > 0
                        ? `Import ${selectedPhotos.size} Photo${
                            selectedPhotos.size > 1 ? "s" : ""
                          }`
                        : "Import"
                    }
                    variant="primary"
                    onClick={handleImport}
                    disabled={selectedPhotos.size === 0}
                  />
                </div>
              </div>
            </>
          )}

          {/* Map and Contact Info Layout */}
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Left Side - Map */}
            <div className="w-full sm:w-[45%] min-h-[250px]">
              <SiteLocationMap
                latitude={data.latitude}
                longitude={data.longitude}
                siteName={data.name}
              />
            </div>

            {/* Right Side - Address, Website, Phone */}
            <div className="w-full sm:w-[55%] flex flex-col gap-4">
              {/* Business Name */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {data.name || "N/A"}
                </h2>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3">
                <Icon
                  icon="material-symbols:location-on"
                  className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0"
                />
                <div className="flex-1">
                  <p className="text-sm text-gray-800">
                    {data.full_address || data.address || "N/A"}
                  </p>
                </div>
              </div>

              {/* Website */}
              {data.website && (
                <div className="flex items-start gap-3">
                  <Icon
                    icon="material-symbols:language"
                    className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0"
                  />
                  <div className="flex-1">
                    <a
                      href={
                        data.website.startsWith("http")
                          ? data.website
                          : `https://${data.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline break-all"
                    >
                      {data.website}
                    </a>
                  </div>
                </div>
              )}

              {/* Phone Number */}
              {data.phone_number && (
                <div className="flex items-start gap-3">
                  <PhoneOutlined className="text-gray-600 flex-shrink-0" />
                  <div className="flex-1">
                    <a
                      href={`tel:${data.phone_number}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {data.phone_number}
                    </a>
                  </div>
                </div>
              )}

              {/* Contact Information */}
              {data.emails_and_contacts && (
                <>
                  {data.emails_and_contacts.emails &&
                    data.emails_and_contacts.emails.length > 0 && (
                      <div className="flex items-start gap-3">
                        <MailOutlined className="text-gray-600" />
                        <div className="flex flex-wrap gap-2">
                          {data.emails_and_contacts.emails.map(
                            (email: string, index: number) => (
                              <a
                                key={index}
                                href={`mailto:${email}`}
                                className="text-sm text-blue-600 hover:underline"
                              >
                                {email}
                              </a>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  {data.emails_and_contacts.phone_numbers &&
                    data.emails_and_contacts.phone_numbers.length > 0 && (
                      <div className="flex items-start gap-3">
                        <PhoneOutlined className="text-gray-600" />
                        <div className="flex flex-wrap gap-2">
                          {data.emails_and_contacts.phone_numbers.map(
                            (phone: string, index: number) => (
                              <a
                                key={index}
                                href={`tel:${phone}`}
                                className="text-sm text-blue-600 hover:underline"
                              >
                                {phone}
                              </a>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Social Media Links */}
                  {(() => {
                    const socialLinks = [
                      {
                        key: "facebook",
                        icon: "mdi:facebook",
                        label: "Facebook",
                      },
                      {
                        key: "instagram",
                        icon: "mdi:instagram",
                        label: "Instagram",
                      },
                      {
                        key: "twitter",
                        icon: "mdi:twitter",
                        label: "Twitter",
                      },
                      {
                        key: "linkedin",
                        icon: "mdi:linkedin",
                        label: "LinkedIn",
                      },
                      {
                        key: "youtube",
                        icon: "mdi:youtube",
                        label: "YouTube",
                      },
                      { key: "tiktok", icon: "mdi:tiktok", label: "TikTok" },
                      { key: "yelp", icon: "mdi:yelp", label: "Yelp" },
                      {
                        key: "snapchat",
                        icon: "mdi:snapchat",
                        label: "Snapchat",
                      },
                      { key: "github", icon: "mdi:github", label: "GitHub" },
                      {
                        key: "pinterest",
                        icon: "mdi:pinterest",
                        label: "Pinterest",
                      },
                    ];

                    const availableSocialLinks = socialLinks.filter(
                      (social) =>
                        data.emails_and_contacts[social.key] &&
                        data.emails_and_contacts[social.key] !== null
                    );

                    if (availableSocialLinks.length > 0) {
                      return (
                        <div className="flex items-start gap-3">
                          <div className="flex flex-wrap gap-3">
                            {availableSocialLinks.map((social) => (
                              <a
                                key={social.key}
                                href={data.emails_and_contacts[social.key]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-sm text-[#007BFF] hover:text-[#16C0A5] hover:underline transition-colors"
                                title={social.label}
                              >
                                <Icon icon={social.icon} className="w-5 h-5" />
                                <span>{social.label}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </>
              )}
            </div>
          </div>

          {/* About Section */}
          {(about.summary || Object.keys(aboutDetails).length > 0) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                About
              </h3>
              {about.summary && (
                <p className="text-sm text-gray-700 mb-4">{about.summary}</p>
              )}
              {Object.keys(aboutDetails).length > 0 && (
                <div className="space-y-4">
                  {Object.entries(aboutDetails).map(
                    ([category, items]: [string, any]) => (
                      <div key={category}>
                        <h4 className="text-sm font-semibold text-gray-800 mb-2">
                          {category}
                        </h4>
                        {typeof items === "object" && items !== null ? (
                          <div className="space-y-1 ml-4">
                            {Object.entries(items).map(
                              ([key, value]: [string, any]) => (
                                <div
                                  key={key}
                                  className="flex items-center gap-2 text-sm text-gray-700"
                                >
                                  {value === true && (
                                    <>
                                      <Icon
                                        icon="material-symbols:check-circle"
                                        className="w-4 h-4 text-green-600"
                                      />
                                      <span>{key}</span>
                                    </>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-700 ml-4">
                            {String(items)}
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {/* Subtypes */}
          {data.subtypes && data.subtypes.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Type</h3>
              <div className="flex flex-wrap gap-2">
                {data.subtypes.map((subtype: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                  >
                    {subtype}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white flex justify-end p-4 border-t border-gray-200 gap-2">
          <Button title="Confirm" variant="secondary" onClick={onClose} />
          <Button title="Close" variant="primary" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};

export default function InformationPage() {
  const { profileId } = useParams();
  const { user } = useAuth();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const [loading, setLoading] = useState(false);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCoordinatesModalOpen, setIsCoordinatesModalOpen] = useState(false);
  const [isSiteInfoModalOpen, setIsSiteInfoModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);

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
        showErrorToast(err?.message || "Failed to fetch site details.");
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

  const fetchSiteQA = async () => {
    const responseData = await getSiteDetailQA({
      profile_id: String(profileId),
    });
    if (responseData.status === "success" && responseData.data?.groups) {
      const formDataFromAPI: Record<string, any> = {};
      Object.entries(responseData.data.groups).forEach(
        ([, groupData]: [string, any]) => {
          Object.entries(groupData).forEach(
            ([questionId, value]: [string, any]) => {
              if (value !== null && value !== undefined) {
                if (typeof value === "object" && value.standard !== undefined) {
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
      showErrorToast(err?.message || "Failed to fetch site photos.");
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
        showErrorToast(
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
        showErrorToast(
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
        showErrorToast(response.message || "Failed to upload photos");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to upload photos");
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
        showErrorToast(response.message || "Failed to delete photo");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete photo");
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
        showErrorToast(response.message || "Failed to delete photos");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete photos");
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

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const answersPayload = buildPayloadFromFormData();
      const response = await updateSiteQA(Number(siteDetails?.site_id), {
        answers: answersPayload,
      });
      if (response.status === "success") {
        showSuccessToast("Site Q&A information updated successfully");
      } else {
        showErrorToast(response.message || "Failed to update site Q&A");
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update site Q&A");
    } finally {
      setIsSubmitting(false);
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
      showErrorToast(err?.message || "Failed to submit sites for rename");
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
      showErrorToast(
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
      showErrorToast(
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
      showErrorToast(error?.message || "Failed to update site information.");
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
      showErrorToast(error?.message || "Failed to update primary contact.");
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
        const data = Array.isArray(response?.data?.data)
          ? response.data.data[0]
          : response?.data?.data || response?.data || {};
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

        return (
          <div key={question_id} className="mb-4 w-full">
            <label className="block text-sm text-link-100 mb-1">{label}</label>
            <div className="flex gap-3 flex-col xl:flex-row">
              <div className="flex-1">
                <Autocomplete
                  isMulti={true}
                  options={standardOptions}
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

  const renderGroup = (group: any) => {
    const { group_name, questions } = group;
    if (group_name === "therapeautic_experience") return null;

    const groupedQuestions = questions.reduce((acc: any, question: any) => {
      const cat = question.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(question);
      return acc;
    }, {});

    return Object.entries(groupedQuestions).map(
      ([categoryName, categoryQuestions]: [string, any]) => (
        <div
          key={`${group_name}-${categoryName}`}
          className="rounded-[12px] bg-white p-4 relative border border-solid border-[#DDDDDD]"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {categoryName}
          </h3>
          <div className="lg:flex lg:flex-wrap">
            {categoryQuestions.map((question: any) =>
              renderFormField(question)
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
    const excludedGroups = [...capabilityGroups, ...infrastructureGroups];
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

    return [
      ...otherGroups,
      combinedCapabilityGroup,
      combinedInfrastructureGroup,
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
        <div className="flex justify-end items-center mt-6">
          <Button
            title="Save Changes"
            variant="secondary"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6"
            endIcon={
              isSubmitting ? <Spin size="small" color="white" /> : undefined
            }
          />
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
      />
    </div>
  );
}
