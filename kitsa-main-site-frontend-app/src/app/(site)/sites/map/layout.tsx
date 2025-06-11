"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, ReactNode, useCallback, useMemo } from "react";
import Loader from "@/components/Common/Loader";
import { LoadingState, FilterState, LayerData } from "@/types/sites/site-finder";
import FilterSidebar from "@/components/Sites/FilterSidebar";
import InfoPanel from "@/components/Sites/InfoPanel";
import NLQFilter from "@/components/Sites/NLQFilter";
import FilterMenu from "@/components/Sites/FilterMenu";
import { DEFAULT_LAYERS, CANCER_TYPES, DEFAULT_FILTER_STATE } from "@/constants/sites";

// Use dynamic import for Mapbox
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div className="bg-gray-200 dark:bg-gray-700 fixed inset-0 z-30 flex items-center justify-center" style={{ height: "100vh" }}>
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-low dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
  ssr: false,
});

// Helper function to get animation class
const getAnimationClass = (animationState: "initial" | "opening" | "open" | "closing") => {
  switch (animationState) {
    case "initial": return "";
    case "opening": return "pre-open";
    case "open": return "open";
    case "closing": return "closed";
    default: return "";
  }
};

export default function SiteFinderLayout({ children }: { children: ReactNode }) {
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

  const [filterState, setFilterState] = useState<FilterState>(DEFAULT_FILTER_STATE);

  // Layer and UI state
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(CANCER_TYPES[0]);
  const [layerControls, setLayerControls] = useState<any>(null);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);

  // Panel animation state
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [animationState, setAnimationState] = useState<"initial" | "opening" | "open" | "closing">("initial");

  // Refs
  const animationTimer = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<any>(null);
  // Add ref for AbortController to handle cancelling filter metadata requests
  const filterMetadataAbortController = useRef<AbortController | null>(null);
  // Add refs for debouncing and caching
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const lastEndpoint = useRef<string>("");

  // Available options for filters
  const availableConditions = useMemo(() => ["All", "Breast Cancer", "Diabetes"], []);
  const availableSponsors = useMemo(() => ["All"], []);

  // Consolidated loading state management
  const updateLoadingState = useCallback((isLoading: boolean, type?: LoadingState['type'], message?: string) => {
    setLoadingState(prev => ({
      isLoading,
      type: type || prev.type,
      message: message || (isLoading ? "Loading..." : ""),
    }));
  }, []);

  // Consolidated filter state management
  const updateFilterState = useCallback((updates: Partial<FilterState>) => {
    setFilterState(prev => ({ ...prev, ...updates }));
  }, []);

  // URL parameter management
  const updateURLWithFilters = useCallback((filters: FilterState) => {
    const url = new URL(window.location.href);

    // Set or delete parameters based on filter values
    const paramMap = [
      ['condition', filters.condition],
      ['sponsor', filters.sponsor],
      ['facility_name', filters.facilityName],
      ['nct_id', filters.nctID],
      ['location-type', filters.locationType && filters.locationValue ? filters.locationType : ''],
      ['location-value', filters.locationValue],
    ];

    paramMap.forEach(([key, value]) => {
      if (value?.trim()) {
        url.searchParams.set(key, value.trim());
      } else {
        url.searchParams.delete(key);
      }
    });

    window.history.replaceState({}, "", url.toString());
  }, []);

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

      const originalUrl = new URL(endpoint.replace(/{z}\/{x}\/{y}\.pbf/, ""), window.location.origin);
      const filterEndpoint = `/api/site/filter-metadata${originalUrl.search}`;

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
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error("Error fetching filter metadata:", error);
        setFilterMetadata(null);
      }
    } finally {
      // Clear the controller reference when request completes
      filterMetadataAbortController.current = null;
    }
  }, []);

  // Filter metadata fetching with debouncing and duplicate prevention
  const fetchFilterMetadata = useCallback(async (endpoint: string) => {
    // Skip if same endpoint is already being requested
    if (lastEndpoint.current === endpoint && filterMetadataAbortController.current) {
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
  }, [cancelFilterMetadataRequest, performFilterMetadataFetch]);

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

    // Update URL after a short delay to ensure state is updated
    setTimeout(() => updateURLWithFilters({ ...filterState, ...updates }), 100);
  }, [filterMetadata, updateFilterState, updateURLWithFilters]);

  // Handle URL parameter changes for deep linking
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const lng = params.get("lng");
      const lat = params.get("lat");

      if (lng && lat) {
        setOpen(true);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Clear search query and bounds on initial load
  useEffect(() => {
    const url = new URL(window.location.href);
    ["west", "south", "east", "north"].forEach(param => {
      url.searchParams.delete(param);
    });
    window.history.replaceState({}, "", url.toString());

    const handleSearchCompleted = () => updateFilterState({ searchQuery: "" });
    window.addEventListener("search-results-loaded", handleSearchCompleted);

    return () => window.removeEventListener("search-results-loaded", handleSearchCompleted);
  }, [updateFilterState]);

  // Consolidated event handling
  useEffect(() => {
    // Handle NLQ search
    const handleNlqSearch = (event: CustomEvent) => {
      const { nlq } = event.detail;
      updateLoadingState(true, "search", `Searching for "${nlq}"...`);
      updateFilterState({ searchQuery: "" });

      // Dispatch consolidated search event
      window.dispatchEvent(new CustomEvent("map-search", {
        detail: { query: nlq, type: "nlq" }
      }));
    };

    // Handle filter application
    const handleApplyFilters = () => {
      updateLoadingState(true, "filter", "Applying filters...");
      updateURLWithFilters(filterState);

      window.dispatchEvent(new CustomEvent("map-search", {
        detail: { filters: filterState, type: "filter" }
      }));
    };

    // Handle filter reset
    const handleResetFilters = () => {
      updateFilterState(DEFAULT_FILTER_STATE);

      const url = new URL(window.location.href);
      ["condition", "sponsor", "facility_name", "nct_id", "location-type", "location-value", "west", "south", "east", "north"].forEach(param => {
        url.searchParams.delete(param);
      });
      window.history.replaceState({}, "", url.toString());

      window.dispatchEvent(new CustomEvent("map-search", {
        detail: { type: "reset" }
      }));
    };

    // Handle toggle from map to list view - now cancels pending filter metadata requests
    const handleToggleMapList = () => {
      // Cancel any pending filter metadata requests
      cancelFilterMetadataRequest();

      if (mapRef.current?.getCenter) {
        try {
          const bounds = mapRef.current.getBounds();
          const ne = bounds.getNorthEast();
          const sw = bounds.getSouthWest();

          const url = new URL(window.location.href);
          url.searchParams.set("west", sw.lng.toString());
          url.searchParams.set("south", sw.lat.toString());
          url.searchParams.set("east", ne.lng.toString());
          url.searchParams.set("north", ne.lat.toString());
          window.history.replaceState({}, "", url.toString());
        } catch (error) {
          console.error("Error getting map coordinates:", error);
        }
      }
    };

    // Handle loading state changes from map
    const handleLoadingStateChange = (event: CustomEvent) => {
      const { isLoading, type, message } = event.detail;
      updateLoadingState(isLoading, type, message);
    };

    // Add event listeners
    const events = [
      ["nlq-search-query", handleNlqSearch],
      ["apply-filters-map", handleApplyFilters],
      ["map-filters-cleared", handleResetFilters],
      ["toggle-map-to-list", handleToggleMapList],
      ["map-loading-change", handleLoadingStateChange],
    ] as const;

    events.forEach(([event, handler]) => {
      window.addEventListener(event, handler as EventListener);
    });

    return () => {
      events.forEach(([event, handler]) => {
        window.removeEventListener(event, handler as EventListener);
      });
    };
  }, [filterState, updateLoadingState, updateFilterState, updateURLWithFilters, cancelFilterMetadataRequest]);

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

  const handleQuerySearchSubmit = useCallback((query: string) => {
    if (!query.trim()) return;

    updateLoadingState(true, "search", `Searching for "${query}"...`);
    updateFilterState({ searchQuery: "" });

    window.dispatchEvent(new CustomEvent("nlq-search-query", {
      detail: { nlq: query }
    }));
  }, [updateLoadingState, updateFilterState]);

  const handleToggleLayer = useCallback((layerId: string | null) => {
    setSelectedLayer(layerId);
    window.dispatchEvent(new CustomEvent("layer-toggle", {
      detail: { layerId, isActive: layerId !== null }
    }));
  }, []);

  const handleApplyFilters = useCallback(() => {
    updateLoadingState(true, "filter", "Applying filters...");
    updateURLWithFilters(filterState);

    window.dispatchEvent(new CustomEvent("apply-filters-map", {
      detail: filterState
    }));
  }, [filterState, updateLoadingState, updateURLWithFilters]);

  return (
    <FilterSidebar
      showFilter={openFilterSidebar}
      setOpenFilterSidebar={setOpenFilterSidebar}
      availableConditions={availableConditions}
      availableSponsors={availableSponsors}
      selectedCondition={filterState.condition}
      selectedSponsor={filterState.sponsor}
      selectedFacilityName={filterState.facilityName}
      selectedNctID={filterState.nctID}
      selectedLocationType={filterState.locationType}
      selectedLocationValue={filterState.locationValue}
      onConditionChange={(value) => updateFilterState({ condition: value })}
      onSponsorChange={(value) => updateFilterState({ sponsor: value })}
      onFacilityNameChange={(value) => updateFilterState({ facilityName: value })}
      onNctIDChange={(value) => updateFilterState({ nctID: value })}
      onLocationTypeChange={(value) => updateFilterState({ locationType: value as "state" | "city" | "zip" })}
      onLocationValueChange={(value) => updateFilterState({ locationValue: value })}
      onReset={() => window.dispatchEvent(new CustomEvent("map-filters-cleared"))}
      onApply={handleApplyFilters}
      isFiltersLoading={loadingState.isLoading && loadingState.type === "filter"}
    >
      {/* FilterMenu */}
      <div className="w-full" style={{ height: "72px" }}>
        <FilterMenu
          mapLoaded={mapLoaded}
          map={mapRef.current}
          layers={DEFAULT_LAYERS}
          selectedCondition={filterState.condition}
          selectedSponsor={filterState.sponsor}
          selectedFacilityName={filterState.facilityName}
          selectedNctID={filterState.nctID}
          selectedLocationValue={filterState.locationValue}
          selectedLayer={selectedLayer}
          onToggleLayer={handleToggleLayer}
          cancerTypes={CANCER_TYPES}
          selectedCancerType={selectedCancerType}
          setSelectedCancerType={setSelectedCancerType}
          layerControls={layerControls}
          isFiltersLoading={loadingState.isLoading && loadingState.type === "filter"}
          openFilterSidebar={openFilterSidebar}
          setOpenFilterSidebar={setOpenFilterSidebar}
          isMapView={true}
          isListView={false}
        />
      </div>

      <div className="relative">
        {/* Mapbox */}
        {mapReady && (
          <div
            className=""
            aria-labelledby="map-title"
            role="application"
            style={{ height: `calc(100vh - ${isMobile ? "44px" : "64px"} - ${isMobile ? "64px" : "72px"})` }}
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
            />
          </div>
        )}

        {/* NLQ Filter */}
        <div className="absolute z-20 w-full max-w-screen-md mx-auto left-0 right-0 b-[20px] md:b-[40px]">
          <NLQFilter
            searchQuery={filterState.searchQuery}
            setSearchQuery={(query) => updateFilterState({ searchQuery: query })}
            onSubmit={handleQuerySearchSubmit}
            isSearchLoading={loadingState.isLoading && loadingState.type === "search"}
            fullwidth={true}
          />
        </div>

        {/* Info Panel for desktop */}
        {isVisible && !isMobile && (
          <div
            className={`fixed top-20 right-1.5 bottom-0 z-40 w-96 flex flex-col info-panel-desktop ${getAnimationClass(animationState)}`}
            role="presentation"
            style={{ height: `calc(100vh - ${isMobile ? "44px" : "64px"} - ${isMobile ? "64px" : "72px"})` }}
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
            className={`fixed inset-0 z-50 overflow-hidden flex flex-col info-panel-mobile ${getAnimationClass(animationState)}`}
            role="dialog"
            aria-modal="true"
            style={{ height: `calc(100vh - ${isMobile ? "44px" : "64px"} - ${isMobile ? "64px" : "72px"})` }}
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