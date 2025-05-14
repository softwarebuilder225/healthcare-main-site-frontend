"use client";

import React, { useEffect, useRef, useState } from "react";
import HeaderLink from "@/components/Layout/Header/Navigation/HeaderLink";
import ChipItems from "@/components/SharedComponent/ChipItems";
import CustomBox from "@/components/SharedComponent/CustomBox";
import { HeaderItem } from "@/types/menu";
import { Icon } from "@iconify/react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { toast } from "react-toastify";

interface SiteCardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
}

const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
}) => {
  // Add state for loading and site data
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [apiResponse, setApiResponse] = useState<any>(null);

  // Add state for favorite status
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // Add pagination state for trials
  const [currentTrialPage, setCurrentTrialPage] = useState<number>(0);
  const [trialPageSize, setTrialPageSize] = useState<number>(5);

  // Create refs for each section
  const contentContainerRef = useRef<HTMLDivElement>(null);

  // Helper function to format dates
  const formatDate = (dateString: string) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "short",
    };
    return date.toLocaleDateString("en-US", options);
  };

  // Fetch site details function with proper pageSize parameter
  const fetchSiteDetails = async (
    profileId: string | number,
    page: number = 0,
    pageSize: number = trialPageSize
  ) => {
    if (!profileId) {
      setError("Missing Profile ID required to fetch site details");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log(
        `Fetching details for site with Profile ID: ${profileId}, page: ${page}, pageSize: ${pageSize}`
      );

      // Get auth token from localStorage
      const token = localStorage.getItem("auth-token");
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Call the API endpoint with profile_id parameter and pagination
      const response = await fetch(
        `/api/site/detail?profile_id=${profileId}&page=${page}&limit=${pageSize}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        // Parse error message from API if available
        let errorMessage = `API returned status: ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          // If we can't parse JSON, use the status text
          errorMessage = `API Error: ${response.statusText || response.status}`;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();

      if (result.status === "success" && result.data) {
        console.log("Site detail data fetched successfully:", result.data);

        // Store the raw API response
        setApiResponse(result.data);

        // Update current page from API response
        if (result.data.clinical_trials_page !== undefined) {
          setCurrentTrialPage(result.data.clinical_trials_page);
        }
      } else {
        throw new Error(result.message || "Failed to fetch site details");
      }
    } catch (err) {
      console.error("Error fetching site details:", err);
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
      toast.error("Failed to load site details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle page change for trials
  const handleTrialPageChange = (newPage: number) => {
    if (!apiResponse || !facilityId) return;

    // Make sure the page is within valid bounds
    if (newPage >= 0 && newPage < apiResponse.clinical_trials_pages) {
      setCurrentTrialPage(newPage);
      fetchSiteDetails(facilityId, newPage, trialPageSize);

      // Scroll to trials section
      setTimeout(() => {
        const trialsSection = document.getElementById("trials");
        if (trialsSection) {
          trialsSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  };

  // Fetch site details when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Get Profile ID from facility data, or fall back to facilityId
    const profileId = facilityId;
    if (profileId) {
      setCurrentTrialPage(0); // Reset to first page when modal opens
      fetchSiteDetails(profileId, 0, trialPageSize);
    }
  }, [isOpen, facilityId]);

  // Check if site is favorited on load
  useEffect(() => {
    if (!facilityId) return;

    // Try to get favorite status from client cache
    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const favorites = JSON.parse(cached);
        setIsFavorite(!!favorites[String(facilityId)]);
      }
    } catch (e) {
      console.warn("Error checking favorite status:", e);
    }
  }, [facilityId]);

  // Add toggle favorite function
  const toggleFavorite = async () => {
    if (!facilityId) return;

    try {
      const user = localStorage.getItem("user-data");
      const token = localStorage.getItem("auth-token");

      if (!token) {
        toast.error("You need to be logged in to save sites");
        return;
      }

      // Make API request to toggle favorite status
      const response = await fetch("/api/user/saved-sites", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
          site_id: facilityId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite status");
      }

      // Toggle favorite state locally
      const newFavoriteState = !isFavorite;
      setIsFavorite(newFavoriteState);

      // Update client cache
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(facilityId)] = newFavoriteState;
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      toast.success(
        isFavorite
          ? "Site removed from saved sites"
          : "Site added to saved sites"
      );
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error(
        String(error) || "An error occurred while updating saved sites"
      );
    }
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);

    // Prevent body scrolling when modal is open
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Define header tabs with onClick handlers
  const headerTabs: HeaderItem[] = [
    {
      label: "Site Details",
      href: "#site-details",
      title: "Site Details",
      path: "#site-details",
    },
    {
      label: "Trials",
      href: "#trials",
      title: "Trials",
      path: "#trials",
    },
    // Commenting out these sections as requested
    // {
    //   label: "Capabilities",
    //   href: "#capabilities",
    //   title: "Capabilities",
    //   path: "#capabilities",
    // },
    // {
    //   label: "Area Info",
    //   href: "#area-info",
    //   title: "Area Info",
    //   path: "#area-info",
    // },
  ];

  // Add share functionality
  const handleShare = () => {
    if (!facilityId || !facilityName) return;

    // Create share URL for this site
    const shareUrl = `${window.location.origin}/site-finder?site=${facilityId}`;

    // Check if Web Share API is available
    if (navigator.share) {
      navigator
        .share({
          title: `${facilityName} - Site Details`,
          text: `Check out this clinical trial site: ${facilityName}`,
          url: shareUrl,
        })
        .then(() => console.log("Successfully shared"))
        .catch((error) => console.log("Error sharing:", error));
    } else {
      // Fallback - copy link to clipboard
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => toast.success("Link copied to clipboard"))
        .catch(() => toast.error("Failed to copy link"));
    }
  };

  // Add this to your HeaderLink onClick handler
  const handleTabClick = (event: React.MouseEvent, href: string) => {
    event.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-6xl h-full min-h-[90vh] overflow-hidden bg-white rounded-lg shadow-lg animate-slideIn">
        {/* Modal Header - Make this fixed */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-3 bg-white border-b border-gray-200 shadow-sm">
          {/* Header content stays the same */}
          <div className="flex-none min-w-12 md:min-w-16">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              onClick={onClose}
            >
              <Icon icon="tabler:arrow-left" width="20" height="20" />
              {/* Only show text on medium screens and larger */}
              <span className="hidden md:inline">Back to search</span>
            </button>
          </div>

          <div className="flex-1 flex justify-center">
            <div className="flex justify-center">
              {headerTabs.map((item: HeaderItem, index: number) => (
                <HeaderLink key={index} item={item} />
              ))}
            </div>
          </div>

          <div className="flex-none min-w-32">
            <div className="flex gap-2 justify-end">
              <button
                onClick={toggleFavorite}
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <Icon
                  icon={isFavorite ? "tabler:heart-filled" : "tabler:heart"}
                  width="20"
                  height="20"
                  color={isFavorite ? "#ed8936" : "currentColor"}
                />
                <span className="md:inline hidden">
                  {isFavorite ? "Saved" : "Save"}
                </span>
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <Icon icon="tabler:upload" width="20" height="20" />
                <span className="md:inline hidden">Share</span>
              </button>
              <button className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200">
                <Icon icon="tabler:dots" width="20" height="20" />
                <span className="md:inline hidden">More</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal body - now scrolls independently below the fixed header */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center p-10 h-full">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600 font-medium">
                  Loading site details...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex items-center justify-center p-10 h-full">
              <div className="text-center p-8 max-w-md">
                <Icon
                  icon="tabler:alert-triangle"
                  width="48"
                  height="48"
                  className="text-red-500 mx-auto mb-4"
                />
                <h3 className="text-lg font-medium text-red-800 mb-2">
                  Error Loading Data
                </h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      // Reset error and retry fetching data
                      setError(null);

                      // Call fetchSiteDetails again with current parameters
                      const profileId = facilityId;
                      if (profileId) {
                        fetchSiteDetails(
                          profileId,
                          currentTrialPage,
                          trialPageSize
                        );
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Retry
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Main content area - make this scrollable independently */
            <div
              className="overflow-y-auto flex-1 h-full"
              ref={contentContainerRef}
            >
              {/* Site Details Section */}
              <div className="p-5" id="site-details">
                <h2 className="text-2xl font-semibold text-text-brand1 mb-4 pb-2 border-b border-gray-200 px-2.5">
                  Site Details
                </h2>

                <div className="p-2">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Organization Info */}
                    <CustomBox>
                      <div className="border-l-4 border-blue-600 pl-4 mb-6">
                        <h2 className="text-xl font-semibold text-text-brand1 mb-2">
                          {apiResponse?.locations?.[0]?.name ||
                            apiResponse?.profile_id ||
                            "Unknown Site"}
                        </h2>
                        <p className="text-gray-600 mb-1">
                          {apiResponse?.locations?.[0]?.address || ""}
                        </p>
                        <p className="text-gray-600 mb-1">
                          {[
                            apiResponse?.locations?.[0]?.city,
                            apiResponse?.locations?.[0]?.state,
                            apiResponse?.locations?.[0]?.zip,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        {apiResponse?.locations?.[0]?.country && (
                          <p className="text-gray-600 mb-4">
                            {apiResponse?.locations?.[0]?.country}
                          </p>
                        )}
                        {apiResponse?.phone && (
                          <p className="text-gray-700 font-medium">
                            <Icon
                              icon="tabler:phone"
                              className="h-4 w-4 inline mr-2"
                            />
                            {apiResponse.phone}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3 mt-6">
                        {apiResponse?.locations?.[0]?.name && (
                          <a
                            href={`https://www.google.com/maps/search/${encodeURIComponent(
                              apiResponse.locations[0].name
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-button inline-flex items-center px-4 h-9 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                          >
                            <Icon
                              icon="tabler:map"
                              width="16"
                              height="16"
                              className="mr-2"
                            />
                            Google Map
                          </a>
                        )}
                        {apiResponse?.website_url && (
                          <a
                            href={apiResponse.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-button inline-flex items-center px-4 h-9 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                          >
                            <Icon
                              icon="tabler:world"
                              className="h-4 w-4 mr-2"
                            />
                            Website
                          </a>
                        )}
                      </div>
                    </CustomBox>

                    {/* Right Column - Contact Person */}
                    {apiResponse?.contacts?.length > 0 && (
                      <CustomBox>
                        <div className="border-l-4 border-green-500 pl-4 mb-4">
                          <h2 className="text-xl font-semibold text-text-brand1 mb-2">
                            Primary Contact
                          </h2>
                        </div>

                        <CustomBox>
                          <div className="flex items-center mb-4">
                            <div className="bg-green-100 p-1.5 rounded-full mr-4">
                              <Icon
                                icon="tabler:user"
                                width="16"
                                height="16"
                                className="text-green-600"
                              />
                            </div>
                            <h3 className="text-lg font-medium text-gray-800">
                              {apiResponse?.contacts?.[0]?.name || "N/A"}
                            </h3>
                          </div>

                          <div className="pl-2">
                            {apiResponse?.contacts?.email && (
                              <p className="flex items-center text-gray-700 mb-3">
                                <Icon
                                  icon="tabler:mail"
                                  width="20"
                                  height="20"
                                  className="mr-3 text-green-600"
                                />
                                <a
                                  href={`mailto:${apiResponse?.contacts?.email}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {apiResponse?.contacts?.email}
                                </a>
                              </p>
                            )}
                            {apiResponse?.contacts?.phone && (
                              <p className="flex items-center text-gray-700">
                                <Icon
                                  icon="tabler:phone"
                                  width="20"
                                  height="20"
                                  className="mr-3 text-green-600"
                                />
                                {apiResponse?.contacts?.phone}
                              </p>
                            )}
                          </div>
                        </CustomBox>
                      </CustomBox>
                    )}
                  </div>

                  {/* Therapeutic Areas */}
                  {apiResponse?.therapeutic_areas &&
                    apiResponse.therapeutic_areas.length > 0 && (
                      <CustomBox className="mt-8">
                        <h3 className="text-lg font-semibold text-text-brand1 mb-4">
                          Therapeutic Areas
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems
                            items={apiResponse.therapeutic_areas}
                            size="small"
                          />
                        </div>
                      </CustomBox>
                    )}

                  {/* Conditions Section - Updated to show trial counts with ChipItems */}
                  {(() => {
                    if (!apiResponse?.all_conditions?.length) return null;

                    // Format conditions for ChipItems
                    const formattedconditions = apiResponse.all_conditions.map(
                      (condition: {
                        condition_name: string;
                        trial_count: number;
                      }) =>
                        `${condition.condition_name} (${condition.trial_count})`
                    );

                    return (
                      <CustomBox className="mt-4">
                        <h3 className="text-lg font-semibold text-text-brand1 mb-4">
                          Conditions
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedconditions} size="small" />
                        </div>
                      </CustomBox>
                    );
                  })()}

                  {/* Sponsors Section - Updated to show trial counts with ChipItems */}
                  {(() => {
                    if (!apiResponse?.all_sponsors?.length) return null;

                    // Format sponsors for ChipItems
                    const formattedSponsors = apiResponse.all_sponsors.map(
                      (sponsor: {
                        sponser_name: string;
                        trial_count: number;
                      }) => `${sponsor.sponser_name} (${sponsor.trial_count})`
                    );

                    return (
                      <CustomBox className="mt-4">
                        <h3 className="text-lg font-semibold text-text-brand1 mb-4">
                          Sponsors
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedSponsors} size="small" />
                        </div>
                      </CustomBox>
                    );
                  })()}

                  {/* After the Sponsors section, add this Statistics section */}
                  {apiResponse?.statistics &&
                    Object.keys(apiResponse.statistics).length > 0 && (
                      <CustomBox className="mt-4">
                        <h3 className="text-lg font-semibold text-text-brand1 mb-4">
                          Site Statistics
                        </h3>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {/* Recruitment Status */}
                          {apiResponse.statistics.recruitment_status &&
                            apiResponse.statistics.recruitment_status !==
                              "Unknown" &&
                            apiResponse.statistics.recruitment_status !==
                              "None" && (
                              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                  Recruitment Status
                                </p>
                                <p className="text-base font-medium">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                                ${
                                  apiResponse.statistics.recruitment_status.toLowerCase() ===
                                  "recruiting"
                                    ? "bg-green-100 text-green-800"
                                    : apiResponse.statistics.recruitment_status.toLowerCase() ===
                                      "completed"
                                    ? "bg-blue-100 text-blue-800"
                                    : apiResponse.statistics.recruitment_status.toLowerCase() ===
                                      "active not recruiting"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                                  >
                                    {apiResponse.statistics.recruitment_status}
                                  </span>
                                </p>
                              </div>
                            )}

                          {/* Active Trials */}
                          {apiResponse.statistics.active_trials_count > 0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Active Trials
                              </p>
                              <p className="text-xl font-semibold text-blue-600">
                                {apiResponse.statistics.active_trials_count}
                              </p>
                            </div>
                          )}

                          {/* Recruiting Trials */}
                          {apiResponse.statistics.recruiting_trials_count >
                            0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Recruiting Trials
                              </p>
                              <p className="text-xl font-semibold text-green-600">
                                {apiResponse.statistics.recruiting_trials_count}
                              </p>
                            </div>
                          )}

                          {/* Completed Trials */}
                          {apiResponse.statistics.completed_trials_count >
                            0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Completed Trials
                              </p>
                              <p className="text-xl font-semibold text-purple-600">
                                {apiResponse.statistics.completed_trials_count}
                              </p>
                            </div>
                          )}

                          {/* Total Trials */}
                          {apiResponse.statistics.total_trials_count > 0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Total Trials
                              </p>
                              <p className="text-xl font-semibold text-gray-700">
                                {apiResponse.statistics.total_trials_count}
                              </p>
                            </div>
                          )}

                          {/* Unique Sponsors */}
                          {apiResponse.statistics.unique_sponsors_count > 0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Unique Sponsors
                              </p>
                              <p className="text-xl font-semibold text-indigo-600">
                                {apiResponse.statistics.unique_sponsors_count}
                              </p>
                            </div>
                          )}

                          {/* Unique Conditions */}
                          {apiResponse.statistics.unique_conditions_count >
                            0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Therapeutic Areas
                              </p>
                              <p className="text-xl font-semibold text-orange-600">
                                {apiResponse.statistics.unique_conditions_count}
                              </p>
                            </div>
                          )}

                          {/* Total Patients */}
                          {apiResponse.statistics.total_patients > 0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Total Patients
                              </p>
                              <p className="text-xl font-semibold text-teal-600">
                                {apiResponse.statistics.total_patients}
                              </p>
                            </div>
                          )}

                          {/* Enrolled Patients */}
                          {apiResponse.statistics.total_enrolled_patients >
                            0 && (
                            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Enrolled Patients
                              </p>
                              <p className="text-xl font-semibold text-cyan-600">
                                {apiResponse.statistics.total_enrolled_patients}
                              </p>
                            </div>
                          )}

                          {/* Average Enrollment Rate */}
                          {apiResponse.statistics.avg_enrollment_rate &&
                            apiResponse.statistics.avg_enrollment_rate > 0 && (
                              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                  Avg. Enrollment Rate
                                </p>
                                <p className="text-xl font-semibold text-emerald-600">
                                  {apiResponse.statistics.avg_enrollment_rate}%
                                </p>
                              </div>
                            )}

                          {/* Average Retention Rate */}
                          {apiResponse.statistics.avg_retention_rate &&
                            apiResponse.statistics.avg_retention_rate > 0 && (
                              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                  Avg. Retention Rate
                                </p>
                                <p className="text-xl font-semibold text-lime-600">
                                  {apiResponse.statistics.avg_retention_rate}%
                                </p>
                              </div>
                            )}
                        </div>
                      </CustomBox>
                    )}
                </div>
              </div>

              {/* Trials Section - With Enhanced Pagination */}
              {apiResponse?.clinical_trials &&
                apiResponse.clinical_trials.length > 0 && (
                  <div className="p-5 mb-8" id="trials">
                    <h2 className="text-2xl font-semibold mb-2 text-text-brand1 pb-2 border-gray-200 px-2.5">
                      Trials
                    </h2>
                    <div className="flex justify-between items-center mb-2 px-2.5">
                      <h3 className="text-text-brand1 font-semibold text-xl">
                        Clinical Trials
                      </h3>
                      {apiResponse.clinical_trials_total > 0 && (
                        <div className="text-sm text-gray-600">
                          Showing {currentTrialPage * trialPageSize + 1} to{" "}
                          {Math.min(
                            (currentTrialPage + 1) * trialPageSize,
                            apiResponse.clinical_trials_total
                          )}{" "}
                          of {apiResponse.clinical_trials_total} Trials
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex flex-col gap-4 px-2.5">
                        {apiResponse.clinical_trials.map(
                          (trial: any, index: number) => (
                            <CustomBox
                              key={index}
                              className="bg-white relative"
                            >
                              <div className="p-5">
                                <div
                                  className={`absolute top-4 right-0 rounded-br-none rounded-tr-none px-3 py-1 rounded-full text-xs font-medium
                          ${
                            trial.overall_status === "RECRUITING"
                              ? "bg-green-100 text-green-800"
                              : trial.overall_status === "COMPLETED"
                              ? "bg-blue-100 text-blue-800"
                              : trial.overall_status === "ACTIVE_NOT_RECRUITING"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                                >
                                  {trial.overall_status?.toLowerCase() ===
                                  "recruiting"
                                    ? "Actively Recruiting"
                                    : trial.overall_status}
                                </div>
                                <h3 className="text-lg text-gray-800 mb-2 pr-24">
                                  <a
                                    href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-text-brand font-bold hover:underline"
                                  >
                                    {trial.nct_id}
                                  </a>
                                </h3>
                                <p className="text-text-brand1 mb-2">
                                  {trial.brief_title}
                                </p>
                                <div className="flex flex-row w-full">
                                  <div className="w-1/2 pr-2">
                                    <p className="text-text-brand2 mb-1">
                                      Conditions:
                                    </p>
                                    {trial.conditions &&
                                      trial.conditions.length > 0 && (
                                        <div className="mb-1">
                                          <ChipItems
                                            items={trial.conditions}
                                            chipColor={"condition"}
                                          />
                                        </div>
                                      )}
                                  </div>
                                  <div className="w-1/2 pl-2">
                                    <p className="text-text-brand2 mb-1">
                                      Sponsors worked for:
                                    </p>
                                    {trial.sponsors &&
                                      trial.sponsors.length > 0 && (
                                        <div className="mb-1">
                                          <ChipItems
                                            items={trial.sponsors}
                                            chipColor={"sponsor"}
                                          />
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <hr className="border-gray-200" />
                              <div className="flex flex-wrap w-full p-5 bg-[#F9FAFC]">
                                <div className="w-1/3 mb-2">
                                  <span className="text-text-brand2">
                                    Phase:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {trial.phase || ""}
                                  </span>
                                </div>
                                <div className="w-1/3">
                                  <span className="text-text-brand2">
                                    Start Date:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {formatDate(trial.start_date) || ""}
                                  </span>
                                </div>
                                <div className="w-1/3">
                                  <span className="text-text-brand2">
                                    End Date:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {formatDate(trial.completion_date) || ""}
                                  </span>
                                </div>
                                <div className="w-1/3">
                                  <span className="text-text-brand2">
                                    Study Type:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {trial.study_type || ""}
                                  </span>
                                </div>
                                <div className="w-1/3">
                                  <span className="text-text-brand2">
                                    Central Contacts:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {trial.central_contacts &&
                                    trial.central_contacts.length > 0 ? (
                                      <ChipItems
                                        items={
                                          // Make sure we're passing an array of strings, not objects
                                          trial.central_contacts.map(
                                            (contact: any) =>
                                              typeof contact === "string"
                                                ? contact
                                                : contact.name ||
                                                  "Unknown Contact"
                                          )
                                        }
                                        chipColor={"sponsor"}
                                      />
                                    ) : (
                                      "N/A"
                                    )}
                                  </span>
                                </div>
                                <div className="w-1/3">
                                  <span className="text-text-brand2">
                                    Investigators:{" "}
                                  </span>
                                  <span className="text-text-brand1 font-bold">
                                    {trial.investigators &&
                                    trial.investigators.length > 0 ? (
                                      <ChipItems
                                        items={
                                          // Make sure we're passing an array of strings, not objects
                                          trial.investigators.map(
                                            (investigator: any) =>
                                              typeof investigator === "string"
                                                ? investigator
                                                : investigator.name ||
                                                  "Unknown Investigator"
                                          )
                                        }
                                        chipColor={"sponsor"}
                                      />
                                    ) : (
                                      "N/A"
                                    )}
                                  </span>
                                </div>
                              </div>
                              {trial.official_title && (
                                <>
                                  <hr className="border-gray-200" />
                                  <div className="text-text-brand1 leading-relaxed p-5 bg-[#F9FAFC] rounded-b-lg">
                                    {trial.official_title}
                                  </div>
                                </>
                              )}
                            </CustomBox>
                          )
                        )}
                      </div>

                      {/* Enhanced Pagination Controls for Trials */}
                      {apiResponse.clinical_trials_pages > 0 && (
                        <div className="mt-6">
                          {/* Pagination wrapper - positioned to the center */}
                          <div className="flex flex-col items-center mt-4 mb-6">
                            {/* Pagination Controls */}
                            <div className="flex items-center">
                              {/* Page size selector */}
                              {apiResponse.clinical_trials_total > 0 && (
                                <div className="flex items-center text-sm text-gray-600 mr-4">
                                  <span>Show</span>
                                  <select
                                    value={trialPageSize}
                                    onChange={(e) => {
                                      const newSize = Number(e.target.value);
                                      setTrialPageSize(newSize);
                                      // Pass new size directly to fetch function
                                      if (facilityId) {
                                        fetchSiteDetails(
                                          facilityId,
                                          0,
                                          newSize
                                        );
                                      }
                                    }}
                                    className="mx-2 p-1 border rounded"
                                  >
                                    <option value="5">5</option>
                                    <option value="10">10</option>
                                    <option value="20">20</option>
                                    <option value="50">50</option>
                                  </select>
                                  <span>per page</span>
                                </div>
                              )}

                              <div className="inline-flex items-center rounded-md shadow-sm bg-white">
                                {/* First page button */}
                                <button
                                  onClick={() => handleTrialPageChange(0)}
                                  disabled={currentTrialPage === 0}
                                  className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-l-md ${
                                    currentTrialPage === 0
                                      ? "text-gray-300 cursor-not-allowed"
                                      : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                  }`}
                                >
                                  <span className="sr-only">First</span>
                                  <Icon icon="tabler:chevrons-left" width="20" height="20" />
                                </button>

                                {/* Previous page button */}
                                <button
                                  onClick={() =>
                                    handleTrialPageChange(currentTrialPage - 1)
                                  }
                                  disabled={currentTrialPage === 0}
                                  className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${
                                    currentTrialPage === 0
                                      ? "text-gray-300 cursor-not-allowed"
                                      : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                  }`}
                                >
                                  <span className="sr-only">Previous</span>
                                  <Icon icon="tabler:chevron-left" width="20" height="20" />
                                </button>

                                {/* Page number buttons */}
                                {Array.from(
                                  {
                                    length: Math.min(
                                      3,
                                      apiResponse.clinical_trials_pages
                                    ),
                                  },
                                  (_, i) => {
                                    // Logic to show current page and neighbors
                                    let pageNum;

                                    if (
                                      apiResponse.clinical_trials_pages <= 3
                                    ) {
                                      // If 3 or fewer pages, show all
                                      pageNum = i;
                                    } else if (currentTrialPage < 2) {
                                      // If near the start
                                      pageNum = i;
                                    } else if (
                                      currentTrialPage >
                                      apiResponse.clinical_trials_pages - 2
                                    ) {
                                      // If near the end
                                      pageNum =
                                        apiResponse.clinical_trials_pages -
                                        3 +
                                        i;
                                    } else {
                                      // In the middle
                                      pageNum = currentTrialPage - 1 + i;
                                    }

                                    return (
                                      <button
                                        key={pageNum}
                                        onClick={() =>
                                          handleTrialPageChange(pageNum)
                                        }
                                        className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                                          currentTrialPage === pageNum
                                            ? "bg-brand text-white z-10"
                                            : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                        }`}
                                      >
                                        {pageNum + 1}
                                      </button>
                                    );
                                  }
                                )}

                                {/* Next page button */}
                                <button
                                  onClick={() =>
                                    handleTrialPageChange(currentTrialPage + 1)
                                  }
                                  disabled={
                                    currentTrialPage ===
                                    apiResponse.clinical_trials_pages - 1
                                  }
                                  className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${
                                    currentTrialPage ===
                                    apiResponse.clinical_trials_pages - 1
                                      ? "text-gray-300 cursor-not-allowed"
                                      : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                  }`}
                                >
                                  <span className="sr-only">Next</span>
                                  <Icon icon="tabler:chevron-right" width="20" height="20" />
                                </button>

                                {/* Last page button */}
                                <button
                                  onClick={() =>
                                    handleTrialPageChange(
                                      apiResponse.clinical_trials_pages - 1
                                    )
                                  }
                                  disabled={
                                    currentTrialPage ===
                                    apiResponse.clinical_trials_pages - 1
                                  }
                                  className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-r-md ${
                                    currentTrialPage ===
                                    apiResponse.clinical_trials_pages - 1
                                      ? "text-gray-300 cursor-not-allowed"
                                      : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                  }`}
                                >
                                  <span className="sr-only">Last</span>
                                  <Icon icon="tabler:chevrons-right" width="20" height="20" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              {/* Capabilities and Area Info Sections are temporarily commented out as requested */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteCardDetailModal;
