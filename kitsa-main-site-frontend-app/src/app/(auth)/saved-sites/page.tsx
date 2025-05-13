"use client";

import { useState, useEffect, useRef } from "react";
import RequireAuth from "@/components/Contexts/RequireAuth";
import ChipItems from "@/components/SharedComponent/ChipItems";
import { useAuth } from "@/components/Contexts/AuthContext";
import Image from "next/image";
import Link from "next/link";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SiteCardDetailModal from "@/app/(site)/site-finder/Mapbox/MapLayerControl/SiteCardDetailModal";
import NLQFilter from "@/app/(site)/site-finder/NLQFilter";

interface SiteProps {
  id: string | number;
  site_id?: string | number;
  profile_id?: string | number;
  name: string;
  city?: string;
  state?: string;
  zip?: string;
  location?: string;
  image?: string;
  activeTrials?: number;
  totalTrials?: number;
  activelyRecruiting?: boolean;
  conditions?: string[];
  sponsors?: string[];
  email?: string;
  phone?: string;
  is_favorite?: boolean;
  recruitment_status?: string;
  isRemoving?: boolean;
}

export default function SavedSitesPage() {
  const { user, token, isAuthenticated } = useAuth();
  const [savedSites, setSavedSites] = useState<SiteProps[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedCards, setExpandedCards] = useState<number[]>([]);
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const dropdownRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const initialFetchDone = useRef(false);

  // Add pagination state
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [totalSites, setTotalSites] = useState<number>(0);

  // Add filter state variables
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sponsorFilter, setSponsorFilter] = useState<string>("");
  const [locationFilterType, setLocationFilterType] = useState<"city" | "state" | "zip">("city");
  const [locationValue, setLocationValue] = useState<string>("");
  const [recruitmentStatus, setRecruitmentStatus] = useState<string>("");

  // Add local state for filter form fields
  const [localCondition, setLocalCondition] = useState(condition);
  const [localSponsor, setLocalSponsor] = useState(sponsorFilter);
  const [localLocationType, setLocalLocationType] = useState(locationFilterType);
  const [localLocation, setLocalLocation] = useState(locationValue);
  const [localRecruitmentStatus, setLocalRecruitmentStatus] = useState(recruitmentStatus);

  // Add state for mobile filters
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Inside the SavedSitesPage component, add these states to manage the modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(null);
  const [selectedSiteName, setSelectedSiteName] = useState<string>("");
  const [selectedSiteData, setSelectedSiteData] = useState<any>({});

  // Effect to handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (openMenu !== null) {
        const dropdownElement = dropdownRefs.current[openMenu];
        if (
          dropdownElement &&
          event.target instanceof Node &&
          !dropdownElement.contains(event.target)
        ) {
          setOpenMenu(null);
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenu]);

  // Update useEffect to initialize filters without URL parameters
  useEffect(() => {
    if (isAuthenticated && token) {
      // Only fetch if not already done to prevent duplicate calls
      if (!initialFetchDone.current) {
        fetchSavedSites(0, pageSize);
        initialFetchDone.current = true;
      }
    } else if (!isAuthenticated) {
      setSavedSites([]);
      setIsLoading(false);
      setCurrentPage(0);
      setTotalPages(1);
      initialFetchDone.current = false; // Reset for future logins
    }
  }, [isAuthenticated, token, pageSize]);

  // Fetch saved sites with pagination and filters
  const fetchSavedSites = async (page = currentPage, limit = pageSize) => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // Build URL parameters
      const params = new URLSearchParams();

      // Add pagination parameters
      params.append("page", page.toString());
      params.append("limit", limit.toString());

      // Add search query if it exists
      if (searchQuery) {
        params.append("q", searchQuery);
        console.log("Adding search query:", searchQuery);
      }

      // Add condition if it exists
      if (condition) {
        params.append("condition", condition);
        console.log("Adding condition:", condition);
      }

      // Add sponsor if it exists
      if (sponsorFilter) {
        params.append("sponsor", sponsorFilter);
        console.log("Adding sponsor:", sponsorFilter);
      }

      // Add location filters if they exist
      if (locationValue) {
        if (locationFilterType === "city") {
          params.append("city", locationValue);
          console.log("Adding city:", locationValue);
        } else if (locationFilterType === "state") {
          params.append("state", locationValue);
          console.log("Adding state:", locationValue);
        } else if (locationFilterType === "zip") {
          params.append("zip", locationValue);
          console.log("Adding zip:", locationValue);
        }
      }

      // Add recruitment status if it exists
      if (recruitmentStatus) {
        params.append("recruitment_status", recruitmentStatus);
        console.log("Adding recruitment status:", recruitmentStatus);
      }

      const response = await fetch(
        `/api/user/saved-sites?${params.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch saved sites");
      }

      const result = await response.json();

      if (
        result.success &&
        result.data &&
        Array.isArray(result.data.saved_sites)
      ) {
        // Transform API data to match our SiteProps interface
        const sites = result.data.saved_sites.map((item: any) => {
          const siteData = item.site || {};
          const location = siteData.location || {};
          const statistics = siteData.statistics || {};

          return {
            id: siteData.profile_id || siteData.id,
            site_id: siteData.id,
            profile_id: siteData.profile_id,
            name: siteData.name || "Unknown Site",
            city: location.city,
            state: location.state,
            zip: location.zip,
            location: [location.city, location.state, location.zip]
              .filter(Boolean)
              .join(", "),
            image: "/images/FeaturedSites/sites-1.png", // Default image
            activeTrials: statistics.active_trials_count || 0,
            totalTrials: statistics.total_trials_count || 0,
            activelyRecruiting: statistics.recruitment_status === "Recruiting",
            conditions: statistics.conditions || [],
            sponsors: statistics.sponsors || [],
            email: siteData.email,
            phone: siteData.phone,
            is_favorite: item.is_favorite || false,
            recruitment_status: statistics.recruitment_status,
          };
        });

        setSavedSites(sites);

        // Update pagination state
        if (result.data.pagination) {
          setTotalPages(result.data.pagination.total_pages || 1);
          setCurrentPage(result.data.pagination.current_page || 0);
          setTotalSites(result.data.pagination.total_sites || 0);
        }
      } else {
        setSavedSites([]);
      }
    } catch (error) {
      console.error("Error fetching saved sites:", error);
      toast.error("Failed to load saved sites. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  // Apply filters function without URL manipulation
  const applyFilters = () => {
    // Update main state with local filter values
    setCondition(localCondition);
    setSponsorFilter(localSponsor);
    setLocationFilterType(localLocationType);
    setLocationValue(localLocation);
    setRecruitmentStatus(localRecruitmentStatus);

    // Reset to first page when applying new filters
    setCurrentPage(0);

    // Fetch sites with new filters
    fetchSavedSites(0, pageSize);

    // Close filter drawer if on mobile
    if (showMobileFilters) {
      setShowMobileFilters(false);
    }
  };

  // Clear filters function without URL manipulation
  const clearFilters = () => {
    // Clear local form state
    setLocalCondition("");
    setLocalSponsor("");
    setLocalLocationType("city");
    setLocalLocation("");
    setLocalRecruitmentStatus("");

    // Clear main state
    setCondition("");
    setSponsorFilter("");
    setLocationFilterType("city");
    setLocationValue("");
    setRecruitmentStatus("");

    // Reset to first page
    setCurrentPage(0);

    // Fetch sites with cleared filters
    fetchSavedSites(0, pageSize);

    // Close filter drawer if on mobile
    if (showMobileFilters) {
      setShowMobileFilters(false);
    }
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchSavedSites(newPage, pageSize);
    }
  };

  // Update the toggleFavorite function to incorporate removal animation
  const toggleFavorite = async (siteId: string | number, index: number) => {
    if (!token || !user) {
      toast.warning("Please log in to manage favorites");
      return;
    }

    try {
      // In the saved sites page, we're only removing favorites
      // So apply removal animation immediately
      const updatedSites = [...savedSites];
      updatedSites[index] = {
        ...updatedSites[index],
        isRemoving: true, // Add visual effect for removal
      };
      setSavedSites(updatedSites);

      // Update client cache to remove the favorite
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(siteId)] = false; // Set to false since we're removing
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      // Call API to toggle favorite status
      const response = await fetch("/api/user/saved-sites", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: Number(user.id),
          site_id: Number(siteId),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite status");
      }

      // Remove from UI after a brief delay for animation
      setTimeout(() => {
        setSavedSites((prev) => prev.filter((site, i) => i !== index));

        // Refresh current page if it becomes empty
        if (savedSites.length === 1 && currentPage > 0) {
          handlePageChange(currentPage - 1);
        } else if (savedSites.length === 1) {
          // Just refresh current page
          fetchSavedSites(currentPage, pageSize);
        }
      }, 300);

      // Show success message
      toast.success("Site removed from saved sites");
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite status");

      // Revert the optimistic update on error
      fetchSavedSites(currentPage, pageSize);
    }
  };

  // Toggle card expansion
  const toggleExpand = (index: number) => {
    if (expandedCards.includes(index)) {
      setExpandedCards(expandedCards.filter((i) => i !== index));
    } else {
      setExpandedCards([...expandedCards, index]);
    }
  };

  // Toggle dropdown menu
  const toggleMenu = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (openMenu === index) {
      setOpenMenu(null);
    } else {
      setOpenMenu(index);
    }
  };

  // Fixed ref callback function
  const setDropdownRef = (index: number) => (el: HTMLDivElement | null) => {
    dropdownRefs.current[index] = el;
  };

  // Add a function to handle opening the modal
  const handleViewSiteDetails = (site: SiteProps) => {
    setSelectedSiteId(site.profile_id || site.id || null);
    setSelectedSiteName(site.name);
    setSelectedSiteData({
      profile_id: site.profile_id || site.id,
      // Add any other data you want to pass to the modal
      name: site.name,
      // Use location data if available
      city: site.city,
      state: site.state,
      zip: site.zip,
      location: site.location,
    });
    setIsModalOpen(true);
  };

  // Render filter content function
  const renderFilterContent = () => (
    <div className="p-3">
      {/* Search Filters Section */}
      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-3">
        Search Filters
      </h4>

      {/* Medical Condition Input */}
      <div className="mb-3">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          Medical Condition
        </label>
        <input
          type="text"
          value={localCondition}
          onChange={(e) => setLocalCondition(e.target.value)}
          placeholder="e.g. Breast Cancer, Diabetes"
          className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
        />
      </div>

      {/* Sponsor Input */}
      <div className="mb-4">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          Sponsor
        </label>
        <input
          type="text"
          value={localSponsor}
          onChange={(e) => setLocalSponsor(e.target.value)}
          placeholder="e.g. Pfizer, NIH"
          className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
        />
      </div>

      {/* Recruitment Status Filter */}
      <div className="mb-4">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          Recruitment Status
        </label>
        <div className="relative">
          <select
            value={localRecruitmentStatus}
            onChange={(e) => setLocalRecruitmentStatus(e.target.value)}
            className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all appearance-none pr-10"
          >
            <option value="">All Status</option>
            <option value="Recruiting">Actively Recruiting</option>
            <option value="Not Recruiting">Not Recruiting</option>
            <option value="Completed">Completed</option>
            <option value="Withdrawn">Withdrawn</option>
            <option value="Suspended">Suspended</option>
            <option value="Terminated">Terminated</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-200 dark:bg-gray-700 my-4"></div>

      {/* Location Filters Section */}
      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-2">
        Location Filters
      </h4>

      {/* Location Type Selector */}
      <div className="mb-3">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          Filter by
        </label>
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${localLocationType === "city"
              ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
              }`}
            onClick={() => setLocalLocationType("city")}
          >
            City
          </button>
          <button
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${localLocationType === "state"
              ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
              }`}
            onClick={() => setLocalLocationType("state")}
          >
            State
          </button>
          <button
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${localLocationType === "zip"
              ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
              }`}
            onClick={() => setLocalLocationType("zip")}
          >
            ZIP
          </button>
        </div>
      </div>

      {/* Location Value Input */}
      <div className="py-1 mb-2">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          {localLocationType === "city"
            ? "Enter city name"
            : localLocationType === "state"
              ? "Enter state name"
              : "Enter ZIP code"}
        </label>
        <input
          type="text"
          value={localLocation}
          onChange={(e) => setLocalLocation(e.target.value)}
          placeholder={
            localLocationType === "city"
              ? "e.g. San Francisco"
              : localLocationType === "state"
                ? "e.g. California"
                : "e.g. 94103"
          }
          className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
        />
        {localLocationType === "zip" && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
            Enter a ZIP code
          </p>
        )}
      </div>

      {/* Filter Action Buttons */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={clearFilters}
          className="flex-1 py-2 px-4 rounded-[10px] text-sm font-medium text-primary bg-white hover:bg-secondary-50 active:bg-secondary-100 focus:ring-2 focus:ring-offset-2 border-[1px] border-gray-300 transition-colors duration-300"
        >
          Clear Filter
        </button>
        <button
          onClick={applyFilters}
          className="flex-1 py-2 px-4 border border-transparent rounded-[10px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300"
        >
          Apply Filter
        </button>
      </div>
    </div>
  );

  return (
    <RequireAuth>
      <div className="flex mx-auto p-0 md:p-4 bg-gray-100">
        {/* Title */}
        <h1 className="text-xl md:text-h4 text-secondary-900 font-semibold" style={{ paddingBottom: 0 }}>
          Saved Sites
        </h1>
      </div>
      <div className="flex flex-col md:flex-row justify-center mx-auto p-0 md:p-4 bg-gray-100 min-h-screen">
        {/* Mobile Filter Toggle Button */}
        <div className="md:hidden w-full mb-4 z-50 px-4">
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full py-2 px-4 bg-white rounded-[10px] border border-gray-300 shadow-sm flex justify-between items-center"
          >
            <span className="text-gray-700 font-medium">Filters</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 text-gray-500 transform transition-transform ${showMobileFilters ? "rotate-180" : ""
                }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {/* Mobile Filters Panel */}
          {showMobileFilters && (
            <div className="w-full bg-white rounded-[10px] p-4 mt-2 shadow-md">
              {renderFilterContent()}
            </div>
          )}
        </div>

        {/* Left sidebar - Hidden on mobile */}
        <div className="hidden md:block w-80 bg-white rounded-[10px] p-4 flex flex-col space-y-4 h-fit">
          {renderFilterContent()}
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top search NLQFilter */}
          <div className="relative mb-4 mx-4 md:mx-6 bg-white z-10 rounded-[10px]">
            <NLQFilter
              searchQuery={searchQuery}
              setSearchQuery={(query) => {
                setSearchQuery(query);
              }}
              onSubmit={(query) => {
                setSearchQuery(query);
                setCurrentPage(0);
                setSavedSites([]);
                setIsLoading(true);
                fetchSavedSites(0, pageSize);
              }}
              fullwidth={true}
            />
          </div>

          {/* Main content area with scrolling */}
          <div className="flex-1 overflow-hidden flex flex-col px-4 pt-4 mt-2 md:mt-4 md:ml-6">
            {/* Active filters */}
            <div className="flex flex-wrap gap-2 mt-2 mb-4">
              {locationValue && locationFilterType === "state" && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>State: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
                      setLocalLocation("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {locationValue && locationFilterType === "city" && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>City: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
                      setLocalLocation("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {locationValue && locationFilterType === "zip" && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>ZIP: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
                      setLocalLocation("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {condition && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>Condition: {condition}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setCondition("");
                      setLocalCondition("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {sponsorFilter && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>Sponsor: {sponsorFilter}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setSponsorFilter("");
                      setLocalSponsor("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {recruitmentStatus && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>Status: {recruitmentStatus}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setRecruitmentStatus("");
                      setLocalRecruitmentStatus("");
                      fetchSavedSites(currentPage, pageSize);
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {/* Site cards - This is the scrollable container */}
            <div 
              className="overflow-y-auto flex-1 pr-4 md:pr-0 pb-4"
              style={{
                scrollBehavior: 'smooth',
                overscrollBehavior: 'auto',
                WebkitOverflowScrolling: 'touch',
                height: 'calc(100vh - 270px)' // Adjust this value based on your layout
              }}
            >
              {isLoading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-gray-600 font-medium">
                      Loading saved sites...
                    </p>
                  </div>
                </div>
              ) : savedSites.length > 0 ? (
                <div className="space-y-4">
                  {savedSites.map((site, index) => (
                    <div
                      key={site.id}
                      className={`md:mr-1 bg-white rounded-2xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] transition-all duration-300 ease-in-out hover:shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.05),0_4px_12px_-2px_rgba(0,0,0,0.3)] hover:-translate-y-1 hover:z-10 relative ${site.isRemoving ? "opacity-50 scale-95" : ""
                        }`}
                    >
                      {/* Card Content */}
                      <div className="p-3 md:p-4 flex flex-col md:flex-row md:items-center">
                        {/* Left side - Image - Vertically centered */}
                        <div className="w-full md:w-24 h-20 mb-3 md:mb-0 md:mr-4 rounded-md overflow-hidden flex-shrink-0 flex items-center">
                          <div className="flex md:block w-full">
                            <Image
                              src={site.image || "/images/mock-default.png"}
                              alt={site.name}
                              width={100}
                              height={80}
                              className="object-cover w-24 h-20 md:w-full md:h-full"
                            />

                            {/* Mobile Actions - Displayed only on mobile */}
                            <div className="flex md:hidden ml-auto space-x-2 items-start">
                              {/* Heart/Favorite button */}
                              <button
                                className={`text-blue-500 p-1 mt-2 ${site.isRemoving ? "opacity-50" : ""
                                  }`}
                                onClick={() => site.site_id !== undefined && toggleFavorite(site.site_id, index)}
                                aria-label="Remove from saved sites"
                                title="Remove from saved sites"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6"
                                  fill="#ed8936"
                                  viewBox="0 0 24 24"
                                  stroke="#ed8936"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={0.5}
                                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                  />
                                </svg>
                              </button>

                              {/* More options dropdown */}
                              <div className="relative mt-2">
                                <button
                                  className="text-gray-500 p-1"
                                  onClick={(e) => toggleMenu(index, e)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                    />
                                  </svg>
                                </button>
                              </div>
                              {/* Dropdown menu */}
                              {openMenu === index && <div ref={setDropdownRef(index)}></div>}
                            </div>
                          </div>
                        </div>

                        {/* Content wrapper for better mobile layout */}
                        <div className="w-full flex flex-col md:flex-row">
                          {/* Middle - Main content */}
                          <div className="flex-grow pr-0 md:pr-4 flex flex-col justify-center mb-3 md:mb-0">
                            {/* Title row */}
                            <div className="mb-1">
                              <h2 className="text-base md:text-body-lg font-bold text-secondary-900 md:pr-0 line-clamp-2">
                                {site.name}
                              </h2>
                            </div>

                            {/* Location */}
                            <div className="flex items-center text-body-sm text-secondary-900">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 mr-1 flex-shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              <span className="truncate">{site.location}</span>
                            </div>

                            {/* Contacts Section - Always visible */}
                            <div className="flex items-center space-x-4 mt-2">
                              {site.email && (
                                <div className="flex items-center text-body-sm text-secondary-900">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 mr-1 flex-shrink-0"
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
                                  <span className="truncate">{site.email}</span>
                                </div>
                              )}
                              {site.phone && (
                                <div className="flex items-center text-body-sm text-secondary-900">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 mr-1 flex-shrink-0"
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
                                  {site.phone}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Trial info - adjusted for mobile and desktop layout */}
                          <div className="flex flex-row md:flex-col md:items-start justify-between md:justify-center md:space-y-2 md:mr-32 lg:mr-48 mb-3 md:mb-0">
                            <div className="flex items-center text-brand">
                              {/* Multiuser icon for Active Trials */}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 mr-1 flex-shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                                />
                              </svg>
                              <span className="text-body-sm font-semibold whitespace-nowrap">
                                {site.activeTrials} Active Trials
                              </span>
                            </div>
                            <div className="flex items-center text-secondary-900">
                              {/* Circle check icon for Total Trials */}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 mr-1 flex-shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <span className="text-body-sm font-medium whitespace-nowrap">
                                {site.totalTrials} Total Trials
                              </span>
                            </div>
                          </div>

                          {/* Right side - Actions - Desktop only */}
                          <div className="hidden md:flex md:flex-col items-end space-y-4 ml-2">
                            {/* Top row with heart button and dropdown menu */}
                            <div className="flex items-start space-x-2">
                              {/* Heart/Favorite button */}
                              <button
                                className={`text-blue-500 p-1 transition-all duration-200 transform hover:scale-110 ${site.isRemoving ? "opacity-50" : ""
                                  }`}
                                onClick={() => site.site_id !== undefined && toggleFavorite(site.site_id, index)}
                                aria-label="Remove from saved sites"
                                title="Remove from saved sites"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6"
                                  fill="#ed8936"
                                  viewBox="0 0 24 24"
                                  stroke="#ed8936"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={0.5}
                                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                  />
                                </svg>
                              </button>

                              {/* More options dropdown */}
                              <div className="relative">
                                <button
                                  className="text-gray-500 p-1"
                                  onClick={(e) => toggleMenu(index, e)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                    />
                                  </svg>
                                </button>

                                {/* Dropdown menu */}
                                {openMenu === index && <div ref={setDropdownRef(index)}></div>}
                              </div>
                            </div>

                            {/* Expand/Collapse button - Desktop */}
                            <button
                              className="text-gray-500 p-1"
                              onClick={() => toggleExpand(index)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-6 w-6 transform ${expandedCards.includes(index) ? "rotate-180" : ""
                                  }`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Mobile Expand button - outside of main flex container */}
                      <div className="flex md:hidden justify-center border-t border-gray-100 py-2">
                        <button
                          className="text-gray-500 flex items-center justify-center w-full"
                          onClick={() => toggleExpand(index)}
                        >
                          <span className="mr-1 text-sm">
                            {expandedCards.includes(index)
                              ? "Hide Details"
                              : "Show Details"}
                          </span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-5 w-5 transform ${expandedCards.includes(index) ? "rotate-180" : ""
                              }`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Recruitment Status Badge */}
                      {site.recruitment_status && site.recruitment_status !== "Unknown" && (
                        <div className="absolute right-0 md:right-20 lg:right-28 top-0 z-10">
                          <div
                            className={`text-white text-label-xs text-bold px-3 py-2 mr-0 rounded-bl-lg rounded-br-lg h-[23px] flex items-center ${site.recruitment_status === "Recruiting"
                              ? "bg-orange-600"
                              : site.recruitment_status === "Not Recruiting"
                                ? "bg-gray-600"
                                : site.recruitment_status === "Completed"
                                  ? "bg-blue-600"
                                  : site.recruitment_status === "Withdrawn"
                                    ? "bg-red-600"
                                    : site.recruitment_status === "Suspended"
                                      ? "bg-yellow-600"
                                      : site.recruitment_status === "Terminated"
                                        ? "bg-red-700"
                                        : "bg-orange-600"
                              }`}
                            style={{ padding: "8px 12px" }}
                          >
                            {site.recruitment_status === "Recruiting"
                              ? "Actively Recruiting"
                              : site.recruitment_status}
                          </div>
                        </div>
                      )}

                      {/* Actively Recruiting Ribbon - if no recruitment_status */}
                      {site.activelyRecruiting && !site.recruitment_status && (
                        <div className="absolute right-0 md:right-20 lg:right-28 top-0 z-10">
                          <div
                            className="bg-orange-600 text-white text-label-xs text-bold px-3 py-2 mr-0 rounded-bl-lg rounded-br-lg h-[23px] flex items-center"
                            style={{ padding: "8px 12px" }}
                          >
                            Actively Recruiting
                          </div>
                        </div>
                      )}

                      {/* Expanded details - only shown when card is expanded */}
                      {expandedCards.includes(index) && (
                        <div className="px-3 md:px-4 pb-4 pt-2 border-t border-gray-100">
                          <div className="space-y-4">
                            {/* View Details Button row */}
                            <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                              <div className="mb-4 md:mb-0">
                                {/* We already show contact info in the main card now */}
                              </div>

                              {/* View Details Button */}
                              <button
                                onClick={() => handleViewSiteDetails(site)}
                                className="w-full md:w-auto py-2 md:py-1 px-4 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 text-sm font-medium transition-colors"
                              >
                                View Site Details
                              </button>
                            </div>

                            {/* Conditions Section */}
                            <div>
                              {site.conditions && site.conditions.length > 0 && (
                                <>
                                  <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                                    Conditions:
                                  </h3>
                                  <ChipItems items={site.conditions} />
                                </>
                              )}
                            </div>

                            {/* Sponsors Section */}
                            <div>
                              {site.sponsors && site.sponsors.length > 0 && (
                                <>
                                  <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                                    Sponsors Worked for:
                                  </h3>
                                  <ChipItems
                                    items={site.sponsors}
                                    chipColor="warning"
                                  />
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                // Empty state when no saved sites
                <div className="flex flex-col items-center justify-center h-[calc(100vh-300px)] text-center px-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ed8936"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mb-4"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                  <h2 className="text-xl font-semibold mb-2">No Saved Sites Yet</h2>
                  <p className="text-gray-600 mb-6 max-w-md">
                    You haven't added any sites to your favorites. Start exploring
                    and click the heart icon to add sites to your favorites.
                  </p>
                  <Link
                    href="/site-finder"
                    className="px-6 py-2 bg-brand text-white rounded-md hover:bg-brand-600 transition-colors"
                  >
                    Explore Sites
                  </Link>
                </div>
              )}
            </div>

            {/* Pagination wrapper - positioned at the bottom */}
            {savedSites.length > 0 && !isLoading && (
              <div className="mt-4 mb-6 flex flex-col items-end">
                {/* Pagination Status Indicator */}
                {totalSites > 0 && (
                  <div className="mb-2 text-sm text-gray-600">
                    Showing {Math.min(currentPage * pageSize + 1, totalSites)} to{" "}
                    {Math.min((currentPage + 1) * pageSize, totalSites)} of{" "}
                    {totalSites} Sites
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center">
                    {/* Page size selector */}
                    {totalSites > 10 && (
                      <div className="flex items-center text-sm text-gray-600 mr-4">
                        <span>Show</span>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            const newSize = Number(e.target.value);
                            setPageSize(newSize);
                            fetchSavedSites(0, newSize);
                          }}
                          className="mx-2 p-1 border rounded"
                        >
                          <option value="10">10</option>
                          <option value="20">20</option>
                          <option value="30">30</option>
                          <option value="50">50</option>
                          <option value="100">100</option>
                        </select>
                        <span>per page</span>
                      </div>
                    )}

                    <div className="inline-flex items-center rounded-md shadow-sm bg-white">
                      {/* First page button */}
                      <button
                        onClick={() => handlePageChange(0)}
                        disabled={currentPage === 0}
                        className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-l-md ${currentPage === 0
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                          }`}
                      >
                        <span className="sr-only">First</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M15.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 010 1.414zm-6 0a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 011.414 1.414L5.414 10l4.293 4.293a1 1 0 010 1.414z"
                          />
                        </svg>
                      </button>

                      {/* Previous page button */}
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0}
                        className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${currentPage === 0
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                          }`}
                      >
                        <span className="sr-only">Previous</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>

                      {/* Page number buttons */}
                      {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
                        // Logic to show current page and neighbors
                        let pageNum;

                        if (totalPages <= 3) {
                          // If 3 or fewer pages, show all
                          pageNum = i;
                        } else if (currentPage < 2) {
                          // If near the start
                          pageNum = i;
                        } else if (currentPage > totalPages - 2) {
                          // If near the end
                          pageNum = totalPages - 3 + i;
                        } else {
                          // In the middle
                          pageNum = currentPage - 1 + i;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${currentPage === pageNum
                              ? "bg-brand text-white z-10"
                              : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                              }`}
                          >
                            {pageNum + 1}
                          </button>
                        );
                      })}

                      {/* Next page button */}
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages - 1}
                        className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${currentPage === totalPages - 1
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                          }`}
                      >
                        <span className="sr-only">Next</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M7.293 14.707a1 1 0 010-1.414L10.586 10l-3.293-3.293a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>

                      {/* Last page button */}
                      <button
                        onClick={() => handlePageChange(totalPages - 1)}
                        disabled={currentPage === totalPages - 1}
                        className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-r-md ${currentPage === totalPages - 1
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                          }`}
                      >
                        <span className="sr-only">Last</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 15.707a1 1 0 010-1.414L8.586 10 4.293 6.707a1 1 0 011.414-1.414l5 5a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                          <path
                            fillRule="evenodd"
                            d="M10.293 15.707a1 1 0 010-1.414L14.586 10l-4.293-3.293a1 1 0 111.414-1.414l5 5a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <ToastContainer position="bottom-right" autoClose={5000} limit={3} />
      <SiteCardDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        facilityId={selectedSiteId || undefined}
        facilityName={selectedSiteName}
        facilityData={selectedSiteData}
      />
    </RequireAuth>
  );
}