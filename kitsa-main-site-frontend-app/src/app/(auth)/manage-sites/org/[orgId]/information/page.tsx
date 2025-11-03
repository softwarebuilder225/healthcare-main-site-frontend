"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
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
import Slider from "react-slick";
import type { Settings } from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import { getOrgInfo, updateOrg } from "@/app/api/settings/orgs";
import EditOrganizationModal from "@/app/(auth)/settings/user-management/org-settings/EditOrgModal";
import { OrganizationData } from "@/types/org";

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

// Simple image slider for site media (referenced from SiteCardDetailModal implementation)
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
  const { orgId } = useParams();
  const { user } = useAuth();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const [loading, setLoading] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        await Promise.all([fetchOrgDetails()]);
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch site details.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [orgId]);

  const fetchOrgDetails = async () => {
    const responseData = await getOrgInfo(Number(orgId));
    setOrgDetails(responseData.data);
  };

  // Transform orgDetails to OrganizationData format for EditOrgModal
  const transformToOrganizationData = (org: any): OrganizationData | null => {
    if (!org) return null;

    return {
      id: org.id,
      org_uq_id: org.org_uq_id || "",
      name: org.name || "",
      org_type: org.org_type || "",
      description: org.description || null,
      website: org.website || null,
      logo_url:
        org.profile_photo_medium_url || org.profile_photo_thumbnail_url || null,
      address: {
        address1: org.address?.address1 || null,
        address2: org.address?.address2 || null,
        city: org.address?.city || null,
        state: org.address?.state || null,
        postal_code: org.address?.postal_code || null,
        country: org.address?.country || null,
      },
      contact: {
        email: org.email || null,
        phone: org.phone || null,
      },
    };
  };

  const handleSaveOrganization = async (formData: any) => {
    try {
      if (!orgDetails?.id) {
        throw new Error("Organization ID is required");
      }

      const response = await updateOrg({
        ...formData,
        org_id: orgDetails.id,
        user_id: user?.id || activeOrganization?.user_id,
      });

      showSuccessToast("Organization updated successfully!");
      setIsEditModalOpen(false);

      // Refresh the org details
      await fetchOrgDetails();
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update organization");
      throw error;
    }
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
      {orgDetails && (
        <div className="mb-6 w-full">
          {/* Original org detail section (restored) */}
          <div className="flex flex-col lg:flex-row gap-12 px-2 mb-6">
            <div className="w-full lg:w-[35%] min-h-[250px]">
              <SiteLocationMap
                latitude={orgDetails?.latitude}
                longitude={orgDetails?.longitude}
                siteName={orgDetails?.name}
              />
            </div>
            <div className="w-full lg:w-[65%] flex flex-col">
              <MainCard className="flex flex-col p-6" border={true}>
                <div className="flex flex-col items-start gap-1 mb-4">
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-semibold text-gray-800 text-left">
                      {orgDetails?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                      {orgDetails?.address?.address1 || ""}{" "}
                      {[
                        orgDetails?.address?.city,
                        orgDetails?.address?.state,
                        orgDetails?.address?.postal_code,
                      ]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      {orgDetails?.address?.country || ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Organization Information
                    </h2>
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                      aria-label="Edit organization"
                    >
                      <EditOutlined className="text-sm" />
                      <span>Edit</span>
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
                              {orgDetails?.email || "N/A"}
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
                              {orgDetails?.website || "N/A"}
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
                              {orgDetails?.phone || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Organization Photo */}
                  {orgDetails?.logo_url && (
                    <div className="flex flex-col items-start mt-4">
                      <div className="flex items-center w-24 h-24 rounded-full overflow-hidden">
                        <ProfileImage
                          src={orgDetails?.logo_url || ""}
                          fallbackSrc="/images/profile.png"
                          alt={orgDetails?.name || "Organization"}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </MainCard>
            </div>
          </div>

          {/* Sites grid styled like FeaturedSites cards */}
          <div className="w-full px-2">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Sites</h2>
              <p className="text-sm text-[#3E3E3E]">
                {orgDetails.sites.length} site
                {orgDetails.sites.length !== 1 ? "s" : ""} found
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {(orgDetails?.sites || []).map((site: any) => {
                const primaryLocation = site?.locations?.[0];
                const addressParts = [
                  primaryLocation?.city,
                  primaryLocation?.state,
                  primaryLocation?.zip,
                  primaryLocation?.country,
                ].filter(Boolean);
                const address = addressParts.join(", ");
                const photos = site?.media || [];
                return (
                  <div key={site.id} className="h-full">
                    <Link
                      href={`/s/${site.profile_id}`}
                      className="block h-full pb-2"
                    >
                      <div className="bg-white overflow-hidden border border-[#F5F5F5] rounded-[12px] shadow-sm transition-shadow duration-300 cursor-pointer h-full flex flex-col mx-1 p-2">
                        <div
                          className="relative w-full"
                          style={{ height: "170px" }}
                        >
                          <SiteImageSlider
                            siteName={primaryLocation?.name}
                            photos={photos}
                          />
                        </div>
                        <div className="p-2 flex flex-col flex-grow justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-website-100 mb-1 break-all line-clamp-2">
                              {primaryLocation?.name ||
                                site?.kitsa_id ||
                                site?.profile_id}
                            </h3>
                            <div className="flex items-start mb-2">
                              <p className="text-xs text-website-800 line-clamp-2">
                                {address || primaryLocation?.address || ""}
                              </p>
                            </div>
                          </div>
                          <div className="mt-1 flex flex-col gap-2">
                            {/* Stats section with divider lines between items */}
                            <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                              <div className="flex items-center">
                                <div
                                  className="mr-2"
                                  style={{
                                    width: "24px",
                                    height: "24px",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Image
                                    src="/images/FeaturedSites/person.svg"
                                    alt="Currently Recruiting"
                                    width={24}
                                    height={24}
                                  />
                                </div>
                                <span className="text-sm text-website-800">
                                  Currently Recruiting
                                </span>
                              </div>
                              <span className="text-md font-semibold text-website-100">
                                {site?.statistics?.recruiting_trials_count ?? 0}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                              <div className="flex items-center">
                                <div
                                  className="mr-2"
                                  style={{
                                    width: "24px",
                                    height: "24px",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Image
                                    src="/images/FeaturedSites/trophy.svg"
                                    alt="Sponsor Relationships"
                                    width={24}
                                    height={24}
                                  />
                                </div>
                                <span className="text-sm text-website-800">
                                  Sponsor Relationships
                                </span>
                              </div>
                              <span className="text-md font-semibold text-website-100">
                                {site?.statistics?.unique_sponsors_count ?? 0}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                              <div className="flex items-center">
                                <div
                                  className="mr-2"
                                  style={{
                                    width: "24px",
                                    height: "24px",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Image
                                    src="/images/FeaturedSites/list.svg"
                                    alt="Conditions"
                                    width={24}
                                    height={24}
                                  />
                                </div>
                                <span className="text-sm text-website-800">
                                  Conditions
                                </span>
                              </div>
                              <span className="text-md font-semibold text-website-100">
                                {site?.statistics?.unique_conditions_count ?? 0}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                              <div className="flex items-center">
                                <div
                                  className="mr-2"
                                  style={{
                                    width: "24px",
                                    height: "24px",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Image
                                    src="/images/FeaturedSites/clock.svg"
                                    alt="Total Trials"
                                    width={24}
                                    height={24}
                                  />
                                </div>
                                <span className="text-sm text-website-800">
                                  Total Trials
                                </span>
                              </div>
                              <span className="text-md font-semibold text-website-100">
                                {site?.statistics?.total_trials_count ?? 0}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Members Section */}
          {/* {orgDetails?.members && orgDetails.members.length > 0 && (
            <div className="mt-12 px-2 mb-6 w-full">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Members</h2>
                <p className="text-sm text-[#3E3E3E]">
                  {orgDetails.members.length} member
                  {orgDetails.members.length !== 1 ? "s" : ""} found
                </p>
              </div>

              <MembersSlider
                members={orgDetails.members}
                onShowContactDetails={(member) => {
                  setSelectedMember(member);
                  setIsContactModalOpen(true);
                }}
              />
            </div>
          )} */}
        </div>
      )}

      {/* Contact Details Modal */}
      <ContactDetailsModal
        member={selectedMember}
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          setSelectedMember(null);
        }}
      />

      {/* Edit Organization Modal */}
      {orgDetails && (
        <EditOrganizationModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          organization={transformToOrganizationData(orgDetails)}
          onSave={handleSaveOrganization}
        />
      )}
    </div>
  );
}

// Members Slider Component
const MembersSlider: React.FC<{
  members: any[];
  onShowContactDetails: (member: any) => void;
}> = ({ members, onShowContactDetails }) => {
  const sliderRef = useRef<Slider | null>(null);

  const goToPrevious = (): void => {
    if (sliderRef.current) {
      sliderRef.current.slickPrev();
    }
  };

  const goToNext = (): void => {
    if (sliderRef.current) {
      sliderRef.current.slickNext();
    }
  };

  // Calculate how many members to show per slide (8 per slide by default)
  const slidesToShow = Math.min(8, members.length);

  const settings: Settings = {
    dots: false,
    infinite: members.length > slidesToShow,
    slidesToShow: slidesToShow,
    slidesToScroll: slidesToShow,
    arrows: false,
    autoplay: false,
    speed: 500,
    cssEase: "linear",
    swipe: true,
    swipeToSlide: true,
    centerMode: false,
    responsive: [
      {
        breakpoint: 1280, // xl
        settings: {
          slidesToShow: Math.min(6, members.length),
        },
      },
      {
        breakpoint: 1024, // lg
        settings: {
          slidesToShow: Math.min(4, members.length),
        },
      },
      {
        breakpoint: 768, // md
        settings: {
          slidesToShow: Math.min(2, members.length),
        },
      },
      {
        breakpoint: 640, // sm
        settings: {
          slidesToShow: Math.min(1, members.length),
        },
      },
    ],
  };

  return (
    <div className="relative">
      {/* Navigation Buttons */}
      {members.length > slidesToShow && (
        <div className="flex justify-end space-x-2 mb-4">
          <button
            onClick={goToPrevious}
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
            aria-label="Previous slide"
          >
            <Icon
              icon="material-symbols:keyboard-arrow-left"
              width="24"
              height="24"
            />
          </button>
          <button
            onClick={goToNext}
            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
            aria-label="Next slide"
          >
            <Icon
              icon="material-symbols:keyboard-arrow-right"
              width="24"
              height="24"
            />
          </button>
        </div>
      )}

      <div className="members-slider-wrapper">
        <Slider ref={sliderRef} {...settings} className="members-slider">
          {members.map((member) => (
            <div key={member.user_id} className="px-2">
              <div className="h-full">
                <MemberCard
                  member={member}
                  onShowContactDetails={onShowContactDetails}
                />
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

// Member Card Component (styled like ContactInfo)
const MemberCard: React.FC<{
  member: any;
  onShowContactDetails: (member: any) => void;
}> = ({ member, onShowContactDetails }) => {
  return (
    <MainCard
      className="flex flex-col items-center w-full p-4 sm:p-4 h-full"
      border={true}
    >
      {/* Profile Photo */}
      <div className="relative mb-3 flex-shrink-0">
        <ProfileImage
          src={member.profile_photo_thumbnail_url || "/images/profile.png"}
          fallbackSrc="/images/profile.png"
          alt={member.name || "Member"}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover"
        />
      </div>

      {/* Name and Button Container - uses flex-grow to push button to bottom */}
      <div className="flex flex-col items-center gap-2 w-full flex-grow justify-between">
        {/* Name with fixed min-height to ensure consistent spacing */}
        <div className="text-base sm:text-md font-semibold text-center break-all leading-tight max-w-full min-h-[3rem] flex items-center justify-center">
          {member.name || "N/A"}
        </div>

        {/* Contact Details Button - always at bottom */}
        <div className="w-full mt-auto">
          <Button
            title="Contact Details"
            variant="primary"
            size="small"
            onClick={() => onShowContactDetails(member)}
            className="w-full"
          />
        </div>
      </div>
    </MainCard>
  );
};

// Contact Details Modal Component
const ContactDetailsModal: React.FC<{
  member: any | null;
  isOpen: boolean;
  onClose: () => void;
}> = ({ member, isOpen, onClose }) => {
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

  if (!isOpen || !member) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-md bg-white rounded-[16px] shadow-lg animate-slideIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            Contact Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <Icon icon="tabler:x" className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="flex flex-col items-center gap-6">
            {/* Larger Profile Photo */}
            <div className="relative">
              <ProfileImage
                src={
                  member.profile_photo_thumbnail_url || "/images/profile.png"
                }
                fallbackSrc="/images/profile.png"
                alt={member.name || "Member"}
                className="w-32 h-32 rounded-full object-cover"
              />
            </div>

            {/* Name */}
            <div className="text-xl font-semibold text-center text-gray-800 break-all">
              {member.name || "N/A"}
            </div>

            {/* Details */}
            <div className="flex flex-col gap-4 w-full">
              {/* Email */}
              {member.email && (
                <div className="flex items-start gap-3 text-gray-700">
                  <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                    <MailOutlined className="text-lg text-blue-500" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm text-gray-500 font-medium">
                      Email
                    </span>
                    <span className="text-base font-medium text-link-300 break-all">
                      {member.email}
                    </span>
                  </div>
                </div>
              )}

              {/* Role */}
              {member.role && (
                <div className="flex items-start gap-3 text-gray-700">
                  <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                    <UserOutlined className="text-lg text-blue-500" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm text-gray-500 font-medium">
                      Role
                    </span>
                    <span className="text-base font-medium text-link-300 capitalize">
                      {member.role}
                    </span>
                  </div>
                </div>
              )}

              {/* Active Status */}
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                  <Icon
                    icon={
                      member.is_active
                        ? "tabler:circle-check"
                        : "tabler:circle-x"
                    }
                    className="text-lg text-blue-500"
                  />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm text-gray-500 font-medium">
                    Status
                  </span>
                  <span className="text-base font-medium">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        member.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {member.is_active ? "Active" : "Inactive"}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end p-4 border-t border-gray-200">
          <Button
            title="Close"
            variant="secondary"
            size="medium"
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
};
