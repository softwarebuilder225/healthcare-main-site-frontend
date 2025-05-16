"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import NLQFilter from "./NLQFilter";
import ChipItems from "@/components/SharedComponent/ChipItems";
import { toast } from "react-toastify";
import SiteCardDetailModal from "./Mapbox/MapLayerControl/SiteCardDetailModal";
import { usePathname, useRouter } from 'next/navigation';

interface ListViewProps {
  searchQuery: string;
  condition: string;
  sponsorFilter: string;
  locationFilterType: "city" | "state" | "zip";
  locationValue: string;
  setSearchQuery: (query: string) => void;
  setCondition: (condition: string) => void;
  setSponsorFilter: (sponsor: string) => void;
  setLocationFilterType: (type: "city" | "state" | "zip") => void;
  setLocationValue: (value: string) => void;
  mapBounds?: {
    west: string | null;
    south: string | null;
    east: string | null;
    north: string | null;
  };
}

function ListView({
  searchQuery,
  condition,
  sponsorFilter,
  locationFilterType,
  locationValue,
  setSearchQuery,
  setCondition,
  setSponsorFilter,
  setLocationFilterType,
  setLocationValue,
  mapBounds,
}: ListViewProps) {

  const pathname = usePathname();
  const router = useRouter();

  // Local state for UI
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const dropdownRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Add refs to track data loading status and prevent double calls
  const dataLoadedRef = useRef(false);
  const isFetchingRef = useRef(false);
  const eventHandlerAttachedRef = useRef(false);

  // Local state for form fields
  const [filterMetadata, setFilterMetadata] = useState<any>(null);

  const [localCondition, setLocalCondition] = useState(condition);
  const [localSponsor, setLocalSponsor] = useState(sponsorFilter);
  const [localLocationType, setLocalLocationType] =
    useState(locationFilterType);
  const [localLocation, setLocalLocation] = useState(locationValue);

  // Add pagination state variables
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [totalSites, setTotalSites] = useState<number>(0);

  // Add expandedCards state to the component
  const [expandedCards, setExpandedCards] = useState<number[]>([]);

  // Add state for map coordinates
  const [mapCoordinates, setMapCoordinates] = useState<{
    x: string | null;
    y: string | null;
    z: string | null;
  }>({ x: null, y: null, z: null });

  // Add toggle expand function
  const toggleExpand = (index: number) => {
    if (expandedCards.includes(index)) {
      setExpandedCards(expandedCards.filter((i) => i !== index));
    } else {
      setExpandedCards([...expandedCards, index]);
    }
  };

  // First, add a new state to track favorited sites
  const [favoritedSites, setFavoritedSites] = useState<Set<number | string>>(
    new Set()
  );

  // NEW: Add useEffect to listen for filter metadata updates
  useEffect(() => {
    if (filterMetadata) {
      console.log("Filter metadata received:", filterMetadata);

      // Update parent component state for conditions
      if (filterMetadata.conditions && filterMetadata.conditions.length > 0) {
        setCondition(filterMetadata.conditions[0]);
        setLocalCondition(filterMetadata.conditions[0]);
      }

      // Update parent component state for sponsors
      if (filterMetadata.sponsors && filterMetadata.sponsors.length > 0) {
        setSponsorFilter(filterMetadata.sponsors[0]);
        setLocalSponsor(filterMetadata.sponsors[0]);
      }

      // Handle city/state/zip filters if they exist
      if (filterMetadata.city) {
        setLocationFilterType("city");
        setLocationValue(
          Array.isArray(filterMetadata.city)
            ? filterMetadata.city[0]
            : filterMetadata.city
        );
        setLocalLocationType("city");
        setLocalLocation(
          Array.isArray(filterMetadata.city)
            ? filterMetadata.city[0]
            : filterMetadata.city
        );
      } else if (filterMetadata.state) {
        setLocationFilterType("state");
        setLocationValue(
          Array.isArray(filterMetadata.state)
            ? filterMetadata.state[0]
            : filterMetadata.state
        );
        setLocalLocationType("state");
        setLocalLocation(
          Array.isArray(filterMetadata.state)
            ? filterMetadata.state[0]
            : filterMetadata.state
        );
      } else if (filterMetadata.zip) {
        setLocationFilterType("zip");
        setLocationValue(
          Array.isArray(filterMetadata.zip)
            ? filterMetadata.zip[0]
            : filterMetadata.zip
        );
        setLocalLocationType("zip");
        setLocalLocation(
          Array.isArray(filterMetadata.zip)
            ? filterMetadata.zip[0]
            : filterMetadata.zip
        );
      }

      // Handle map coordinates if they exist in filter metadata
      if (filterMetadata.x && filterMetadata.y && filterMetadata.z) {
        setMapCoordinates({
          x: filterMetadata.x.toString(),
          y: filterMetadata.y.toString(),
          z: filterMetadata.z.toString(),
        });

        // Update URL with map coordinates if not already present
        const url = new URL(window.location.href);
        if (
          !url.searchParams.has("x") &&
          !url.searchParams.has("y") &&
          !url.searchParams.has("z")
        ) {
          url.searchParams.set("x", filterMetadata.x.toString());
          url.searchParams.set("y", filterMetadata.y.toString());
          url.searchParams.set("z", filterMetadata.z.toString());
          window.history.replaceState({}, "", url.toString());
        }
      }
    }
  }, [filterMetadata]);

  // Add a useEffect to initialize favorites from localStorage/client cache when component mounts
  useEffect(() => {
    // Try to load favorites from localStorage cache
    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        const favorites = new Set<number | string>();

        Object.entries(parsed).forEach(([key, value]) => {
          if (value === true) {
            favorites.add(key);
          }
        });

        setFavoritedSites(favorites);
      }
    } catch (e) {
      console.warn("Error loading favorites from localStorage:", e);
    }
  }, []);

  // Add the toggleFavorite function
  const toggleFavorite = async (
    siteId: number | string,
    event: React.MouseEvent
  ) => {
    // Prevent the click from propagating to parent elements
    event.stopPropagation();

    // Find all heart buttons for this site and apply loading state
    const heartButtons = document.querySelectorAll(
      `.favorite-button[data-site-id="${siteId}"]`
    );

    heartButtons.forEach((button) => {
      button.classList.add("opacity-50");
    });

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
          site_id: siteId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite status");
      }

      // Update local state
      setFavoritedSites((prev) => {
        const updated = new Set(prev);
        if (updated.has(siteId)) {
          updated.delete(siteId);
        } else {
          updated.add(siteId);
        }

        // Update localStorage cache
        try {
          const cacheObject: Record<string, boolean> = {};
          updated.forEach((id) => {
            cacheObject[String(id)] = true;
          });
          localStorage.setItem(
            "client-favorites-cache",
            JSON.stringify(cacheObject)
          );
        } catch (e) {
          console.warn("Error saving favorites to localStorage:", e);
        }

        return updated;
      });

      // Show success message
      toast.success(
        favoritedSites.has(siteId)
          ? "Site removed from saved sites"
          : "Site added to saved sites"
      );
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error(
        String(error) || "An error occurred while updating saved sites"
      );
    } finally {
      // Remove loading state from buttons
      heartButtons.forEach((button) => {
        button.classList.remove("opacity-50");
      });
    }
  };

  // Add useEffect to populate form fields from URL parameters when ListView opens
  useEffect(() => {
    // Get the current URL parameters to ensure we have the most up-to-date values
    const url = new URL(window.location.href);
    const conditionParam = url.searchParams.get("condition") || condition;
    const sponsorParam = url.searchParams.get("sponsor") || sponsorFilter;
    const locationTypeParam =
      url.searchParams.get("location_type") || locationFilterType;
    const locationValueParam =
      url.searchParams.get("location_value") || locationValue;

    // Get map coordinates
    const xParam = url.searchParams.get("x");
    const yParam = url.searchParams.get("y");
    const zParam = url.searchParams.get("z");

    // Save map coordinates to state
    setMapCoordinates({
      x: xParam,
      y: yParam,
      z: zParam,
    });

    // Update local form state with URL values or prop values
    setLocalCondition(conditionParam);
    setLocalSponsor(sponsorParam);

    if (
      locationTypeParam &&
      (locationTypeParam === "city" ||
        locationTypeParam === "state" ||
        locationTypeParam === "zip")
    ) {
      setLocalLocationType(locationTypeParam);
    }

    setLocalLocation(locationValueParam);

    // DO NOT fetch sites here - we'll let the listview-shown event handle it
    // This prevents duplicate API calls
  }, []); // Run once when component mounts

  // Add an effect to sync props to local state when they change
  useEffect(() => {
    setLocalCondition(condition);
    setLocalSponsor(sponsorFilter);
    setLocalLocationType(locationFilterType);
    setLocalLocation(locationValue);
  }, [
    searchQuery,
    condition,
    sponsorFilter,
    locationFilterType,
    locationValue,
  ]);

  // Find and fix the fetchSites function by updating how the API response is processed
  const fetchSites = async (
    page = currentPage,
    limit = pageSize,
    isFilter = true,
    includeBounds = true
  ) => {
    // Prevent concurrent fetches
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setLoading(true);

    try {
      // Build URL parameters
      const params = new URLSearchParams();

      // Add pagination parameters
      params.append("page", page.toString());
      params.append("limit", limit.toString());
      params.append("sort_by", "name");
      params.append("sort_dir", "asc");

      const url = new URL(window.location.href);

      // Include bounds if specified and available
      if (includeBounds) {
        // Get bounds from URL parameters
        const urlWest = url.searchParams.get("west");
        const urlSouth = url.searchParams.get("south");
        const urlEast = url.searchParams.get("east");
        const urlNorth = url.searchParams.get("north");

        // Use URL values or fall back to state
        const west = urlWest || mapBounds?.west;
        const south = urlSouth || mapBounds?.south;
        const east = urlEast || mapBounds?.east;
        const north = urlNorth || mapBounds?.north;

        console.log(
          "Map Bounds from URL:",
          urlWest,
          urlSouth,
          urlEast,
          urlNorth
        );
        console.log("Final Map Bounds for API:", west, south, east, north);

        // Only include if we have all bounds values
        if (west && south && east && north) {
          params.append("west", west);
          params.append("south", south);
          params.append("east", east);
          params.append("north", north);
        }
      }

      // Get the current searchQuery from URL or props
      const currentSearchQuery = url.searchParams.get("q") || searchQuery;

      // Add NLQ search query if it exists
      if (currentSearchQuery) {
        params.append("nlq", currentSearchQuery);
      }

      const currentCondition =
        url.searchParams.get("condition") || condition || localCondition;
      const currentSponsor =
        url.searchParams.get("sponsor") || sponsorFilter || localSponsor;
      const currentLocationType =
        (url.searchParams.get("location_type") as "city" | "state" | "zip") ||
        locationFilterType ||
        localLocationType;
      const currentLocationValue =
        url.searchParams.get("location_value") ||
        locationValue ||
        localLocation;

      if (isFilter) {
        // Add condition if it exists
        if (currentCondition) {
          params.append("conditions", currentCondition);
        }

        // Add sponsor if it exists
        if (currentSponsor) {
          params.append("sponsors", currentSponsor);
        }

        // Add location filters if they exist
        if (currentLocationValue) {
          if (currentLocationType === "city") {
            params.append("city", currentLocationValue);
          } else if (currentLocationType === "state") {
            params.append("state", currentLocationValue);
          } else if (currentLocationType === "zip") {
            params.append("zip", currentLocationValue);
          }
        }
      }

      // Complete the API URL
      const apiUrl = `/api/site/list?${params.toString()}`;
      console.log("API Request URL:", apiUrl);

      // Make API request
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(
          `API returned ${response.status}: ${response.statusText}`
        );
      }

      const result = await response.json();

      // Check if the request was successful (note: API returns lowercase "success", not "SUCCESS")
      if (result.status === "success" && result.data) {
        setSites(result.data.sites);

        // Save pagination info for later use
        setTotalSites(result.data.total || 0);
        setTotalPages(result.data.total_pages || 1);
        setCurrentPage(result.data.page || 0);
        setFilterMetadata(result.data.filters);
      } else {
        // Handle error in response
        console.error("API error:", result.message);
        setSites([]);
      }
    } catch (error) {
      console.error("Error fetching sites:", error);
      setSites([]);
    } finally {
      setLoading(false);
      setSearchQuery("");
      isFetchingRef.current = false;

      // Mark that data has been loaded so future fetches won't include map coordinates
      if (!dataLoadedRef.current) {
        dataLoadedRef.current = true;
      }
    }
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
      fetchSites(newPage, pageSize);
    }
  };

  useEffect(() => {
    // Skip if no sites or during loading
    if (!sites.length || loading) return;

    // Create a new Set that preserves existing favorites
    const updatedFavorites = new Set(favoritedSites);
    let favoritesChanged = false;

    // Check each site for is_saved property
    sites.forEach((site) => {
      // If site has is_saved property and it's true
      if (site.is_saved === true && !updatedFavorites.has(site.id)) {
        updatedFavorites.add(site.id);
        favoritesChanged = true;
      }
    });

    // Only update state if changes were made to avoid unnecessary renders
    if (favoritesChanged) {
      setFavoritedSites(updatedFavorites);

      // Optionally sync with localStorage cache
      try {
        const cacheObject: Record<string, boolean> = {};
        updatedFavorites.forEach((id) => {
          cacheObject[String(id)] = true;
        });
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(cacheObject)
        );
      } catch (e) {
        console.warn("Error updating favorites localStorage cache:", e);
      }
    }
  }, [sites, loading]);

  // Effect to handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Check if a dropdown is open
      if (openMenu !== null) {
        // Get the dropdown element for the open menu
        const dropdownElement = dropdownRefs.current[openMenu];

        // If dropdown exists and click is outside it, close the dropdown
        if (
          dropdownElement &&
          event.target instanceof Node &&
          !dropdownElement.contains(event.target)
        ) {
          setOpenMenu(null);
        }
      }
    }

    // Add event listener for clicks
    document.addEventListener("mousedown", handleClickOutside);

    // Clean up
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenu]);

  // Toggle dropdown menu
  const toggleMenu = (index: number, e: React.MouseEvent) => {
    // Stop event propagation to prevent immediate closing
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

  // Render filter content using the props
  const renderFilterContent = () => (
    <div className="p-3">
      {/* Search Filters Section */}
      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-3">
        Search Filters
      </h4>

      {/* Condition Input */}
      <div className="mb-3">
        <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
          Condition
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
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
              localLocationType === "city"
                ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
            }`}
            onClick={() => setLocalLocationType("city")}
          >
            City
          </button>
          <button
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
              localLocationType === "state"
                ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
            }`}
            onClick={() => setLocalLocationType("state")}
          >
            State
          </button>
          <button
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
              localLocationType === "zip"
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
          onClick={() => {
            // Clear local form state
            setLocalCondition("");
            setLocalSponsor("");
            setLocalLocationType("city");
            setLocalLocation("");

            // Clear parent component state
            setCondition("");
            setSponsorFilter("");
            setLocationFilterType("city");
            setLocationValue("");

            // Clear map coordinates
            setMapCoordinates({ x: null, y: null, z: null });

            // Update URL to remove filter parameters
            const url = new URL(window.location.href);
            url.searchParams.delete("condition");
            url.searchParams.delete("sponsor");
            url.searchParams.delete("location_type");
            url.searchParams.delete("location_value");
            url.searchParams.delete("x");
            url.searchParams.delete("y");
            url.searchParams.delete("z");

            // Preserve search query if it exists
            // (No need to modify the q parameter)

            // Actually update the URL in browser history
            window.history.replaceState({}, "", url.toString());

            // Reset to first page
            setCurrentPage(0);

            // Clear any existing data to show loading state
            setSites([]);
            setLoading(true);

            // Fetch sites with cleared filters and WITHOUT map coordinates
            fetchSites(0, pageSize, false, false);

            // Close filter drawer if on mobile
            if (showMobileFilters) {
              setShowMobileFilters(false);
            }
          }}
          className="flex-1 py-2 px-4 rounded-[10px] text-sm font-medium text-primary bg-white hover:bg-secondary-50 active:bg-secondary-100 focus:ring-2 focus:ring-offset-2 border-[1px] border-gray-300 transition-colors duration-300"
        >
          Clear Filter
        </button>
        <button
          onClick={() => {
            // Update parent state with local values
            setCondition(localCondition);
            setSponsorFilter(localSponsor);
            setLocationFilterType(localLocationType);
            setLocationValue(localLocation);

            // Clear search query when applying filters
            setSearchQuery("");

            // Update URL parameters more comprehensively
            const url = new URL(window.location.href);

            // Set or remove condition parameter
            if (localCondition) {
              url.searchParams.set("condition", localCondition);
            } else {
              url.searchParams.delete("condition");
            }

            // Set or remove sponsor parameter
            if (localSponsor) {
              url.searchParams.set("sponsor", localSponsor);
            } else {
              url.searchParams.delete("sponsor");
            }

            // Set or remove location parameters
            if (localLocation) {
              url.searchParams.set("location_type", localLocationType);
              url.searchParams.set("location_value", localLocation);
            } else {
              url.searchParams.delete("location_type");
              url.searchParams.delete("location_value");
            }

            // Actually update the URL in browser history
            window.history.replaceState({}, "", url.toString());

            // Reset to first page when applying new filters
            setCurrentPage(0);

            // Clear any existing data to show loading state
            setSites([]);
            setLoading(true);

            // Fetch sites with new filters
            fetchSites(0, pageSize);

            // Close filter drawer if on mobile
            if (showMobileFilters) {
              setShowMobileFilters(false);
            }
          }}
          className="flex-1 py-2 px-4 border border-transparent rounded-[10px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300"
        >
          Apply Filter
        </button>
      </div>
    </div>
  );

  // Update the listview-shown event handler to properly use URL parameters
  useEffect(() => {
    // Prevent attaching event listener multiple times
    if (eventHandlerAttachedRef.current) {
      return;
    }

    const handleListViewShown = () => {
      // Get the current URL parameters
      const url = new URL(window.location.href);

      const conditionParam = url.searchParams.get("condition") || "";
      const sponsorParam = url.searchParams.get("sponsor") || "";
      const locationTypeParam =
        (url.searchParams.get("location_type") as "city" | "state" | "zip") ||
        "city";
      const locationValueParam = url.searchParams.get("location_value") || "";

      // Extract map coordinates
      const xParam = url.searchParams.get("x");
      const yParam = url.searchParams.get("y");
      const zParam = url.searchParams.get("z");

      // Debug log
      console.log(
        "ListView shown event - URL Map coordinates:",
        xParam,
        yParam,
        zParam
      );

      // Update map coordinates state
      setMapCoordinates({
        x: xParam,
        y: yParam,
        z: zParam,
      });

      // Update parent component state
      if (conditionParam) setCondition(conditionParam);
      if (sponsorParam) setSponsorFilter(sponsorParam);

      if (
        locationTypeParam &&
        ["city", "state", "zip"].includes(locationTypeParam)
      ) {
        setLocationFilterType(locationTypeParam as "city" | "state" | "zip");
      }

      if (locationValueParam) setLocationValue(locationValueParam);

      // Update local form state
      setLocalCondition(conditionParam);
      setLocalSponsor(sponsorParam);

      if (
        locationTypeParam &&
        ["city", "state", "zip"].includes(locationTypeParam)
      ) {
        setLocalLocationType(locationTypeParam as "city" | "state" | "zip");
      }

      setLocalLocation(locationValueParam);

      // Clear existing data and show loading state
      setSites([]);
      setLoading(true);

      // Fetch sites with these parameters - ALWAYS fetch when the event fires
      fetchSites(0, pageSize);

      // Mark that we've loaded data
      dataLoadedRef.current = true;
    };

    // Listen for the custom event
    window.addEventListener("listview-shown", handleListViewShown);
    eventHandlerAttachedRef.current = true;

    return () => {
      window.removeEventListener("listview-shown", handleListViewShown);
      eventHandlerAttachedRef.current = false;
    };
  }, []);

  // Add event listener for when the modal is closed
  useEffect(() => {
    const handleMapViewShown = () => {
      // Reset the data loaded flag when modal is closed
      dataLoadedRef.current = false;
      isFetchingRef.current = false;
    };

    window.addEventListener("mapview-shown", handleMapViewShown);

    return () => {
      window.removeEventListener("mapview-shown", handleMapViewShown);
    };
  }, []);

  // Add these new states to manage the modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(
    null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>("");
  const [selectedSiteData, setSelectedSiteData] = useState<any>({});

  // Add a function to handle opening the modal
  const handleViewSiteDetails = (site: any) => {
    setSelectedSiteId(site.profile_id);
    setSelectedSiteName(site.name);
    setSelectedSiteData({
      profile_id: site.profile_id || site.id,
      // Add any other data you want to pass to the modal
      name: site.name,
      address: site.address,
      city: site.city,
      state: site.state,
      zip: site.zip,
      country: site.country,
    });

    router.push(`${pathname}/${site.profile_id || site.id}`)

    // // Use {base_url}/site_finder?id={profile_id}
    // // Update URL with profile_id
    // const profileId = site.profile_id || site.id;
    // const url = new URL(window.location.href);
    // url.searchParams.set("id", String(profileId));

    // // Update URL without page reload
    // window.history.replaceState({}, "", url.toString());
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);

    // Remove profile_id from URL
    const url = new URL(window.location.href);
    url.searchParams.delete("id");

    // Preserve other query parameters
    window.history.replaceState({}, "", url.toString());
  };

  return (
    <div className="flex flex-col md:flex-row justify-center mx-auto p-0 md:p-4 bg-gray-100 h-full">
      {/* Mobile Filter Toggle Button */}
      <div className="md:hidden w-full mb-4 z-50">
        <button
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="w-full py-2 px-4 bg-white rounded-[10px] border border-gray-300 shadow-sm flex justify-between items-center"
        >
          <span className="text-gray-700 font-medium">Filters</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-5 w-5 text-gray-500 transform transition-transform ${
              showMobileFilters ? "rotate-180" : ""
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
      <div className="hidden md:block w-80 bg-white rounded-[10px] p-4 flex flex-col space-y-4">
        {renderFilterContent()}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top search NLQFilter */}
        <div className="relative mb-4 bg-white z-10 rounded-[10px]">
          <NLQFilter
            searchQuery={searchQuery}
            setSearchQuery={(query) => {
              // Update the internal and parent state
              setSearchQuery(query);
            }}
            onSubmit={(query) => {
              // Update the search query
              setSearchQuery(query);

              // Clear all filters when submitting a search query
              setCondition("");
              setSponsorFilter("");
              setLocationFilterType("city");
              setLocationValue("");

              // Also clear the local filter state
              setLocalCondition("");
              setLocalSponsor("");
              setLocalLocationType("city");
              setLocalLocation("");

              // Update URL parameters
              const url = new URL(window.location.href);

              // Clear all filter parameters
              url.searchParams.delete("condition");
              url.searchParams.delete("sponsor");
              url.searchParams.delete("location_type");
              url.searchParams.delete("location_value");
              url.searchParams.delete("x");
              url.searchParams.delete("y");
              url.searchParams.delete("z");

              window.history.replaceState({}, "", url.toString());

              // Reset page and fetch with new query
              setCurrentPage(0);
              setSites([]);
              setLoading(true);
              fetchSites(0, pageSize, false, true);
            }}
            fullwidth={true}
          />
        </div>

        {/* Main content area with scrolling */}
        <div className="flex-1 overflow-hidden flex flex-col px-4 pt-4 mt-2 md:mt-12">
          <div className="flex flex-wrap gap-1">
            {/* Display map coordinates if available */}
            {mapCoordinates.x && mapCoordinates.y && mapCoordinates.z && (
              <div className="mb-4 px-2 md:px-0">
                <div className="inline-flex items-center bg-purple-100 text-purple-800 rounded-md px-3 py-1 text-sm">
                  <span>
                    Map Area (x:{mapCoordinates.x.slice(0, 4)}..., y:
                    {mapCoordinates.y.slice(0, 4)}..., z:{mapCoordinates.z})
                  </span>
                  <button
                    className="ml-2 text-purple-800"
                    onClick={() => {
                      // Clear map coordinates
                      setMapCoordinates({ x: null, y: null, z: null });

                      // Update URL
                      const url = new URL(window.location.href);
                      url.searchParams.delete("x");
                      url.searchParams.delete("y");
                      url.searchParams.delete("z");
                      window.history.replaceState({}, "", url.toString());

                      // Refetch without coordinates
                      fetchSites(currentPage, pageSize, true, false);
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {/* Active filters - Update to use the correct filter props */}
            {locationValue && locationFilterType === "state" && (
              <div className="mb-4 px-2 md:px-0">
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>State: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
            {locationValue && locationFilterType === "city" && (
              <div className="mb-4 px-2 md:px-0">
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>City: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
            {locationValue && locationFilterType === "zip" && (
              <div className="mb-4 px-2 md:px-0">
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>ZIP: {locationValue}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setLocationValue("");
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
            {sponsorFilter && (
              <div className="mb-4 px-2 md:px-0">
                <div className="inline-flex items-center bg-blue-100 text-blue-800 rounded-md px-3 py-1 text-sm">
                  <span>Sponsor: {sponsorFilter}</span>
                  <button
                    className="ml-2 text-blue-800"
                    onClick={() => {
                      setSponsorFilter("");
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Site cards */}
          <div
            className="overflow-y-auto flex-1 pr-4 md:pr-0 pb-4"
            style={{
              scrollBehavior: "smooth",
              overscrollBehavior: "auto",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {loading ? (
              <div className="flex justify-center items-center h-[calc(100vh-300px)]">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="mt-4 text-gray-600 font-medium">
                    Loading sites...
                  </p>
                </div>
              </div>
            ) : sites.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No sites found matching your criteria.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {sites?.map((site, index) => (
                    <div
                      key={site.id}
                      className="md:mr-1 bg-white rounded-2xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] transition-all duration-300 ease-in-out hover:shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.05),0_4px_12px_-2px_rgba(0,0,0,0.3)] hover:-translate-y-1 hover:z-10 relative"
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
                                className="text-blue-500 p-1 mt-2 favorite-button"
                                data-site-id={site.id}
                                onClick={(e) => toggleFavorite(site.id, e)}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6 transition-colors"
                                  fill={
                                    favoritedSites.has(site.id)
                                      ? "#ed8936"
                                      : "none"
                                  }
                                  stroke={
                                    favoritedSites.has(site.id)
                                      ? "#ed8936"
                                      : "currentColor"
                                  }
                                  viewBox="0 0 24 24"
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
                              {openMenu === index && (
                                // <div
                                //   ref={setDropdownRef(index)}
                                //   className="absolute right-0 w-56 bg-white rounded-lg shadow-lg z-50 border-[1px] border-gray-50 mt-9"
                                // >
                                //   <button className="w-full text-left px-4 py-2 rounded-t-lg text-sm text-gray-700 hover:bg-gray-100">
                                //     Claim this site
                                //   </button>
                                //   <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                //     Add Site Information
                                //   </button>
                                //   <button className="w-full text-left px-4 py-2 rounded-b-lg text-sm text-gray-700 hover:bg-gray-100">
                                //     Provide More Information
                                //   </button>
                                // </div>

                                // Show Temporary dropdown for demo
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
                                {" "}
                                {[site.city, site.zip, site.state]
                                  .filter(Boolean)
                                  .join(", ")}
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
                                {site.recruiting_trials_count || 0} Active
                                Trials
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
                                {site.total_trials_count || 0} Total Trials
                              </span>
                            </div>
                          </div>

                          {/* Right side - Actions - Desktop only */}
                          <div className="hidden md:flex md:flex-col items-end space-y-4 ml-2">
                            {/* Top row with heart button and dropdown menu */}
                            <div className="flex items-start space-x-2">
                              {/* Heart/Favorite button */}
                              <button
                                className="text-blue-500 p-1 favorite-button"
                                data-site-id={site.id}
                                onClick={(e) => toggleFavorite(site.id, e)}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6 transition-colors"
                                  fill={
                                    favoritedSites.has(site.id)
                                      ? "#ed8936"
                                      : "none"
                                  }
                                  stroke={
                                    favoritedSites.has(site.id)
                                      ? "#ed8936"
                                      : "currentColor"
                                  }
                                  viewBox="0 0 24 24"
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
                                {openMenu === index && (
                                  // <div
                                  //   ref={setDropdownRef(index)}
                                  //   className="absolute right-0 w-52 bg-white rounded-lg shadow-lg z-50 border-[1px] border-gray-50"
                                  //   style={{ top: "100%" }}
                                  // >
                                  //   <button className="w-full text-left px-4 py-2 rounded-t-lg text-sm font-medium text-secondary-900 hover:bg-gray-100">
                                  //     Claim this site
                                  //   </button>
                                  //   <button className="w-full text-left px-4 py-2 text-sm font-medium text-secondary-900 hover:bg-gray-100">
                                  //     Add Site Information
                                  //   </button>
                                  //   <button className="w-full text-left px-4 py-2 rounded-b-lg text-sm font-medium text-secondary-900 hover:bg-gray-100">
                                  //     Provide More Information
                                  //   </button>
                                  // </div>

                                  // Temporary fix for dropdown menu
                                  <div ref={setDropdownRef(index)}></div>
                                )}
                              </div>
                            </div>

                            {/* Expand/Collapse button - Desktop */}
                            <button
                              className="text-gray-500 p-1"
                              onClick={() => toggleExpand(index)}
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
                              expandedCards.includes(index) ? "rotate-180" : ""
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
                            {/* Contacts Section with Icons and View Details Button */}
                            <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                              <div className="mb-4 md:mb-0">
                                {site.email && site.phone && (
                                  <>
                                    <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                                      Contacts:
                                    </h3>
                                    {site.email && (
                                      <div className="flex items-center text-body-sm font-medium text-secondary-900 mb-2">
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
                                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                          />
                                        </svg>
                                        {site.email}
                                      </div>
                                    )}
                                    {site.phone && (
                                      <div className="flex items-center text-body-sm font-medium text-secondary-900">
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
                                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                          />
                                        </svg>
                                        {site.phone}
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>

                              {/* View Details Button - Replace Link with button */}
                              <button
                                onClick={() => handleViewSiteDetails(site)}
                                className="w-full md:w-auto py-2 md:py-1 px-4 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 text-sm font-medium transition-colors"
                              >
                                View Site Details
                              </button>
                            </div>

                            {/* Conditions Section */}
                            <div>
                              {site.all_conditions &&
                                site.all_conditions.length > 0 && (
                                  <>
                                    <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                                      Conditions:
                                    </h3>
                                    <ChipItems items={site.all_conditions} />
                                  </>
                                )}
                            </div>

                            {/* Sponsors Section */}
                            <div>
                              {site.all_sponsors &&
                                site.all_sponsors.length > 0 && (
                                  <>
                                    <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                                      Sponsors Worked for:
                                    </h3>
                                    <ChipItems
                                      items={site.all_sponsors}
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
                {/* Pagination wrapper - positioned to the right */}
                <div className="mt-4 mb-6 flex flex-col items-end">
                  {/* Pagination Status Indicator */}
                  {totalSites > 0 && (
                    <div className="mb-2 text-sm text-gray-600">
                      Showing {Math.min(currentPage * pageSize + 1, totalSites)}{" "}
                      to {Math.min((currentPage + 1) * pageSize, totalSites)} of{" "}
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
                              fetchSites(0, newSize);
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
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-l-md ${
                            currentPage === 0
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
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${
                            currentPage === 0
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
                        {Array.from(
                          { length: Math.min(3, totalPages) },
                          (_, i) => {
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
                                className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                                  currentPage === pageNum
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
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages - 1}
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${
                            currentPage === totalPages - 1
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
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-r-md ${
                            currentPage === totalPages - 1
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ListView;
