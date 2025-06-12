"use client";

import { useState, useEffect, useRef } from "react";
import RequireAuth from "@/components/Contexts/RequireAuth";
import ChipItems from "@/components/SharedComponent/ChipItems";
import { useAuth } from "@/components/Contexts/AuthContext";
import { getSavedSites, updateSavedSite } from "@/app/api/user/saved-sites";
import { SiteProps } from "@/types/sites/saved-site";
import Image from "next/image";
import Link from "next/link";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SiteCardDetailModal from "@/app/(site)/s/Mapbox/MapLayerControl/SiteCardDetailModal";
import FilterMenu from "./FilterMenu";
import FilterSidebar from "@/components/Sites/FilterSidebar";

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
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalSites, setTotalSites] = useState<number>(0);

  // Add filter state variables
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [condition, setCondition] = useState<string>("");
  const [sponsor, setSponsor] = useState<string>("");
  const [facilityName, setFacilityName] = useState<string>("");
  const [nctID, setNctID] = useState<string>("");
  const [locationType, setLocationType] = useState<"city" | "state" | "zip">(
    "state"
  );
  const [locationValue, setLocationValue] = useState<string>("");
  const [recruitmentStatus, setRecruitmentStatus] = useState<string>("");

  // Add state for mobile filters
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Inside the SavedSitesPage component, add these states to manage the modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(
    null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>("");
  // const [selectedSiteData, setSelectedSiteData] = useState<any>({});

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

  useEffect(() => {
    if (filterMetadata) {
      // Update condition if it exists in applied filters
      if (
        filterMetadata?.conditions &&
        filterMetadata?.conditions?.length > 0
      ) {
        setCondition(filterMetadata.conditions[0]);
      }

      // Update sponsor if it exists in applied filters
      if (filterMetadata?.sponsors && filterMetadata?.sponsors.length > 0) {
        setSponsor(filterMetadata.sponsors[0]);
      }

      // Update FacilityName if it exists in applied filters
      if (filterMetadata?.facility_name) {
        setFacilityName(filterMetadata.facility_name);
      }

      // Update NCT ID if it exists in applied filters
      if (filterMetadata?.nct_id) {
        setNctID(filterMetadata.nct_id);
      }

      if (filterMetadata?.state) {
        setLocationType("state");
        setLocationValue(filterMetadata.state);
      } else if (filterMetadata?.city) {
        setLocationType("city");
        setLocationValue(filterMetadata.city);
      } else if (filterMetadata?.zip) {
        setLocationType("zip");
        setLocationValue(filterMetadata.zip);
      }
    }
  }, [filterMetadata]);

  // Fetch saved sites with pagination and filters
  const fetchSavedSites = async (page = currentPage, limit = pageSize) => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // Build URL parameters
      const data = {
        page: page,
        limit: limit,
        conditions: condition,
        sponsors: sponsor,
        facility_name: facilityName,
        nct_id: nctID,
        location_type: locationType,
        location_value: locationValue,
        recruitment_status: recruitmentStatus,
      };

      const response = await getSavedSites(data);

      if (response?.status !== "success") {
        throw new Error(response?.message || "Failed to fetch saved sites");
      }

      if (response?.data && Array.isArray(response.data.saved_sites)) {
        // Transform API data to match our SiteProps interface
        const sites = response.data.saved_sites.map((item: any) => {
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
            conditions: statistics.conditions || [],
            sponsors: statistics.sponsors || [],
            email: siteData.email,
            phone: siteData.phone,
            is_favorite: item.is_favorite || false,
            recruitment_status: statistics.recruitment_status,
          };
        });

        setSavedSites(sites);

        setFilterMetadata(response.data.filters);

        // Update pagination state
        if (response.data.pagination) {
          const pagination = response.data.pagination || {};
          setTotalSites(pagination.total_items || 0);
          setTotalPages(pagination.total_pages || 1);
          setCurrentPage(pagination.current_page || 0);
          setPageSize(pagination.page_size || pageSize);
        }
      } else {
        setSavedSites([]);
      }
    } catch (error) {
      console.error("Error fetching saved sites:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to load saved sites."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Apply filters function without URL manipulation
  const applyFilters = () => {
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
    // Clear main state
    setCondition("");
    setSponsor("");
    setFacilityName("");
    setNctID("");
    setLocationType("state");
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

      const response = await updateSavedSite({
        user_id: Number(user.id),
        site_id: Number(siteId),
      });
      if (response?.status !== "success") {
        throw new Error(
          response?.message || "Failed to update favorite status"
        );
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
    // setSelectedSiteData({
    //   profile_id: site.profile_id || site.id,
    //   // Add any other data you want to pass to the modal
    //   name: site.name,
    //   // Use location data if available
    //   city: site.city,
    //   state: site.state,
    //   zip: site.zip,
    //   location: site.location,
    // });
    setIsModalOpen(true);
  };

  const [openFilterSidebar, setOpenFilterSidebar] = useState(false);

  return (
    <RequireAuth>
      <FilterSidebar
        showFilter={openFilterSidebar}
        setOpenFilterSidebar={setOpenFilterSidebar}
        availableConditions={[]} // or your available conditions array
        availableSponsors={[]} // or your available sponsors array
        selectedCondition={condition}
        selectedSponsor={sponsor}
        selectedFacilityName={facilityName}
        selectedNctID={nctID}
        selectedLocationType={locationType}
        selectedLocationValue={locationValue}
        onConditionChange={setCondition}
        onSponsorChange={setSponsor}
        onFacilityNameChange={setFacilityName}
        onNctIDChange={setNctID}
        onLocationTypeChange={(v) =>
          setLocationType(v as "city" | "state" | "zip")
        }
        onLocationValueChange={setLocationValue}
        onReset={clearFilters}
        onApply={applyFilters}
        isFiltersLoading={isLoading}
      >
        {/* FilterMenu at the very top, no extra margin */}
        <div className="w-full" style={{ height: "72px" }}>
          <FilterMenu
            selectedCondition={condition}
            selectedSponsor={sponsor}
            selectedFacilityName={facilityName}
            selectedNctID={nctID}
            selectedLocationValue={locationValue}
            isFiltersLoading={isLoading}
            openFilterSidebar={openFilterSidebar}
            setOpenFilterSidebar={setOpenFilterSidebar}
            availableConditions={[]} // or your available conditions array
            availableSponsors={[]} // or your available sponsors array
          />
        </div>

        {/* Main content area - Full height container with proper bottom spacing for pagination */}
        <div className="container mx-auto flex-1 flex flex-col h-full">
          {/* Content wrapper with proper spacing */}
          <div className="flex-1 flex flex-col pt-4 mt-2 md:mt-4 md:ml-6 h-full pb-28">
            {/* Active filters - Fixed height */}
            <div className="flex flex-wrap gap-2 mb-4 flex-shrink-0">
              {locationValue && locationType && (
                <div className="mb-4 px-2 md:px-0">
                  <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                    <span>
                      {locationType.toUpperCase()}: {locationValue}
                    </span>
                    <button
                      className="ml-2 text-blue-800"
                      onClick={() => {
                        setLocationValue("");
                        setLocationType("state");
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {condition && (
                <div className="mb-4 px-2 md:px-0">
                  <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                    <span>Condition: {condition}</span>
                    <button
                      className="ml-2 text-blue-800"
                      onClick={() => {
                        setCondition("");
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {sponsor && (
                <div className="mb-4 px-2 md:px-0">
                  <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                    <span>Sponsor: {sponsor}</span>
                    <button
                      className="ml-2 text-blue-800"
                      onClick={() => {
                        setSponsor("");
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {facilityName && (
                <div className="mb-4 px-2 md:px-0">
                  <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                    <span>Facility Name: {facilityName}</span>
                    <button
                      className="ml-2 text-blue-800"
                      onClick={() => {
                        setFacilityName("");
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
              {nctID && (
                <div className="mb-4 px-2 md:px-0">
                  <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                    <span>NCT ID: {nctID}</span>
                    <button
                      className="ml-2 text-blue-800"
                      onClick={() => {
                        setNctID("");
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {recruitmentStatus && (
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>Status: {recruitmentStatus}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setRecruitmentStatus("");
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {/* Content Container - Takes remaining height */}
            <div className="flex-1 flex flex-col min-h-0">
              {/* Site cards - Scrollable container that grows to fill available space */}
              <div className="h-full flex flex-col pr-4 md:pr-0">
                {isLoading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="mt-4 text-gray-600 font-medium">
                        Loading saved sites...
                      </p>
                    </div>
                  </div>
                ) : savedSites.length > 0 ? (
                  <>
                    <div className="space-y-4 flex-1 overflow-y-auto">
                      {savedSites.map((site, index) => (
                        <div
                          key={site.id}
                          className={`md:mr-1 bg-white rounded-2xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] transition-all duration-300 ease-in-out hover:shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.05),0_4px_12px_-2px_rgba(0,0,0,0.3)] hover:-translate-y-1 hover:z-10 relative ${
                            site.isRemoving ? "opacity-50 scale-95" : ""
                          }`}
                        >
                          {/* Card Content - Add onClick handler to the entire card */}
                          <div
                            className="p-3 md:p-4 flex flex-col md:flex-row md:items-center cursor-pointer"
                            onClick={() => toggleExpand(index)}
                          >
                            {/* Left side - Image - Vertically centered */}
                            <div
                              className="w-full md:w-24 h-20 mb-3 md:mb-0 md:mr-4 rounded-md overflow-hidden flex-shrink-0 flex items-center"
                              onClick={(e) => e.stopPropagation()} // Prevent image clicks from triggering expand
                            >
                              <div className="flex md:block w-full">
                                <Image
                                  src={site.image || "/images/mock-default.png"}
                                  alt={site.name}
                                  width={100}
                                  height={80}
                                  className="object-cover w-24 h-20 md:w-full md:h-full"
                                />

                                {/* Mobile Actions - Displayed only on mobile */}
                                <div
                                  className="flex md:hidden ml-auto space-x-2 items-start"
                                  onClick={(e) => e.stopPropagation()} // Prevent action buttons from triggering expand
                                >
                                  {/* Heart/Favorite button */}
                                  <button
                                    className={`text-blue-500 p-1 mt-2 ${
                                      site.isRemoving ? "opacity-50" : ""
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation(); // Prevent card expansion
                                      site.site_id !== undefined &&
                                        toggleFavorite(site.site_id, index);
                                    }}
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
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent card expansion
                                        toggleMenu(index, e);
                                      }}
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
                                  {openMenu === index && (
                                    <div ref={setDropdownRef(index)}></div>
                                  )}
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
                                  <span className="truncate">
                                    {site.location}
                                  </span>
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
                                      <span className="truncate">
                                        {site.email}
                                      </span>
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

                              {/* Trial info section */}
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
                              <div
                                className="hidden md:flex md:flex-col items-end space-y-4 ml-2"
                                onClick={(e) => e.stopPropagation()} // Prevent action buttons from triggering expand
                              >
                                {/* Top row with heart button and dropdown menu */}
                                <div className="flex items-start space-x-2">
                                  {/* Heart/Favorite button */}
                                  <button
                                    className={`text-blue-500 p-1 transition-all duration-200 transform hover:scale-110 ${
                                      site.isRemoving ? "opacity-50" : ""
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation(); // Prevent card expansion
                                      site.site_id !== undefined &&
                                        toggleFavorite(site.site_id, index);
                                    }}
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
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent card expansion
                                        toggleMenu(index, e);
                                      }}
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
                                    {openMenu === index && (
                                      <div ref={setDropdownRef(index)}></div>
                                    )}
                                  </div>
                                </div>

                                {/* Expand/Collapse button - Desktop */}
                                <button
                                  className="text-gray-500 p-1"
                                  onClick={(e) => {
                                    e.stopPropagation(); // Prevent double toggling
                                    toggleExpand(index);
                                  }}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className={`h-6 w-6 transform ${
                                      expandedCards.includes(index)
                                        ? "rotate-180"
                                        : ""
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
                                className={`h-5 w-5 transform ${
                                  expandedCards.includes(index)
                                    ? "rotate-180"
                                    : ""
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
                                  {site.conditions &&
                                    site.conditions.length > 0 && (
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
                                  {site.sponsors &&
                                    site.sponsors.length > 0 && (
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

                    {/* Pagination - Removed from here, now inside content area */}
                    <div className="mt-4 flex flex-col items-end">
                      {/* Updated Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="flex items-center justify-between w-full">
                          {/* Left side - Page info and Results */}
                          <div className="flex items-center space-x-6">
                            {/* Page X of Y */}
                            <div className="flex items-center text-sm text-gray-600">
                              <span className="mr-2">Page</span>
                              <select
                                value={currentPage + 1}
                                onChange={(e) =>
                                  handlePageChange(Number(e.target.value) - 1)
                                }
                                className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                {Array.from({ length: totalPages }, (_, i) => (
                                  <option key={i + 1} value={i + 1}>
                                    {i + 1}
                                  </option>
                                ))}
                              </select>
                              <span className="ml-2">of {totalPages}</span>
                            </div>

                            {/* Result count */}
                            <div className="text-sm text-gray-600">
                              Result: {totalSites}
                            </div>
                          </div>

                          {/* Right side - Navigation */}
                          <div className="flex items-center space-x-1">
                            {/* Previous button */}
                            <button
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 0}
                              className={`p-2 rounded ${
                                currentPage === 0
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
                              }`}
                            >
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
                            <div className="flex items-center space-x-1">
                              {(() => {
                                const pageNumbers = [];
                                const maxVisiblePages = 5;

                                if (totalPages <= maxVisiblePages) {
                                  // Show all pages if total is small
                                  for (let i = 0; i < totalPages; i++) {
                                    pageNumbers.push(i);
                                  }
                                } else {
                                  // Show first page
                                  pageNumbers.push(0);

                                  if (currentPage > 2) {
                                    pageNumbers.push("...");
                                  }

                                  // Show pages around current page
                                  const start = Math.max(1, currentPage - 1);
                                  const end = Math.min(
                                    totalPages - 2,
                                    currentPage + 1
                                  );

                                  for (let i = start; i <= end; i++) {
                                    if (i !== 0 && i !== totalPages - 1) {
                                      pageNumbers.push(i);
                                    }
                                  }

                                  if (currentPage < totalPages - 3) {
                                    pageNumbers.push("...");
                                  }

                                  // Show last page
                                  if (totalPages > 1) {
                                    pageNumbers.push(totalPages - 1);
                                  }
                                }

                                return pageNumbers.map((pageNum, index) => {
                                  if (pageNum === "...") {
                                    return (
                                      <span
                                        key={`ellipsis-${index}`}
                                        className="px-2 py-1 text-gray-500"
                                      >
                                        ...
                                      </span>
                                    );
                                  }

                                  const pageNumber =
                                    typeof pageNum === "number"
                                      ? pageNum
                                      : parseInt(pageNum);
                                  const displayNumber = pageNumber + 1;
                                  const isCurrentPage =
                                    currentPage === pageNumber;

                                  return (
                                    <button
                                      key={pageNumber}
                                      onClick={() =>
                                        handlePageChange(pageNumber)
                                      }
                                      className={`min-w-[2rem] px-2 py-1 text-sm font-medium rounded transition-colors ${
                                        isCurrentPage
                                          ? "bg-[#E3E7F099] text-[#133882]"
                                          : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
                                      }`}
                                    >
                                      {displayNumber
                                        .toString()
                                        .padStart(2, "0")}
                                    </button>
                                  );
                                });
                              })()}
                            </div>

                            {/* Next button */}
                            <button
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages - 1}
                              className={`p-2 rounded ${
                                currentPage === totalPages - 1
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
                              }`}
                            >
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
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  // Empty state when no saved sites
                  <div className="flex flex-col items-center justify-center h-full text-center px-4">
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
                    <h2 className="text-xl font-semibold mb-2">
                      No Saved Sites Yet
                    </h2>
                    <p className="text-gray-600 mb-6 max-w-md">
                      You haven't added any sites to your favorites. Start
                      exploring and click the heart icon to add sites to your
                      favorites.
                    </p>
                    <Link
                      href="/s"
                      className="px-6 py-2 bg-brand text-white rounded-md hover:bg-brand-600 transition-colors"
                    >
                      Explore Sites
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </FilterSidebar>
      <ToastContainer position="bottom-right" autoClose={5000} limit={3} />
      <SiteCardDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        facilityId={selectedSiteId || undefined}
        facilityName={selectedSiteName}
      />
    </RequireAuth>
  );
}
