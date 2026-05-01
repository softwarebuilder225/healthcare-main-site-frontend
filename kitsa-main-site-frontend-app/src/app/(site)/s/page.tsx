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
  urlParamsToFilterState,
  hasUrlFilters,
  updateUrlWithMapPosition,
  getMapPositionFromUrl,
} from "@/utils/urlFilters";
import { useRouter } from "next/navigation";
import { Filter } from "lucide-react";

// Use dynamic import for Mapbox
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-muted dark:bg-gray-700 fixed inset-0 z-30 flex items-center justify-center"
      style={{ height: "100vh" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-[#525866] dark:text-border">Loading map...</p>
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

const DEFAULT_FILTER_STATE: FilterState = {
  condition: "",
  sponsor: "",
  facilityName: "",
  nctID: "",
  organizationId: undefined,
  siteGroups: [],
  affiliatedGroups: [],
  country: [],
  searchQuery: "",
  recruitmentStatus: "",
};

const DEFAULT_LAYERS = [
  { id: "2015-2019-acs-counties", name: "US County-Level Demographic" },
  {
    id: "2016-2020-county-cancer-profile",
    name: "2016 - 2020 County Cancer Profile",
  },
];

const CANCER_TYPES = [
  "Breast",
  "Bladder",
  "Brain",
  "Cervix",
  "Childhood",
  "Colon",
  "Esophagus",
  "Kidney",
  "Leukemia",
  "Liver",
  "Lung",
  "Skin",
  "Oral",
  "Ovary",
  "Pancreas",
  "Prostate",
  "Stomach",
  "Thyroid",
  "Uterus",
];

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
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState<boolean>(false);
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
    }
    return DEFAULT_FILTER_STATE;
  });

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
    if (filterMetadata.affiliated_groups) {
      updates.affiliatedGroups = Array.isArray(filterMetadata.affiliated_groups)
        ? filterMetadata.affiliated_groups
        : [filterMetadata.affiliated_groups];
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

        // Expand site list panel when "Search this area" is clicked
        setIsSiteListExpanded(true);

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

  // Expand site list panel when mapBounds changes (from "Search this area")
  useEffect(() => {
    if (
      mapBounds?.west !== undefined &&
      mapBounds?.south !== undefined &&
      mapBounds?.east !== undefined &&
      mapBounds?.north !== undefined
    ) {
      setIsSiteListExpanded(true);
    }
  }, [mapBounds?.west, mapBounds?.south, mapBounds?.east, mapBounds?.north]);

  // Consolidated event handling
  useEffect(() => {
    // Handle toggle from map to list view - only updates URL with map bounds
    const handleToggleMapList = () => {
      // Cancel any pending filter metadata requests
      cancelFilterMetadataRequest();

      saveMapBounds(mapRef);
    };

    // Handle mobile filter sidebar state changes
    const handleFilterSidebarStateChanged = (event: CustomEvent) => {
      if (isMobile) {
        setIsMobileFiltersOpen(event.detail.isOpen);
      }
    };

    // Add event listeners
    const events = [
      ["toggle-map-to-list", handleToggleMapList],
      ["filter-sidebar-state-changed", handleFilterSidebarStateChanged],
    ] as const;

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
    isMobile,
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
    // Clear filter params from URL first (before state update)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      // Remove existing filter params
      ["f", "s", "c", "t", "o", "g", "ag", "ct", "rs"].forEach((param) => {
        url.searchParams.delete(param);
      });
      window.history.replaceState({}, "", url.toString());
    }

    // Update filter state to default
    setFilterState(DEFAULT_FILTER_STATE);

    // Expand site list panel
    setIsSiteListExpanded(true);

    // Trigger list refresh
    setRefreshTrigger((prev) => prev + 1);

    // Dispatch map-search event after a small delay to ensure URL and state updates are complete
    // Use requestAnimationFrame to ensure DOM/state updates have propagated
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("map-search", {
            detail: { type: "reset" },
          })
        );
      }, 10);
    });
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
        {/* Map Area - Always takes full width minus filter sidebar */}
        <div className="relative flex-1 min-w-0">
          {/* Mobile Filters Button - Top Left */}
          {isMobile && (
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent("toggle-filter-sidebar"));
              }}
              className="absolute top-[10px] left-4 z-10 bg-card rounded-full hover:bg-background transition-colors border h-10 px-[14px] gap-2 flex items-center"
              aria-label="Open filters"
            >
              <Filter className="h-4 w-4 text-foreground" />
              <span className="text-sm font-normal text-foreground">Filters</span>
            </button>
          )}

          {/* Site List Panel - Show on desktop always, show on mobile when filters are open (collapsed) */}
          {(!isMobile || (isMobile && isMobileFiltersOpen)) && (
            <>
              <div
                style={{
                  width: isMobile && isMobileFiltersOpen
                    ? "0px" // Collapsed on mobile when filters are open
                    : isSiteListExpanded
                      ? "20rem" /* Tailwind w-80 — matches split-view list column */
                      : "0px",
                  background: "transparent"
                }}
                className={`absolute left-0 top-0 bottom-0 z-30 bg-card transition-all duration-300 overflow-hidden ${isMobile && isMobileFiltersOpen
                  ? "opacity-0 pointer-events-none" // Hidden on mobile when filters are open
                  : isSiteListExpanded
                    ? ""
                    : "opacity-0 pointer-events-none"
                  }`}
              >
                <SiteListPanel
                  filterState={filterState}
                  mapBounds={mapBounds}
                  refreshTrigger={refreshTrigger}
                  onSiteClick={(site) => {
                    window.open(`/s/${site.profile_id}`);
                  }}
                />
              </div>
              {/* Toggle Button - Only show on desktop */}
              {!isMobile && (
                <button
                  onClick={() => setIsSiteListExpanded(!isSiteListExpanded)}
                  className="absolute top-1/2 -translate-y-1/2 z-40 bg-card border border-border rounded-lg p-2 shadow-md hover:bg-background transition-colors"
                  style={{
                    left: isSiteListExpanded ? "20rem" : "0px",
                    transition: "left 0.3s ease-in-out",
                  }}
                  aria-label={isSiteListExpanded ? "Collapse site list" : "Expand site list"}
                >
                  {isSiteListExpanded ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-foreground"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-foreground"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  )}
                </button>
              )}
            </>
          )}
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
              className={`fixed ${isMobile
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
