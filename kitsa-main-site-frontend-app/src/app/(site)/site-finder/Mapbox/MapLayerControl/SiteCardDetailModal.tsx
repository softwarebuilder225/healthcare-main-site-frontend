"use client";

import React, { useEffect, useRef, useState } from "react";
import HeaderLink from "@/components/Layout/Header/Navigation/HeaderLink";
import ChipItems from "@/components/SharedComponent/ChipItems";
import Table from "@/components/SharedComponent/Table";
import { HeaderItem } from "@/types/menu";
import { ColumnDef } from "@tanstack/react-table";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { toast } from "react-toastify";

// Updated trialColumns with more appealing styling and additional data
const trialColumns: ColumnDef<any>[] = [
  // ID and Basic Info
  {
    accessorKey: "nct_id",
    header: "NCT ID",
    cell: ({ row }) => (
      <a
        href={`https://clinicaltrials.gov/study/${row.original.nct_id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline font-medium"
      >
        {row.original.nct_id}
      </a>
    ),
    size: 130,
  },
  {
    accessorKey: "brief_title",
    header: "Brief Title",
    cell: ({ row }) => (
      <div className="max-w-md">
        <p
          className="text-sm font-medium text-gray-800 line-clamp-2"
          title={row.original.brief_title}
        >
          {row.original.brief_title}
        </p>
      </div>
    ),
    size: 300,
  },
  {
    accessorKey: "official_title",
    header: "Official Title",
    cell: ({ row }) => (
      <div className="max-w-md">
        <p
          className="text-sm text-gray-700 line-clamp-2"
          title={row.original.official_title}
        >
          {row.original.official_title || "N/A"}
        </p>
      </div>
    ),
    size: 250,
  },

  // Study Dates
  {
    accessorKey: "start_date",
    header: "Start Date",
    cell: ({ row }) => {
      const startDate = row.original.start_date
        ? new Date(row.original.start_date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "N/A";

      return <span className="text-sm text-gray-600">{startDate}</span>;
    },
  },
  {
    accessorKey: "completion_date",
    header: "Completion Date",
    cell: ({ row }) => {
      const completionDate = row.original.completion_date
        ? new Date(row.original.completion_date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "N/A";

      return <span className="text-sm text-gray-600">{completionDate}</span>;
    },
    size: 150,
  },

  // Study Type and Status
  {
    accessorKey: "study_type",
    header: "Study Type",
    cell: ({ row }) => (
      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700">
        {row.original.study_type || "N/A"}
      </span>
    ),
    size: 140,
  },
  {
    accessorKey: "phase",
    header: "Phase",
    cell: ({ row }) => (
      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700">
        {row.original.phase || "N/A"}
      </span>
    ),
  },
  {
    accessorKey: "overall_status",
    header: "Status",
    cell: ({ row }) => (
      <span
        className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium 
        ${
          row.original.overall_status === "RECRUITING"
            ? "bg-green-100 text-green-800"
            : row.original.overall_status === "COMPLETED"
            ? "bg-blue-100 text-blue-800"
            : row.original.overall_status === "ACTIVE_NOT_RECRUITING"
            ? "bg-yellow-100 text-yellow-800"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {row.original.overall_status?.toLowerCase().replace(/_/g, " ") || "N/A"}
      </span>
    ),
  },

  // Conditions and Sponsors
  {
    accessorKey: "conditions",
    header: "Conditions",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1 max-w-xs">
        {row.original.conditions?.length > 0 ? (
          <ChipItems items={row.original.conditions} size="small" />
        ) : (
          <span className="text-gray-500 text-sm">N/A</span>
        )}
      </div>
    ),
    size: 200,
  },
  {
    accessorKey: "sponsors",
    header: "Sponsors",
    cell: ({ row }) => (
      <div className="text-sm">
        {row.original.sponsors?.length > 0 ? (
          <ChipItems items={row.original.sponsors} size="small" />
        ) : (
          <span className="text-gray-500">N/A</span>
        )}
      </div>
    ),
    size: 350,
  },

  // Contact Information
  {
    accessorKey: "central_contacts",
    header: "Central Contacts",
    cell: ({ row }) => {
      const contacts = row.original.central_contacts;

      if (!contacts || contacts.length === 0) {
        return <span className="text-gray-500">N/A</span>;
      }

      return (
        <div className="space-y-2 max-w-md">
          {contacts.map((contact: any, idx: number) => (
            <div key={idx} className="text-xs">
              {contact.name && (
                <div className="font-medium">{contact.name}</div>
              )}
              {contact.role && (
                <div className="text-gray-600">{contact.role}</div>
              )}
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="text-blue-600 hover:underline"
                >
                  {contact.email}
                </a>
              )}
              {contact.phone && <div>{contact.phone}</div>}
            </div>
          ))}
        </div>
      );
    },
  },

  // Investigators
  {
    accessorKey: "investigators",
    header: "Investigators",
    cell: ({ row }) => {
      const investigators = row.original.investigators;

      if (!investigators || investigators.length === 0) {
        return <span className="text-gray-500">N/A</span>;
      }

      return (
        <div className="space-y-2 max-w-md">
          {investigators.map((investigator: any, idx: number) => (
            <div key={idx} className="text-xs">
              {investigator.name && (
                <div className="font-medium">{investigator.name}</div>
              )}
              {investigator.role && (
                <div className="text-gray-600">{investigator.role}</div>
              )}
            </div>
          ))}
        </div>
      );
    },
  },
];

interface SiteCardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
  facilityData?: any;
}

const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
  facilityData = {},
}) => {
  // Add state for loading and site data
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [apiResponse, setApiResponse] = useState<any>(null);

  // Add state for favorite status
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // Create refs for each section
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<Slider | null>(null);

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

  // Fetch site details function
  const fetchSiteDetails = async (kitsaId: string | number) => {
    if (!kitsaId) {
      setError("Missing Kitsa ID required to fetch site details");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log(`Fetching details for site with Kitsa ID: ${kitsaId}`);

      // Get auth token from localStorage
      const token = localStorage.getItem("auth-token");
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Call the API endpoint with site_id parameter
      const response = await fetch(`/api/site/detail?site_id=${kitsaId}`, {
        method: "GET",
        headers,
      });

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

  // Fetch site details when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Get Kitsa ID from facility data, or fall back to facilityId
    const kitsaId = facilityData?.kitsa_id || facilityData?.id || facilityId;
    fetchSiteDetails(kitsaId);
  }, [isOpen, facilityData, facilityId]);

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

  console.log("apiResponse: ", apiResponse);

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
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? "#ed8936" : "none"}
                  stroke={isFavorite ? "#ed8936" : "currentColor"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span className="md:inline hidden">
                  {isFavorite ? "Saved" : "Save"}
                </span>
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                  <polyline points="16 6 12 2 8 6"></polyline>
                  <line x1="12" y1="2" x2="12" y2="15"></line>
                </svg>
                <span className="md:inline hidden">Share</span>
              </button>
              <button className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="1"></circle>
                  <circle cx="19" cy="12" r="1"></circle>
                  <circle cx="5" cy="12" r="1"></circle>
                </svg>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 text-red-500 mx-auto mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-red-800 mb-2">
                  Error Loading Data
                </h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      // Reset error and retry fetching data
                      setError(null);

                      // Call fetchSiteDetails again
                      const kitsaId =
                        facilityData?.kitsa_id ||
                        facilityData?.id ||
                        facilityId;
                      if (kitsaId) {
                        fetchSiteDetails(kitsaId);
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
                <h2 className="text-2xl font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Site Details
                </h2>

                <div className="p-2">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Organization Info */}
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
                      <div className="border-l-4 border-blue-600 pl-4 mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">
                          {apiResponse?.locations?.[0]?.name ||
                            apiResponse?.kitsa_id ||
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
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 inline mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                            </svg>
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
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                              />
                            </svg>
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
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9-3-9m-9 9a9 9 0 019-9"
                              />
                            </svg>
                            Website
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Right Column - Contact Person */}
                    {apiResponse?.contacts?.length > 0 && (
                      <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
                        <div className="border-l-4 border-green-500 pl-4 mb-4">
                          <h2 className="text-xl font-semibold text-gray-800 mb-2">
                            Primary Contact
                          </h2>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <div className="flex items-center mb-4">
                            <div className="bg-green-100 p-1.5 rounded-full mr-4">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-green-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-800">
                              {apiResponse?.contacts?.[0]?.name || "N/A"}
                            </h3>
                          </div>

                          <div className="pl-2">
                            {apiResponse?.contacts?.email && (
                              <p className="flex items-center text-gray-700 mb-3">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-5 w-5 mr-3 text-green-600"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                  />
                                </svg>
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
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-5 w-5 mr-3 text-green-600"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                  />
                                </svg>
                                {apiResponse?.contacts?.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Therapeutic Areas */}
                  {apiResponse?.therapeutic_areas &&
                    apiResponse.therapeutic_areas.length > 0 && (
                      <div className="mt-8 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                          Therapeutic Areas
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems
                            items={apiResponse.therapeutic_areas}
                            size="small"
                          />
                        </div>
                      </div>
                    )}

                  {/* Conditions Section - Updated to show trial counts with ChipItems */}
                  {(() => {
                    if (!apiResponse?.all_conditions?.length) return null;

                    // Format conditions for ChipItems
                    const formattedconditions = apiResponse.all_conditions.map((condition: { condition_name: string; trial_count: number }) => 
                      `${condition.condition_name} (${condition.trial_count})`
                    );

                    return (
                      <div className="mt-6 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                          Conditions
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedconditions} size="small" />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Sponsors Section - Updated to show trial counts with ChipItems */}
                  {(() => {
                    if (!apiResponse?.all_sponsors?.length) return null;

                    // Format sponsors for ChipItems
                    const formattedSponsors = apiResponse.all_sponsors.map((sponsor: { sponser_name: string; trial_count: number }) => 
                      `${sponsor.sponser_name} (${sponsor.trial_count})`
                    );

                    return (
                      <div className="mt-6 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                          Sponsors
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedSponsors} size="small" />
                        </div>
                      </div>
                    );
                  })()}

                  {/* After the Sponsors section, add this Statistics section */}
                  {apiResponse?.statistics &&
                    Object.keys(apiResponse.statistics).length > 0 && (
                      <div className="mt-6 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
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
                      </div>
                    )}
                </div>
              </div>

              {/* Trials Section */}
              {apiResponse?.clinical_trials &&
                apiResponse.clinical_trials.length > 0 && (
                  <div className="p-5 mb-8" id="trials">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
                      Trials
                    </h2>

                    <div>
                      {/* Updated Table component for displaying clinical trials */}
                      <div className="px-2.5 mb-8">
                        <h3 className="text-lg font-semibold mb-4">
                          Clinical Trials ({apiResponse.clinical_trials.length})
                        </h3>

                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                          <Table
                            columns={trialColumns}
                            data={apiResponse.clinical_trials}
                            totalColumns={apiResponse.clinical_trials.length}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-4 px-2.5">
                        {apiResponse.clinical_trials.map(
                          (trial: any, index: number) => (
                            <div
                              key={index}
                              className="p-5 rounded-lg border border-gray-200 bg-white relative"
                            >
                              <div
                                className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium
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
                                  className="text-blue-600 hover:underline"
                                >
                                  {trial.nct_id}
                                </a>
                              </h3>
                              <p className="text-gray-600 mb-1">
                                {trial.brief_title}
                              </p>
                              {trial.conditions &&
                                trial.conditions.length > 0 && (
                                  <div className="mb-1">
                                    <ChipItems items={trial.conditions} />
                                  </div>
                                )}
                              <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                                {trial.phase && <span>{trial.phase}</span>}
                                {trial.start_date && trial.completion_date && (
                                  <span>
                                    {formatDate(trial.start_date)} to{" "}
                                    {formatDate(trial.completion_date)}
                                  </span>
                                )}
                                {trial.sponsors &&
                                  trial.sponsors.length > 0 && (
                                    <span>
                                      Sponsor: {trial.sponsors.join(", ")}
                                    </span>
                                  )}
                              </div>
                              {trial.official_title && (
                                <div className="text-gray-600 leading-relaxed">
                                  {trial.official_title}
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </div>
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
