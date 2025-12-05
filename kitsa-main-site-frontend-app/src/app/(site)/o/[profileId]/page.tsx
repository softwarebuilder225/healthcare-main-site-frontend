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
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
  CameraOutlined,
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

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import ProfileImage from "@/components/ui/ProfileImage";
import {
  getOrgDetailInfo,
  getOrgSitesList,
  getOrgDetailQA,
  getOrgPhotos,
} from "@/app/api/org";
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

const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  useFullHeight?: boolean;
}> = ({ latitude, longitude, siteName, useFullHeight = false }) => {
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
        className={`w-full ${heightClass} bg-gray-100 rounded-lg flex items-center justify-center`}
      >
        <p className="text-gray-500 text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please check latitude and longitude values"
            : "Location not available"}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`w-full ${heightClass} rounded-lg overflow-hidden border border-gray-200`}
    >
      <div ref={mapContainerRef} className="w-full h-full" />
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
  }, [photos.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === 0
          ? photos.length - 1
          : prevIndex - 1
        : 0
    );
  }, [photos.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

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
  }, [isAutoPlaying, nextSlide, photos.length]);

  if (!photos || photos.length === 0) {
    return (
      <div className="relative w-full h-full">
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      </div>
    );
  }

  const active = photos[Math.min(currentIndex, photos.length - 1)];

  return (
    <div className="relative w-full h-[250px] rounded-lg overflow-hidden border border-gray-200 group">
      {/* Main Image */}
      <div className="relative w-full h-full">
        <ProfileImage
          src={active?.medium_url || ""}
          alt={active?.title || siteName || "Organization image"}
          fallbackSrc=""
          className="w-full h-full object-cover"
        />

        {/* Overlay with site name */}
        {siteName && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
            <h3 className="text-white font-semibold text-sm">{siteName}</h3>
          </div>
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
              icon={
                isAutoPlaying ? "tabler:player-pause" : "tabler:player-play"
              }
              className="w-4 h-4"
            />
          </button>
        )}
      </div>

      {/* Dots Indicator */}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
          {photos.map((photo, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentIndex
                  ? "bg-white scale-125"
                  : "bg-white/50 hover:bg-white/75"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Image Counter */}
      {photos.length > 1 && (
        <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
          {currentIndex + 1} / {photos.length}
        </div>
      )}
    </div>
  );
};

