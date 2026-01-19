"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useCallback } from "react";
import Loader from "@/components/ui/Loader";
import {
  LoadingState,
  FilterState,
  LayerData,
} from "@/types/sites/site-finder";
import FilterSidebar from "@/components/ui/sites/FilterSidebar";
import InfoPanel from "@/components/ui/sites/InfoPanel";
import SiteListPanel from "@/components/ui/sites/SiteListPanel";
import MapControls from "@/components/ui/sites/MapControls";
import {
  DEFAULT_LAYERS,
  CANCER_TYPES,
  DEFAULT_FILTER_STATE,
  FILTERS_STORAGE_KEY,
} from "@/constants/sites";
import {
  urlParamsToFilterState,
  hasUrlFilters,
  updateUrlWithMapPosition,
  getMapPositionFromUrl,
} from "@/utils/urlFilters";
import { useRouter } from "next/navigation";

// Use dynamic import for Mapbox
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 z-30 flex items-center justify-center"
      style={{ height: "100vh" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-[#525866] dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
  ssr: false,
});

// Helper function to get animation class
const getAnimationClass = (
  animationState: "initial" | "opening" | "open" | "closing"
) => {
  switch (animationState) {
    case "initial":
      return "";
    case "opening":
      return "pre-open";
    case "open":
      return "open";
    case "closing":
      return "closed";
    default:
      return "";
  }
};

export default function SiteFinder() {
  const router = useRouter();

  // Core state
  const [open, setOpen] = useState<boolean>(false);
  const [layerName, setLayerName] = useState<string | undefined>("");
  const [layerData, setLayerData] = useState<LayerData>({});
  const [layerFullData, setLayerFullData] = useState<LayerData>({});
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [isSiteListExpanded, setIsSiteListExpanded] = useState<boolean>(true);
  const [mapBounds, setMapBounds] = useState<{
    west?: number;
    south?: number;
    east?: number;
    north?: number;
  }>(() => {
    // Initialize from localStorage if available
    if (typeof window !== "undefined") {
      const storedBounds = localStorage.getItem("map-bounds");
      if (storedBounds) {
        try {
          const bounds = JSON.parse(storedBounds);
          return {
            west: bounds.west,
            south: bounds.south,
            east: bounds.east,
            north: bounds.north,
          };
        } catch (error) {
          console.error("Error parsing stored map bounds:", error);
        }
      }
    }
    return {};
  });

  // Consolidated states
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    type: "initial",
    message: "",
  });

  const defaultFilters = [
    {
      key: "condition",
      label: "Condition",
      chipLabel: "Condition",
      type: "text",
      value: "",
      placeholder: "Filter Conditions",
    },
    {
      key: "sponsor",
      label: "Sponsor",
      chipLabel: "Sponsor",
      type: "text",
      value: "",
      placeholder: "Filter Sponsors",
    },
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text",
      value: "",
      placeholder: "Filter Facility Name",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text",
      value: "",
      placeholder: "Filter NCT ID",
    },
    {
      key: "organizationId",
      label: "Organization",
      chipLabel: "Organization",
      type: "select",
      value: "",
      options: [],
    },
    {
      key: "siteGroups",
      label: "Site Groups",
      chipLabel: "Site Groups",
      type: "autocomplete",
      value: [],
      options: [],
    },
  ];

  // Initialize filterState from URL params or localStorage
  const [filterState, setFilterState] = useState<FilterState>(() => {
    if (typeof window !== "undefined") {
      // First, check URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      if (hasUrlFilters(urlParams)) {
        const urlFilters = urlParamsToFilterState(urlParams);
        return {
          ...DEFAULT_FILTER_STATE,
          ...urlFilters,
        };
      }

      // Fallback to localStorage
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const filters = JSON.parse(stored);

          return {
            condition:
              filters.find((f: any) => f.key === "condition")?.value || "",
            sponsor: filters.find((f: any) => f.key === "sponsor")?.value || "",
            facilityName:
              filters.find((f: any) => f.key === "facility_name")?.value || "",
            nctID: filters.find((f: any) => f.key === "nct_id")?.value || "",
            organizationId:
              filters.find((f: any) => f.key === "organizationId")?.value || "",
            siteGroups:
              filters.find((f: any) => f.key === "siteGroups")?.value || [],
            searchQuery: "",
          };
        } catch {}
      }
    }
    return DEFAULT_FILTER_STATE;
  });

  // Update localStorage when filterState changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      const filters = defaultFilters.map((filter) => ({
        ...filter,
        value:
          filter.key === "condition"
            ? filterState.condition
            : filter.key === "sponsor"
            ? filterState.sponsor
            : filter.key === "facility_name"
            ? filterState.facilityName
            : filter.key === "nct_id"
            ? filterState.nctID
            : filter.key === "organizationId"
            ? filterState.organizationId
            : filter.key === "siteGroups"
            ? filterState.siteGroups
            : "",
      }));
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
    }
  }, [filterState]);

  // Sync localStorage with URL parameters on initial load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (hasUrlFilters(urlParams)) {
        const urlFilters = urlParamsToFilterState(urlParams);
        const filters = defaultFilters.map((filter) => ({
          ...filter,
          value:
            filter.key === "condition"
              ? urlFilters.condition || ""
              : filter.key === "sponsor"
              ? urlFilters.sponsor || ""
              : filter.key === "facility_name"
              ? urlFilters.facilityName || ""
              : filter.key === "nct_id"
              ? urlFilters.nctID || ""
              : filter.key === "organizationId"
              ? urlFilters.organizationId || ""
              : filter.key === "siteGroups"
              ? urlFilters.siteGroups || []
              : "",
        }));
        localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
      }
    }
  }, []); // Only run on mount

  // Consolidated filter state management
  const updateFilterState = useCallback((updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  }, []);

  // Layer and UI state
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    CANCER_TYPES[0]
  );
  const [layerControls, setLayerControls] = useState<any>(null);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [isLayerLoading, setIsLayerLoading] = useState<boolean>(false);

  // Panel animation state
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [animationState, setAnimationState] = useState<
    "initial" | "opening" | "open" | "closing"
  >("initial");

  // Refs
  const animationTimer = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<any>(null);
  // Add ref for AbortController to handle cancelling filter metadata requests
  const filterMetadataAbortController = useRef<AbortController | null>(null);
  // Add refs for debouncing and caching
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const lastEndpoint = useRef<string>("");

  // Consolidated loading state management
  const updateLoadingState = useCallback(
    (isLoading: boolean, type?: LoadingState["type"], message?: string) => {
      setLoadingState((prev) => ({
        isLoading,
        type: type || prev.type,
        message: message || (isLoading ? "Loading..." : ""),
      }));
    },
    []
  );

  // Cancel any pending filter metadata requests
  const cancelFilterMetadataRequest = useCallback(() => {
    if (filterMetadataAbortController.current) {
      filterMetadataAbortController.current.abort();
      filterMetadataAbortController.current = null;
    }

    // Clear debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  }, []);

  // Internal function to perform the actual fetch
  const performFilterMetadataFetch = useCallback(async (endpoint: string) => {
    try {
      // Create new AbortController for this request
      filterMetadataAbortController.current = new AbortController();

      const originalUrl = new URL(
        endpoint.replace(/{z}\/{x}\/{y}\.pbf/, ""),
        window.location.origin
      );
      // Use the original search params as-is (including manually added o/g params)
      let search = originalUrl.search;
      const filterEndpoint = `/api/site/filter-metadata${search}`;

      const response = await fetch(filterEndpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-cache",
        signal: filterMetadataAbortController.current.signal,
      });

      if (response.ok) {
        const data = await response.json();
        setFilterMetadata(data?.filters || null);
      }
    } catch (error) {
      // Only log non-abort errors
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Error fetching filter metadata:", error);
        setFilterMetadata(null);
      }
    } finally {
      // Clear the controller reference when request completes
      filterMetadataAbortController.current = null;
    }
  }, []);

  // Filter metadata fetching with debouncing and duplicate prevention
  const fetchFilterMetadata = useCallback(
    async (endpoint: string) => {
      // Skip if same endpoint is already being requested
      if (
        lastEndpoint.current === endpoint &&
        filterMetadataAbortController.current
      ) {
        return;
      }

      // Cancel any existing request
      cancelFilterMetadataRequest();

      // Store the current endpoint
      lastEndpoint.current = endpoint;

      // Debounce rapid calls (wait 100ms for additional calls)
      debounceTimer.current = setTimeout(() => {
        performFilterMetadataFetch(endpoint);
      }, 100);
    },
    [cancelFilterMetadataRequest, performFilterMetadataFetch]
  );

  // Initialize mobile detection and map readiness
  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth < 768);
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    setMapReady(true);

    // Expose updateUrlWithMapPosition globally for Mapbox component
    if (typeof window !== "undefined") {
      (window as any).updateUrlWithMapPosition = updateUrlWithMapPosition;
    }

    return () => {
      window.removeEventListener("resize", checkIfMobile);
      if (typeof window !== "undefined") {
        delete (window as any).updateUrlWithMapPosition;
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cancel any pending filter metadata requests on unmount
      cancelFilterMetadataRequest();
      // Clear endpoint reference
      lastEndpoint.current = "";
    };
  }, [cancelFilterMetadataRequest]);

  // Update filter state from metadata
  useEffect(() => {
    if (!filterMetadata) return;

    const updates: Partial<FilterState> = {};

    if (filterMetadata.conditions?.length > 0) {
      updates.condition = filterMetadata.conditions[0];
    }
    if (filterMetadata.sponsors?.length > 0) {
      updates.sponsor = filterMetadata.sponsors[0];
    }
    if (filterMetadata.facility_name) {
      updates.facilityName = filterMetadata.facility_name;
    }
    if (filterMetadata.nct_id) {
      updates.nctID = filterMetadata.nct_id;
    }
    if (filterMetadata.org_id) {
      updates.organizationId = filterMetadata.org_id;
    }
    if (filterMetadata.site_tags) {
      updates.siteGroups = Array.isArray(filterMetadata.site_tags)
        ? filterMetadata.site_tags
        : [filterMetadata.site_tags];
    }

    updateFilterState(updates);
  }, [filterMetadata, updateFilterState]);

  // Clear search query and bounds on initial load
  useEffect(() => {
    const url = new URL(window.location.href);
    ["west", "south", "east", "north"].forEach((param) => {
      url.searchParams.delete(param);
    });
    window.history.replaceState({}, "", url.toString());

    const handleSearchCompleted = () => {
      updateFilterState({ searchQuery: "" });
      // Expand site list panel when search is completed
      setIsSiteListExpanded(true);
    };
    window.addEventListener("search-results-loaded", handleSearchCompleted);

    return () =>
      window.removeEventListener(
        "search-results-loaded",
        handleSearchCompleted
      );
  }, [updateFilterState]);

  const saveMapBounds = (mapRef: any) => {
    if (mapRef.current?.getCenter) {
      try {
        const bounds = mapRef.current.getBounds();
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        const zoom = mapRef.current.getZoom();
        const center = mapRef.current.getCenter();

        const newBounds = {
          west: sw.lng,
          south: sw.lat,
          east: ne.lng,
          north: ne.lat,
        };

        // Update state for SiteListPanel
        setMapBounds(newBounds);

        // Store bounds and zoom in localStorage
        localStorage.setItem(
          "map-bounds",
          JSON.stringify({
            ...newBounds,
            zoom: zoom,
          })
        );

        // Update URL with map position (x, y, z)
        updateUrlWithMapPosition({
          x: center.lng, // longitude
          y: center.lat, // latitude
          z: zoom, // zoom level
        });
      } catch (error) {
        console.error("Error getting map coordinates:", error);
      }
    }
  };

  // Consolidated event handling
  useEffect(() => {
    // Handle toggle from map to list view - only updates URL with map bounds
    const handleToggleMapList = () => {
      // Cancel any pending filter metadata requests
      cancelFilterMetadataRequest();

      saveMapBounds(mapRef);
    };

    // Add event listeners
    const events = [["toggle-map-to-list", handleToggleMapList]] as const;

    events.forEach(([event, handler]) => {
      window.addEventListener(event, handler as EventListener);
    });

    return () => {
      events.forEach(([event, handler]) => {
        window.removeEventListener(event, handler as EventListener);
      });
    };
  }, [
    filterState,
    updateLoadingState,
    updateFilterState,
    cancelFilterMetadataRequest,
  ]);

  // Panel animation management
  useEffect(() => {
    if (animationTimer.current) {
      clearTimeout(animationTimer.current);
    }

    if (open) {
      setIsVisible(true);
      setAnimationState("opening");
      animationTimer.current = setTimeout(() => setAnimationState("open"), 10);
    } else {
      setAnimationState("closing");
      animationTimer.current = setTimeout(() => {
        setIsVisible(false);
        setAnimationState("initial");
      }, 300);
    }

    return () => {
      if (animationTimer.current) {
        clearTimeout(animationTimer.current);
      }
    };
  }, [open]);

  // Event handlers
  const closeDrawer = useCallback(() => setOpen(false), []);

  const handleToggleLayer = useCallback((layerId: string | null) => {
    setSelectedLayer(layerId);
    window.dispatchEvent(
      new CustomEvent("layer-toggle", {
        detail: { layerId, isActive: layerId !== null },
      })
    );
  }, []);

  const handleApplyFilters = useCallback(() => {
    updateLoadingState(true, "filter", "Applying filters...");

    // Expand site list panel
    setIsSiteListExpanded(true);

    // Trigger list refresh
    setRefreshTrigger((prev) => prev + 1);

    window.dispatchEvent(
      new CustomEvent("map-search", {
        detail: { filters: filterState, type: "filter" },
      })
    );
  }, [filterState, updateLoadingState]);

  const handleResetFilters = useCallback(() => {
    setFilterState(DEFAULT_FILTER_STATE);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }

    // Expand site list panel
    setIsSiteListExpanded(true);

    // Trigger list refresh
    setRefreshTrigger((prev) => prev + 1);

    window.dispatchEvent(
      new CustomEvent("map-search", {
        detail: { type: "reset" },
      })
    );
  }, []);

  return (
    <FilterSidebar
      filterState={filterState}
      updateFilterState={updateFilterState}
      onReset={handleResetFilters}
      onApply={handleApplyFilters}
      isFiltersLoading={
        loadingState.isLoading && loadingState.type === "filter"
      }
    >
      <div className="flex flex-1 h-full relative">
        {/* Site List Panel - keep mounted but hide with CSS to prevent API calls on expand */}
        <div
          style={{ width: isSiteListExpanded ? "350px" : "0px" }}
          className={`transition-all duration-300 overflow-hidden relative ${
            isSiteListExpanded ? "" : "opacity-0 pointer-events-none"
          }`}
        >
          <SiteListPanel
            filterState={filterState}
            mapBounds={mapBounds}
            refreshTrigger={refreshTrigger}
            onSiteClick={(site) => {
              window.open(`/s/${site.profile_id}`, "_blank");
            }}
          />
        </div>

        {/* Toggle Button - positioned on the right side of site list panel, vertically centered */}
        {/* <div
          className="absolute top-1/2 -translate-y-1/2 z-30 transition-all duration-300"
          // style={{ left: isSiteListExpanded ? "350px" : "0px" }}
          style={{ left: "350px" }}
        >
          {isSiteListExpanded ? (
            <button
              // onClick={() => setIsSiteListExpanded(false)}
              className="bg-white border border-gray-300 rounded-full p-1.5 shadow-md hover:bg-gray-50 transition-colors -translate-x-1/2"
              aria-label="Collapse site list"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          ) : (
            <button
              // onClick={() => setIsSiteListExpanded(true)}
              className="bg-white border border-gray-300 rounded-full p-1.5 shadow-md hover:bg-gray-50 transition-colors -translate-x-1/2"
              aria-label="Expand site list"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          )}
        </div> */}

        {/* Map Area */}
        <div className="relative flex-1">
          {/* Map Controls */}
          {mapLoaded && (
            <MapControls
              layers={DEFAULT_LAYERS}
              selectedLayer={selectedLayer}
              onToggleLayer={handleToggleLayer}
              cancerTypes={CANCER_TYPES}
              selectedCancerType={selectedCancerType}
              setSelectedCancerType={setSelectedCancerType}
              layerControls={layerControls}
              mapLoaded={mapLoaded}
              isLayerLoading={isLayerLoading}
            />
          )}

          {/* Mapbox */}
          {mapReady && (
            <div
              className=""
              aria-labelledby="map-title"
              role="application"
              style={{
                height: `calc(100dvh - ${isMobile ? "44px" : "64px"})`,
              }}
            >
              <Mapbox
                setLayerName={setLayerName}
                setLayerData={setLayerData}
                setLayerFullData={setLayerFullData}
                setDrawerOpen={setOpen}
                isMobile={isMobile}
                mapRef={mapRef}
                selectedCancerType={selectedCancerType}
                loadingState={loadingState}
                onLoadingStateChange={updateLoadingState}
                onMapLoaded={setMapLoaded}
                onLayerControlsChange={setLayerControls}
                fetchFilterMetadata={fetchFilterMetadata}
                saveMapBounds={saveMapBounds}
                onLayerLoadingChange={setIsLayerLoading}
              />
            </div>
          )}

          {/* Info Panel */}
          {isVisible && (
            <div
              className={`fixed ${
                isMobile
                  ? "inset-0 z-50 info-panel-mobile"
                  : "top-20 right-1.5 bottom-0 z-40 w-96 info-panel-desktop"
              } flex flex-col ${getAnimationClass(animationState)}`}
              role={isMobile ? "dialog" : "presentation"}
              aria-modal={isMobile ? "true" : undefined}
              style={{
                height: `calc(100dvh - ${isMobile ? "44px" : "64px"})`,
              }}
            >
              <InfoPanel
                fullData={layerFullData}
                data={layerData}
                title={layerName}
                onClose={closeDrawer}
                isMobile={isMobile}
              />
            </div>
          )}
        </div>
      </div>
    </FilterSidebar>
  );
}
