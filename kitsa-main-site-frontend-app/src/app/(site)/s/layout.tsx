"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, ReactNode, useCallback } from "react";
import Loader from "@/components/ui/Loader";
import {
  LoadingState,
  FilterState,
  LayerData,
} from "@/types/sites/site-finder";
import FilterSidebar from "@/components/ui/sites/FilterSidebar";
import InfoPanel from "@/components/ui/sites/InfoPanel";
import NLQFilter from "@/components/ui/sites/NLQFilter";
import FilterMenu from "@/components/ui/sites/_FilterMenu";
import {
  DEFAULT_LAYERS,
  CANCER_TYPES,
  DEFAULT_FILTER_STATE,
  FILTERS_STORAGE_KEY,
} from "@/constants/sites";
import { urlParamsToFilterState, hasUrlFilters } from "@/utils/urlFilters";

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

export default function SiteFinderLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Core state
  const [open, setOpen] = useState<boolean>(false);
  const [layerName, setLayerName] = useState<string | undefined>("");
  const [layerData, setLayerData] = useState<LayerData>({});
  const [layerFullData, setLayerFullData] = useState<LayerData>({});
  const [openFilterSidebar, setOpenFilterSidebar] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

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
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "text",
      value: "",
    },
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "text",
      value: "",
    },
    {
      key: "zip",
      label: "Zip",
      chipLabel: "Zip",
      type: "text",
      value: "",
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
          const stateValue = filters.find((f: any) => f.key === "state")?.value;
          const cityValue = filters.find((f: any) => f.key === "city")?.value;
          const zipValue = filters.find((f: any) => f.key === "zip")?.value;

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
            locationType: stateValue
              ? "state"
              : cityValue
              ? "city"
              : zipValue
              ? "zip"
              : "state",
            locationValue: stateValue || cityValue || zipValue || "",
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
            : filter.key === "state"
            ? filterState.locationType === "state"
              ? filterState.locationValue
              : ""
            : filter.key === "city"
            ? filterState.locationType === "city"
              ? filterState.locationValue
              : ""
            : filter.key === "zip"
            ? filterState.locationType === "zip"
              ? filterState.locationValue
              : ""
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
              : filter.key === "state"
              ? filterState.locationType === "state"
                ? filterState.locationValue
                : ""
              : filter.key === "city"
              ? filterState.locationType === "city"
                ? filterState.locationValue
                : ""
              : filter.key === "zip"
              ? filterState.locationType === "zip"
                ? filterState.locationValue
                : ""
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
      // If active organization is kitsa, strip org/site tag params from metadata query
      let search = originalUrl.search;
      try {
        const activeRaw = localStorage.getItem("active-org");
        const active = activeRaw ? JSON.parse(activeRaw) : null;
        if (active?.org_type !== "kitsa") {
          const sp = new URLSearchParams(originalUrl.search);
          sp.delete("org_id");
          sp.delete("site_tags");
          search = sp.toString() ? `?${sp.toString()}` : "";
        }
      } catch {}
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

    return () => window.removeEventListener("resize", checkIfMobile);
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

    // Handle location
    if (filterMetadata.state) {
      updates.locationType = "state";
      updates.locationValue = filterMetadata.state;
    } else if (filterMetadata.city) {
      updates.locationType = "city";
      updates.locationValue = filterMetadata.city;
    } else if (filterMetadata.zip) {
      updates.locationType = "zip";
      updates.locationValue = filterMetadata.zip;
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

    const handleSearchCompleted = () => updateFilterState({ searchQuery: "" });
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

        // Store bounds and zoom in localStorage
        localStorage.setItem(
          "map-bounds",
          JSON.stringify({
            west: sw.lng,
            south: sw.lat,
            east: ne.lng,
            north: ne.lat,
            zoom: zoom,
          })
        );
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

  const handleQuerySearchSubmit = useCallback(
    (query: string) => {
      if (!query.trim()) return;

      updateLoadingState(true, "search", `Searching for "${query}"...`);
      updateFilterState({ searchQuery: "" });

      window.dispatchEvent(
        new CustomEvent("map-search", {
          detail: { query: query, type: "nlq" },
        })
      );
    },
    [updateLoadingState, updateFilterState]
  );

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

    window.dispatchEvent(
      new CustomEvent("map-search", {
        detail: { type: "reset" },
      })
    );
  }, []);

  return (
    <FilterSidebar
      showFilter={openFilterSidebar}
      setOpenFilterSidebar={setOpenFilterSidebar}
      filterState={filterState}
      updateFilterState={updateFilterState}
      isMapView={true}
      onReset={handleResetFilters}
      onApply={handleApplyFilters}
      isFiltersLoading={
        loadingState.isLoading && loadingState.type === "filter"
      }
    >
      {/* FilterMenu */}
      <div className="w-full" style={{ height: "72px" }}>
        <FilterMenu
          mapLoaded={mapLoaded}
          map={mapRef.current}
          layers={DEFAULT_LAYERS}
          selectedLayer={selectedLayer}
          onToggleLayer={handleToggleLayer}
          filterState={filterState}
          updateFilterState={updateFilterState}
          cancerTypes={CANCER_TYPES}
          selectedCancerType={selectedCancerType}
          setSelectedCancerType={setSelectedCancerType}
          layerControls={layerControls}
          loadingState={loadingState}
          openFilterSidebar={openFilterSidebar}
          setOpenFilterSidebar={setOpenFilterSidebar}
          isMapView={true}
          onReset={handleResetFilters}
          onApply={handleApplyFilters}
        />
      </div>

      <div className="relative">
        {/* Mapbox */}
        {mapReady && (
          <div
            className=""
            aria-labelledby="map-title"
            role="application"
            style={{
              height: `calc(100dvh - ${isMobile ? "44px" : "64px"} - 72px)`,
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
            />
          </div>
        )}

        {/* NLQ Filter */}
        <div className="absolute z-20 w-full max-w-screen-md mx-auto left-0 right-0 b-[20px] md:b-[40px]">
          <NLQFilter
            searchQuery={filterState.searchQuery}
            setSearchQuery={(query) =>
              updateFilterState({ searchQuery: query })
            }
            onSubmit={handleQuerySearchSubmit}
            isSearchLoading={
              loadingState.isLoading && loadingState.type === "search"
            }
            fullwidth={true}
          />
        </div>

        {/* Info Panel for desktop */}
        {isVisible && !isMobile && (
          <div
            className={`fixed top-20 right-1.5 bottom-0 z-40 w-96 flex flex-col info-panel-desktop ${getAnimationClass(
              animationState
            )}`}
            role="presentation"
            style={{
              height: `calc(100dvh - ${isMobile ? "44px" : "64px"} - 72px)`,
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

        {/* Full-screen modal for mobile */}
        {isVisible && isMobile && (
          <div
            className={`fixed inset-0 z-50 overflow-hidden flex flex-col info-panel-mobile ${getAnimationClass(
              animationState
            )}`}
            role="dialog"
            aria-modal="true"
            style={{
              height: `calc(100dvh - ${isMobile ? "44px" : "64px"} - 72px)`,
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
        {children}
      </div>
    </FilterSidebar>
  );
}
