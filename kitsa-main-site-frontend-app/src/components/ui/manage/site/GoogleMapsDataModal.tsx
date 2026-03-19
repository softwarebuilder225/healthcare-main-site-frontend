"use client";
import React, { useEffect, useState } from "react";
import { PhoneOutlined, MailOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import Spin from "@/components/ui/Spin";
import { syncSitesGoogleMaps } from "@/app/api/profiles/common/google_maps/sync";

interface GoogleMapsDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  profileId?: string;
  existingPhotos?: any[];
  maxPhotos?: number;
  onSyncComplete?: () => void | Promise<void>;
}

const GoogleMapsDataModal: React.FC<GoogleMapsDataModalProps> = ({
  isOpen,
  onClose,
  data,
  profileId,
  existingPhotos = [],
  maxPhotos = 10,
  onSyncComplete,
}) => {
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [isSyncing, setIsSyncing] = useState(false);

  const availableSlots = Math.max(0, maxPhotos - existingPhotos.length);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleEscKey);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Reset selections when modal opens with new data
  useEffect(() => {
    if (isOpen && data) {
      const photos = data.photos_sample || [];
      const slots = Math.max(0, maxPhotos - existingPhotos.length);
      // Select up to availableSlots photos by default
      const photosToSelect = photos.slice(0, slots);
      const defaultSelection = new Set<string>(
        photosToSelect.map(
          (photo: any, index: number) => photo.photo_id || `photo-${index}`
        )
      );
      setSelectedPhotos(defaultSelection);
    }
  }, [isOpen, data, existingPhotos.length, maxPhotos]);

  // Don't render if modal is not open, but always clean up body overflow
  if (!isOpen) return null;

  // If no data, show empty state but still render modal
  if (!data || Object.keys(data).length === 0) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-y-auto bg-black bg-opacity-40"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="relative flex flex-col w-full max-w-2xl bg-white rounded-lg shadow-lg my-8 mx-4 max-h-[90vh] overflow-y-auto">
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
          <div className="p-6">
            <p className="text-gray-600">No data available to display.</p>
          </div>
          <div className="sticky bottom-0 bg-white flex justify-end p-4 border-t border-gray-200 gap-2">
            <Button title="Close" variant="primary" onClick={onClose} />
          </div>
        </div>
      </div>
    );
  }

  const photos = data.photos_sample || [];
  const about = data.about || {};
  const aboutDetails = about.details || {};

  // Handle photo selection — cap at availableSlots
  const togglePhotoSelection = (photoId: string) => {
    setSelectedPhotos((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(photoId)) {
        newSet.delete(photoId);
      } else {
        if (newSet.size < availableSlots) {
          newSet.add(photoId);
        }
        // silently ignore clicks when at capacity
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    const allIds = photos
      .slice(0, availableSlots)
      .map((photo: any, index: number) => photo.photo_id || `photo-${index}`);
    setSelectedPhotos(new Set<string>(allIds));
  };

  const handleDeselectAll = () => {
    setSelectedPhotos(new Set());
  };

  // Handle confirm
  const handleConfirm = async () => {
    const profile_id = profileId || data.profile_id || "";
    const place_id = data.place_id || "";

    if (!profile_id || !place_id) {
      console.error("Missing required information (profile_id or place_id)");
      return;
    }

    setIsSyncing(true);

    try {
      // Get photo IDs - empty array if no photos selected
      const photo_ids =
        selectedPhotos.size > 0 ? Array.from(selectedPhotos) : [];

      await syncSitesGoogleMaps({
        place_id,
        profile_id,
        photo_ids,
      });

      showSuccessToast("Successfully synced Google Maps data to site");

      // Refresh the main page data if callback is provided
      if (onSyncComplete) {
        await onSyncComplete();
      }

      onClose();
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to sync Google Maps data";
      console.error(errorMessage);
    } finally {
      setIsSyncing(false);
    }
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
          {/* Existing Photos */}
          {existingPhotos.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-gray-800">
                  Current Site Photos
                </h3>
                <span className="text-xs text-gray-500">
                  {existingPhotos.length} / {maxPhotos} slots used
                </span>
              </div>
              {availableSlots === 0 ? (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 mb-2">
                  <Icon icon="tabler:alert-triangle" className="w-4 h-4 flex-shrink-0" />
                  <span>
                    You've reached the {maxPhotos}-photo limit. Delete existing photos first to make room for Google Maps photos.
                  </span>
                </div>
              ) : (
                <p className="text-xs text-gray-500 mb-2">
                  {availableSlots} slot{availableSlots !== 1 ? "s" : ""} available — you can import up to {availableSlots} photo{availableSlots !== 1 ? "s" : ""} from Google Maps.
                </p>
              )}
              <div className="grid grid-cols-4 gap-2">
                {existingPhotos.map((photo: any, index: number) => {
                  // Use the corresponding Google Maps photo URL for display
                  const googlePhoto = photos[index];
                  const imageUrl =
                    googlePhoto?.photo_url_large ||
                    googlePhoto?.photo_url ||
                    photo.url ||
                    photo.medium_url ||
                    photo.thumbnail_url ||
                    "";
                  return (
                    <div
                      key={photo.id || index}
                      className="relative rounded-lg overflow-hidden border border-gray-200"
                      style={{ aspectRatio: "1 / 1" }}
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`Existing photo ${index + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                          <Icon icon="tabler:photo" className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Photo Selection Grid */}
          {photos.length > 0 && (
            <div>
              {/* Section header with controls */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-semibold text-gray-800">
                    {availableSlots === 0 ? "Google Maps Photos (No slots available)" : "Select Photos to Import"}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {availableSlots > 0
                      ? `${selectedPhotos.size} of ${Math.min(photos.length, availableSlots)} selectable photo${Math.min(photos.length, availableSlots) !== 1 ? "s" : ""} selected`
                      : "Delete existing photos to free up slots"}
                  </p>
                </div>
                {availableSlots > 0 && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={handleSelectAll}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium underline"
                    >
                      Select all
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      onClick={handleDeselectAll}
                      className="text-xs text-gray-500 hover:text-gray-700 font-medium underline"
                    >
                      Deselect all
                    </button>
                  </div>
                )}
              </div>

              {/* Photo grid */}
              <div className="grid grid-cols-4 gap-2">
                {photos.map((photo: any, index: number) => {
                  const photoId = photo.photo_id || `photo-${index}`;
                  const isSelected = selectedPhotos.has(photoId);
                  const isSelectable = isSelected || selectedPhotos.size < availableSlots;
                  const isDisabled = availableSlots === 0 || (!isSelected && !isSelectable);
                  const imageUrl =
                    photo.photo_url_large || photo.photo_url || "";

                  return (
                    <div
                      key={photoId}
                      className={`relative rounded-lg overflow-hidden border-2 transition-all ${isDisabled
                        ? "border-gray-200 opacity-50 cursor-not-allowed"
                        : isSelected
                          ? "border-blue-500 ring-2 ring-blue-300 cursor-pointer"
                          : "border-gray-200 hover:border-gray-400 cursor-pointer"
                        }`}
                      onClick={() => !isDisabled && togglePhotoSelection(photoId)}
                    >
                      <div className="aspect-square">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={`Photo ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200" />
                        )}
                      </div>

                      {/* Always-visible checkbox */}
                      {!isDisabled && (
                        <div
                          className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${isSelected
                            ? "bg-blue-600 border-blue-600"
                            : "bg-white/80 border-gray-400"
                            }`}
                        >
                          {isSelected && (
                            <Icon
                              icon="tabler:check"
                              className="w-3 h-3 text-white"
                            />
                          )}
                        </div>
                      )}

                      {/* Dim overlay for deselected / disabled */}
                      {(!isSelected || isDisabled) && (
                        <div className="absolute inset-0 bg-black/30 transition-all" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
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
              {data.place_link && (
                <div className="flex items-start gap-3">
                  <Icon
                    icon="material-symbols:language"
                    className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0"
                  />
                  <div className="flex-1">
                    <a
                      href={
                        data.place_link.startsWith("http")
                          ? data.place_link
                          : `https://${data.place_link}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline break-all"
                    >
                      {data.place_link}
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
                        icon: "simple-icons:facebook",
                        label: "Facebook",
                      },
                      {
                        key: "instagram",
                        icon: "simple-icons:instagram",
                        label: "Instagram",
                      },
                      {
                        key: "twitter",
                        icon: "simple-icons:twitter",
                        label: "Twitter",
                      },
                      {
                        key: "linkedin",
                        icon: "simple-icons:linkedin",
                        label: "LinkedIn",
                      },
                      {
                        key: "youtube",
                        icon: "simple-icons:youtube",
                        label: "YouTube",
                      },
                      {
                        key: "tiktok",
                        icon: "simple-icons:tiktok",
                        label: "TikTok",
                      },
                      { key: "yelp", icon: "simple-icons:yelp", label: "Yelp" },
                      {
                        key: "snapchat",
                        icon: "simple-icons:snapchat",
                        label: "Snapchat",
                      },
                      {
                        key: "github",
                        icon: "simple-icons:github",
                        label: "GitHub",
                      },
                      {
                        key: "pinterest",
                        icon: "simple-icons:pinterest",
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
                                className="flex items-center gap-1.5 text-sm text-gray-600 hover:underline transition-colors"
                                title={social.label}
                              >
                                <Icon icon={social.icon} className="w-5 h-5" />
                                <span className="text-blue-600">
                                  {social.label}
                                </span>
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
          <Button
            title="Close"
            variant="primary"
            onClick={onClose}
            disabled={isSyncing}
          />
          <Button
            title={"Sync"}
            variant="secondary"
            onClick={handleConfirm}
            disabled={isSyncing || (photos.length > 0 && availableSlots === 0 && selectedPhotos.size === 0)}
            endIcon={
              isSyncing ? <Spin size="small" color="white" /> : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};

export default GoogleMapsDataModal;