export default function InformationPage() {
  const { profileId } = useParams();

  const [loading, setLoading] = useState(false);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [orgPhotos, setOrgPhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [orgSites, setOrgSites] = useState<any[]>([]);
  const [isLoadingSites, setIsLoadingSites] = useState(false);
  const [showMap, setShowMap] = useState(false); // Toggle between map and gallery
  const [qaData, setQAData] = useState<Record<string, any>>({});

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

  // Fetch data that depends on orgDetails after it's loaded
  useEffect(() => {
    if (!orgDetails?.org_id) return;

    const fetchDependentData = async () => {
      try {
        await Promise.all([fetchOrgPhotos(), fetchOrgSites(), fetchOrgQA()]);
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

  const fetchOrgQA = async () => {
    if (!profileId) return;
    try {
      const responseData = await getOrgDetailQA(String(profileId));
      if (responseData.status === "success" && responseData.data?.groups) {
        // Parse social profile values from the API format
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

        const parsedGroups: Record<string, any> = {};

        Object.entries(responseData.data.groups).forEach(
          ([groupName, groupData]: [string, any]) => {
            if (
              groupName === "social_profiles" &&
              typeof groupData === "object"
            ) {
              // Parse social profile fields
              const parsedSocialProfiles: Record<string, any> = {};
              Object.entries(groupData).forEach(
                ([questionId, value]: [string, any]) => {
                  if (socialProfileFields.includes(questionId)) {
                    parsedSocialProfiles[questionId] =
                      parseSocialProfileValue(value);
                  } else {
                    parsedSocialProfiles[questionId] = value;
                  }
                }
              );
              parsedGroups[groupName] = parsedSocialProfiles;
            } else {
              parsedGroups[groupName] = groupData;
            }
          }
        );

        setQAData(parsedGroups);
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
      const responseData = await getOrgPhotos(String(profileId));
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

  // Get social profiles from QA data
  // MUST be called before any early returns to follow Rules of Hooks
  const socialProfiles = useMemo(() => {
    return qaData?.social_profiles || {};
  }, [qaData]);

  // Get basic information from QA data
  // MUST be called before any early returns to follow Rules of Hooks
  const basicInfo = useMemo(() => {
    return qaData?.basic_information || {};
  }, [qaData]);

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
          {/* Original org detail section */}
          <div className="flex flex-col lg:flex-row gap-12 px-2 mb-6">
            <div className="w-full lg:w-[35%] min-h-[250px] flex flex-col gap-4">
              {/* Map/Gallery Toggle */}
              <div className="flex gap-2 mb-3">
                {orgPhotos && orgPhotos.length > 0 && (
                  <button
                    onClick={() => setShowMap(false)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      !showMap
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                    }`}
                  >
                    <Icon icon="tabler:photo" className="w-3 h-3 mr-1 inline" />
                    Gallery
                  </button>
                )}
                <button
                  onClick={() => setShowMap(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    showMap
                      ? "bg-blue-100 text-blue-700 border border-blue-200"
                      : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                  }`}
                >
                  <Icon icon="tabler:map-pin" className="w-3 h-3 mr-1 inline" />
                  Map
                </button>
              </div>

              {/* Conditional Rendering */}
              {orgPhotos && orgPhotos.length > 0 ? (
                <>
                  {showMap ? (
                    <SiteLocationMap
                      latitude={orgDetails?.latitude}
                      longitude={orgDetails?.longitude}
                      siteName={orgDetails?.name}
                    />
                  ) : (
                    <SiteImageSlider
                      siteName={orgDetails?.name}
                      photos={orgPhotos || []}
                    />
                  )}
                </>
              ) : (
                <SiteLocationMap
                  latitude={orgDetails?.latitude}
                  longitude={orgDetails?.longitude}
                  siteName={orgDetails?.name}
                />
              )}
            </div>
            <div className="w-full lg:w-[65%] flex flex-col">
              <MainCard className="flex flex-col p-6" border={true}>
                <div className="flex flex-col items-start gap-1 mb-4">
                  <p className="text-xl font-semibold text-gray-800 text-left">
                    {orgDetails?.name}
                  </p>
                  {hasAddress && (
                    <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                      {[addressDetails.address1, addressDetails.address2]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      {locationLine && `${locationLine} `}
                      {addressDetails.country || ""}
                    </p>
                  )}
                </div>

                {(contactInfo?.email ||
                  contactInfo?.website_url ||
                  contactInfo?.phone) && (
                  <div className="flex flex-col gap-2">
                    <h2 className="text-base font-medium text-gray-800 mb-2">
                      Organization Information
                    </h2>
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex flex-col gap-2 md:flex-row justify-between">
                        {contactInfo?.email && (
                          <div className="flex w-full md:w-1/3">
                            <div className="flex items-center gap-3 text-gray-700">
                              <span className="w-[16px] h-[16px] flex justify-center items-center">
                                <MailOutlined className="text-sm text-[#4A5565]" />
                              </span>
                              <div className="flex flex-col min-w-0 flex-1">
                                <span className="text-sm text-[#3E3E3E]">
                                  Email
                                </span>
                                <a
                                  href={`mailto:${contactInfo.email}`}
                                  className="text-sm text-blue-600 hover:underline break-all"
                                >
                                  {contactInfo.email}
                                </a>
                              </div>
                            </div>
                          </div>
                        )}
                        {contactInfo?.website_url && (
                          <div className="flex w-full md:w-1/3">
                            <div className="flex items-center gap-3 text-gray-700">
                              <span className="w-[16px] h-[16px] flex justify-center items-center">
                                <GlobalOutlined className="text-sm text-[#4A5565]" />
                              </span>
                              <div className="flex flex-col min-w-0 flex-1">
                                <span className="text-sm text-[#3E3E3E]">
                                  Website
                                </span>
                                <a
                                  href={normalizeUrl(contactInfo.website_url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:underline break-all"
                                >
                                  {contactInfo.website_url}
                                </a>
                              </div>
                            </div>
                          </div>
                        )}
                        {contactInfo?.phone && (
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
                                  {contactInfo.phone}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </MainCard>

              <MainCard className="flex flex-col p-6 mt-4" border={true}>
                <div className="flex items-center gap-2 pb-2">
                  <h2 className="text-base font-medium text-gray-800">
                    Social Profiles
                  </h2>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {parseSocialProfileValue(
                      socialProfiles.facebook_page_url
                    ) && (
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
                                socialProfiles.facebook_page_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.facebook_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.instagram_profile_url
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
                                socialProfiles.instagram_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.instagram_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.yelp_business_page_url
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
                                socialProfiles.yelp_business_page_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.yelp_business_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.tiktok_profile_url
                    ) && (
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
                                socialProfiles.tiktok_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.tiktok_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.snapchat_profile_url
                    ) && (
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
                                socialProfiles.snapchat_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.snapchat_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.twitter_profile_url
                    ) && (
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
                                socialProfiles.twitter_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.twitter_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.linkedIn_page_url
                    ) && (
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
                                socialProfiles.linkedIn_page_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.linkedIn_page_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.gitHub_profile_url
                    ) && (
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
                                socialProfiles.gitHub_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.gitHub_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.youtube_channel_url
                    ) && (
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
                                socialProfiles.youtube_channel_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.youtube_channel_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                    {parseSocialProfileValue(
                      socialProfiles.pinterest_profile_url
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
                                socialProfiles.pinterest_profile_url
                              )
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline break-all"
                          >
                            {parseSocialProfileValue(
                              socialProfiles.pinterest_profile_url
                            )}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                  {!parseSocialProfileValue(socialProfiles.facebook_page_url) &&
                    !parseSocialProfileValue(
                      socialProfiles.instagram_profile_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.yelp_business_page_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.tiktok_profile_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.snapchat_profile_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.twitter_profile_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.linkedIn_page_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.gitHub_profile_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.youtube_channel_url
                    ) &&
                    !parseSocialProfileValue(
                      socialProfiles.pinterest_profile_url
                    ) && (
                      <p className="text-sm text-gray-500">
                        No social profiles added
                      </p>
                    )}
                </div>
              </MainCard>

              {(primaryContact?.name ||
                primaryContact?.role ||
                primaryContact?.email ||
                primaryContact?.phone) && (
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <div className="flex items-center gap-2 pb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Primary Contact
                    </h2>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-col gap-2 md:flex-row justify-between">
                      {primaryContact?.name && (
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
                                {primaryContact.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {primaryContact?.role && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Role
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {primaryContact.role}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {primaryContact?.email && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Email
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {primaryContact.email}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {primaryContact?.phone && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Phone
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {primaryContact.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </MainCard>
              )}

              {(secondaryContact?.name ||
                secondaryContact?.role ||
                secondaryContact?.email ||
                secondaryContact?.phone) && (
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <div className="flex items-center gap-2 pb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Secondary Contact
                    </h2>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-col gap-2 md:flex-row justify-between">
                      {secondaryContact?.name && (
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
                                {secondaryContact.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {secondaryContact?.role && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <UserOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Role
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {secondaryContact.role}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {secondaryContact?.email && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Email
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {secondaryContact.email}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {secondaryContact?.phone && (
                        <div className="flex w-full md:w-1/4">
                          <div className="flex items-center gap-3">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-sm text-[#3E3E3E]">
                                Phone
                              </span>
                              <span className="text-sm text-[#101828] break-all">
                                {secondaryContact.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </MainCard>
              )}
            </div>
          </div>

          {/* Organization Info (QA) */}
          {basicInfo && Object.keys(basicInfo).length > 0 && (
            <div className="mb-6 w-full">
              <MainCard className="p-6" border={true}>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Organization Information
                  </h2>
                </div>
                <div className="mt-4">
                  {basicInfo.site_overview ? (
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
                        __html: basicInfo.site_overview || "",
                      }}
                    />
                  ) : (
                    <p className="text-sm text-gray-500">
                      No organization information available.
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
                    {isLoadingSites ? (
                      <Spin size="small" />
                    ) : (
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
                          href={`/s/${site.profile_id}`}
                          target="_blank"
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
    </div>
  );
}
