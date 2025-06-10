"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, ReactNode, useCallback } from "react";
import Loader from "@/components/Common/Loader";
import { getPositionStyles } from "../utils";
import { Layer, LayerData } from "@/types/sites/site-finder";
import FilterSidebar from "@/components/Sites/FilterSidebar";
import InfoPanel from "@/components/Sites/InfoPanel";
import NLQFilter from "@/components/Sites/NLQFilter";
import FilterMenu from "@/components/Sites/FilterMenu";

// Use dynamic import for Mapbox with a shorter loading timeout
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 z-30 flex items-center justify-center"
      style={{ height: "100vh" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-low dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
  ssr: false,
});

// Define default layers
const DEFAULT_LAYERS: Layer[] = [
  { id: "2015-2019-acs-counties", name: "US County-Level Demographic" },
  {
    id: "2016-2020-county-cancer-profile",
    name: "2016 - 2020 County Cancer Profile",
  },
  // { id: "world-bank-indicators", name: "2023 World bank indicators" },
  // { id: "cbsa-demographic", name: "2015 - 2019 US CBSA Level Demographic" },
  // { id: "nvss-mortality-2021", name: "2021 NVSS Mortality" },
  // { id: "nvss-mortality-2022", name: "2022 NVSS Mortality" }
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

// Helper function to get animation class
const getAnimationClass = (animationState: "initial" | "opening" | "open" | "closing") => {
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

/**
 * Client component wrapper that creates a static height for the main content area
 * based on the header height
 */
export default function SiteFinderLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Existing state variables
  const [open, setOpen] = useState<boolean>(false);
  const [layerName, setLayerName] = useState<string | undefined>("");
  const [layerData, setLayerData] = useState<LayerData>({});
  const [layerFullData, setLayerFullData] = useState<LayerData>({});

  // Available states for FilterMenu integration
  const [availableConditions] = useState<string[]>([
    "All",
    "Breast Cancer",
    "Diabetes",
  ]);
  const [availableSponsors] = useState<string[]>(["All"]);

  // Filter states - managed at parent level for synchronization
  const [openFilterSidebar, setOpenFilterSidebar] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sponsor, setSponsor] = useState<string>("");
  const [facilityName, setFacilityName] = useState<string>("");
  const [nctID, setNctID] = useState<string>("");
  const [locationType, setLocationType] = useState<"state" | "city" | "zip">(
    "state"
  );
  const [locationValue, setLocationValue] = useState<string>("");

  // NLQ search loading state
  const [isNlqSearchLoading, setIsNlqSearchLoading] = useState<boolean>(false);

  // Other existing states
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [animationState, setAnimationState] = useState<
    "initial" | "opening" | "open" | "closing"
  >("initial");
  const animationTimer = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<any>(null);

  // New states for FilterMenu integration
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    CANCER_TYPES[0]
  );
  const [layerControls, setLayerControls] = useState<any>(null);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [isFiltersLoading, setIsFiltersLoading] = useState<boolean>(false);

  const positionStyles = getPositionStyles(isMobile);

  // Check if the screen is mobile-sized
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint in Tailwind
    };

    // Initial check
    checkIfMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkIfMobile);

    // Indicate that component is ready to render map
    setMapReady(true);

    // Clean up
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  // Update condition and sponsor from filter metadata when it changes
  useEffect(() => {
    if (filterMetadata) {
      const url = new URL(window.location.href);

      // Update condition if it exists in applied filters
      if (
        filterMetadata?.conditions &&
        filterMetadata?.conditions?.length > 0
      ) {
        setCondition(filterMetadata.conditions[0]);
        url.searchParams.set("condition", filterMetadata.conditions[0]);
      } else {
        url.searchParams.delete("condition");
      }

      // Update sponsor if it exists in applied filters
      if (filterMetadata?.sponsors && filterMetadata?.sponsors.length > 0) {
        setSponsor(filterMetadata.sponsors[0]);
        url.searchParams.set("sponsor", filterMetadata.sponsors[0]);
      } else {
        url.searchParams.delete("sponsor");
      }

      // Update FacilityName if it exists in applied filters
      if (filterMetadata?.facility_name) {
        setFacilityName(filterMetadata.facility_name);
        url.searchParams.set("facility_name", filterMetadata.facility_name);
      } else {
        url.searchParams.delete("facility_name");
      }

      // Update NCT ID if it exists in applied filters
      if (filterMetadata?.nct_id) {
        setNctID(filterMetadata.nct_id);
        url.searchParams.set("nct_id", filterMetadata.nct_id);
      } else {
        url.searchParams.delete("nct_id");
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

      setTimeout(() => {
        if (locationType && locationValue) {
          url.searchParams.set("location-type", locationType);
          url.searchParams.set("location-value", locationValue);
        } else {
          url.searchParams.delete("location-type", locationType);
          url.searchParams.delete("location-value", locationValue);
        }
      }, 100);

      window.history.replaceState({}, "", url.toString());
    }
  }, [filterMetadata]);

  // Function to fetch filter metadata
  const fetchFilterMetadata = useCallback(async (endpoint: string) => {
    try {
      // Extract the base URL and query parameters
      const originalUrl = new URL(
        endpoint.replace(/{z}\/{x}\/{y}\.pbf/, ""),
        window.location.origin
      );

      // Keep just the query parameters
      const filterEndpoint = `/api/site/filter-metadata${originalUrl.search}`;

      console.log("Fetching filter metadata from:", filterEndpoint);

      const response = await fetch(filterEndpoint, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-cache",
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch filter metadata: ${response.status}`);
      }

      // Parse the response JSON
      const data = await response.json();

      // Check if we received filter metadata
      if (data && data.filters) {
        setFilterMetadata(data.filters);
      } else {
        console.log("No filter metadata available in response");
        setFilterMetadata(null);
      }
    } catch (error) {
      console.error("Error fetching filter metadata:", error);
      setFilterMetadata(null);
    }
  }, []);

  // Handle URL parameter changes during runtime (for deep linking)
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const lng = params.get("lng");
      const lat = params.get("lat");

      // Auto-open info panel if we have specific coordinates
      // This assumes the map component will handle plotting the marker
      if (lng && lat) {
        // You might want to fetch data here or let the Mapbox component handle it
        setOpen(true);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // UPDATE: Add effect to clear search query when search completes
  useEffect(() => {
    const url = new URL(window.location.href);

    console.log("deleting the bounds in the first loading...")
    url.searchParams.delete("west");
    url.searchParams.delete("south");
    url.searchParams.delete("east");
    url.searchParams.delete("north");

    // Update browser history without reloading the page
    window.history.replaceState({}, "", url.toString());

    const handleSearchCompleted = () => {
      // Clear the search query when search results are loaded
      setSearchQuery("");
    };

    window.addEventListener("search-results-loaded", handleSearchCompleted);

    return () => {
      window.removeEventListener(
        "search-results-loaded",
        handleSearchCompleted
      );
    };
  }, []);

  // Handle NLQ search loading state
  useEffect(() => {
    // Handle when search starts
    const handleNlqSearchStart = (event: CustomEvent) => {
      console.log("NLQ search started");
      setIsNlqSearchLoading(true);
    };

    // Handle when search ends - triggered when Mapbox finishes loading
    const handleSearchComplete = () => {
      console.log("Search loading complete");
      setIsNlqSearchLoading(false);
    };

    // Listen for search start
    window.addEventListener(
      "nlq-search-query",
      handleNlqSearchStart as EventListener
    );

    // Listen for events that indicate search has completed
    window.addEventListener("search-results-loaded", handleSearchComplete);

    // Alternatively, detect the Mapbox loading state changes
    window.addEventListener("mapbox-loading-state-changed", (event: any) => {
      const { isSearchLoading } = event.detail;
      setIsNlqSearchLoading(isSearchLoading);
    });

    // As a fallback, ensure loading state is cleared after a reasonable timeout
    const clearLoadingStateTimeout = setTimeout(() => {
      setIsNlqSearchLoading(false);
    }, 7000); // 7 seconds should be enough for most searches

    return () => {
      window.removeEventListener(
        "nlq-search-query",
        handleNlqSearchStart as EventListener
      );
      window.removeEventListener("search-results-loaded", handleSearchComplete);
      window.removeEventListener(
        "mapbox-loading-state-changed",
        handleSearchComplete as EventListener
      );
      clearTimeout(clearLoadingStateTimeout);
    };
  }, []);

  // Listen for filter loading state changes
  useEffect(() => {
    const handleFilterLoadingChange = (event: CustomEvent) => {
      const { isFiltersLoading: loading } = event.detail;
      setIsFiltersLoading(loading);
    };

    const handleMapLoadedChange = (event: CustomEvent) => {
      const { mapLoaded: loaded } = event.detail;
      setMapLoaded(loaded);
    };

    const handleLayerControlsChange = (event: CustomEvent) => {
      const { layerControls: controls } = event.detail;
      setLayerControls(controls);
    };

    window.addEventListener(
      "filter-loading-change",
      handleFilterLoadingChange as EventListener
    );
    window.addEventListener(
      "map-loaded-change",
      handleMapLoadedChange as EventListener
    );
    window.addEventListener(
      "layer-controls-change",
      handleLayerControlsChange as EventListener
    );

    return () => {
      window.removeEventListener(
        "filter-loading-change",
        handleFilterLoadingChange as EventListener
      );
      window.removeEventListener(
        "map-loaded-change",
        handleMapLoadedChange as EventListener
      );
      window.removeEventListener(
        "layer-controls-change",
        handleLayerControlsChange as EventListener
      );
    };
  }, []);

  // Handle panel visibility with smooth animation for both opening and closing
  useEffect(() => {
    // Clear any existing timers to prevent conflicts
    if (animationTimer.current) {
      clearTimeout(animationTimer.current);
    }

    if (open) {
      // Panel is being opened - first make it visible with initial state
      setIsVisible(true);
      setAnimationState("opening");

      // Then trigger animation by setting it to 'open' state after a small delay
      // This delay is needed for the browser to recognize the initial state
      animationTimer.current = setTimeout(() => {
        setAnimationState("open");
      }, 10);
    } else {
      // Panel is being closed - start the closing animation
      setAnimationState("closing");

      // Remove panel from DOM after animation completes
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

  const closeDrawer = () => {
    setOpen(false);
  };

  // Add or update this useEffect to handle toggling from map to list views
  useEffect(() => {
    const handleToggleMapList = (event: CustomEvent) => {
      console.log(`Toggle button clicked, switching to ListView`);
      if (mapRef.current && typeof mapRef.current.getCenter === "function") {
        try {
          const map = mapRef.current;
          const bounds = map.getBounds();

          // Get the corner coordinates
          const ne = bounds.getNorthEast();
          const sw = bounds.getSouthWest();

          // Update URL with these coordinates
          const url = new URL(window.location.href);
          url.searchParams.set("west", sw.lng.toString());
          url.searchParams.set("south", sw.lat.toString());
          url.searchParams.set("east", ne.lng.toString());
          url.searchParams.set("north", ne.lat.toString());
          window.history.replaceState({}, "", url.toString());
          console.log(`Added map bounds to URL:`, bounds);
        } catch (error) {
          console.error("Error getting map coordinates:", error);
        }
      }
    };

    window.addEventListener(
      "toggle-map-to-list",
      handleToggleMapList as EventListener
    );

    return () => {
      window.removeEventListener(
        "toggle-map-to-list",
        handleToggleMapList as EventListener
      );
    };
  }, [mapRef]);

  // Modify the handleQuerySearchSubmit function to update both state and URL
  const handleQuerySearchSubmit = (query: string) => {
    console.log("Submitting NLQ search:", query);
    // Don't do anything if the query is empty
    if (!query.trim()) {
      return;
    }

    // Set loading state
    setIsNlqSearchLoading(true);
    setSearchQuery("");

    // Dispatch an event specifically for NLQ search
    const searchEvent = new CustomEvent("nlq-search-query", {
      detail: { nlq: query },
    });
    window.dispatchEvent(searchEvent);
  };

  // Handle layer toggle from FilterMenu
  const handleToggleLayer = (layerId: string | null) => {
    setSelectedLayer(layerId);

    // Dispatch event for other components
    window.dispatchEvent(
      new CustomEvent("layer-toggle", {
        detail: { layerId, isActive: layerId !== null },
      })
    );
  };

  // Add/modify this function to update URL with all filter parameters
  const updateURLWithFilters = () => {
    // Create a new URL object from the current location
    const url = new URL(window.location.href);

    // Update URL with condition if it exists
    if (condition.trim()) {
      url.searchParams.set("condition", condition);
    } else {
      url.searchParams.delete("condition");
    }

    // Update URL with sponsor if it exists
    if (sponsor.trim()) {
      url.searchParams.set("sponsor", sponsor);
    } else {
      url.searchParams.delete("sponsor");
    }

    // Update URL with facilityName if it exists
    if (facilityName.trim()) {
      url.searchParams.set("facility_name", facilityName);
    } else {
      url.searchParams.delete("facility_name");
    }

    // Update URL with NCT ID if it exists
    if (nctID.trim()) {
      url.searchParams.set("nct_id", nctID);
    } else {
      url.searchParams.delete("nct_id");
    }

    // Update URL with location information if it exists
    if (locationType.trim() && locationValue) {
      url.searchParams.set("location-type", locationType);
      url.searchParams.set("location-value", locationValue);
    } else {
      url.searchParams.delete("location-type");
      url.searchParams.delete("location-value");
    }

    // Update browser history without reloading the page
    window.history.replaceState({}, "", url.toString());

    console.log("Updated URL with filters:", url.toString());
  };

  // Modify the handleApplyFilters function to update URL parameters
  const handleApplyFilters = () => {
    // Create filter object
    const filterData: any = {};

    // Add condition filter if provided
    if (condition.trim()) {
      filterData.condition = condition.trim();
    }

    // Add sponsor filter if provided
    if (sponsor.trim()) {
      filterData.sponsor = sponsor.trim();
    }

    // Add facilityName filter if provided
    if (facilityName.trim()) {
      filterData.facilityName = facilityName.trim();
    }

    // Add NCT ID filter if provided
    if (nctID.trim()) {
      filterData.nctID = nctID.trim();
    }

    // Add location filter if provided
    if (locationValue.trim() && locationType) {
      filterData.locationType = locationType.trim();
      filterData.locationValue = locationValue.trim();
    }

    // Log the filters being applied
    console.log("Applying filters:", filterData);

    // Update URL with current filter values
    updateURLWithFilters();

    const filterEvent = new CustomEvent("apply-filters-map", {
      detail: filterData,
    });
    window.dispatchEvent(filterEvent);
  };

  const resetFilter = () => {
    // Clear all filter fields
    setCondition("");
    setSponsor("");
    setLocationType("state");
    setLocationValue("");

    // Clear URL parameters
    const url = new URL(window.location.href);
    url.searchParams.delete("condition");
    url.searchParams.delete("sponsor");
    url.searchParams.delete("facility_name");
    url.searchParams.delete("nct_id");
    url.searchParams.delete("location-type");
    url.searchParams.delete("location-value");
    url.searchParams.delete("west");
    url.searchParams.delete("south");
    url.searchParams.delete("east");
    url.searchParams.delete("north");
    window.history.replaceState({}, "", url.toString());

    // Dispatch an event to clear all filters
    window.dispatchEvent(new CustomEvent(`map-filters-cleared`));
  };

  return (
    <FilterSidebar
      showFilter={openFilterSidebar}
      setOpenFilterSidebar={setOpenFilterSidebar}
      availableConditions={availableConditions}
      availableSponsors={availableSponsors}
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
      onLocationTypeChange={(value: string) =>
        setLocationType(value as "state" | "city" | "zip")
      }
      onLocationValueChange={setLocationValue}
      onReset={resetFilter}
      onApply={handleApplyFilters}
      isFiltersLoading={isFiltersLoading}
    >
      {/* FilterMenu component with fixed position at the top and enhanced props */}
      <div
        className="w-full"
        style={{
          height: "72px", // Fixed height as specified
        }}
      >
        <FilterMenu
          mapLoaded={mapLoaded}
          map={mapRef.current}
          layers={DEFAULT_LAYERS}
          selectedCondition={condition}
          selectedSponsor={sponsor}
          selectedFacilityName={facilityName}
          selectedNctID={nctID}
          selectedLocationValue={locationValue}
          selectedLayer={selectedLayer}
          onToggleLayer={handleToggleLayer}
          cancerTypes={CANCER_TYPES}
          selectedCancerType={selectedCancerType}
          setSelectedCancerType={setSelectedCancerType}
          layerControls={layerControls}
          isFiltersLoading={isFiltersLoading}
          openFilterSidebar={openFilterSidebar}
          setOpenFilterSidebar={setOpenFilterSidebar}
          isMapView={true}
          isListView={false}
        />
      </div>
      <div className="relative">
        {/* Render Mapbox - position adjusted to be below FilterMenu */}
        {mapReady && (
          <div
            className=""
            aria-labelledby="map-title"
            role="application"
            style={positionStyles} // This now accounts for FilterMenu height
          >
            <Mapbox
              setLayerName={setLayerName}
              setLayerData={setLayerData}
              setLayerFullData={setLayerFullData}
              setDrawerOpen={setOpen}
              isMobile={isMobile}
              mapRef={mapRef}
              selectedCancerType={selectedCancerType}
              onLoadingStateChange={(state) => {
                setIsFiltersLoading(state.isFiltersLoading);
              }}
              fetchFilterMetadata={fetchFilterMetadata}
            />
          </div>
        )}

        {/* NLQFilter component with fixed position - updated for center alignment */}
        <div
          className="absolute z-20 w-full max-w-screen-md mx-auto left-0 right-0"
          style={{
            top: "auto",
            bottom: isMobile ? "20px" : "40px",
          }}
        >
          <NLQFilter
            searchQuery={searchQuery}
            setSearchQuery={(query) => {
              setSearchQuery(query);
            }}
            onSubmit={handleQuerySearchSubmit}
            isSearchLoading={isNlqSearchLoading}
            fullwidth={true}
          />
        </div>

        {/* Info Panel for desktop */}
        {isVisible && !isMobile && (
          <div
            className={`fixed top-20 right-1.5 bottom-0 z-40 w-96 flex flex-col info-panel-desktop ${getAnimationClass(animationState)}`}
            role="presentation"
            style={{ height: positionStyles.height }}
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
            style={positionStyles}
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

        {/* Add CSS for smooth animations */}
        <style jsx global>{`
          /* Desktop panel animations */
          .info-panel-desktop {
            transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
          }

          .info-panel-desktop.pre-open {
            transform: translateX(100%);
            opacity: 0;
          }

          .info-panel-desktop.open {
            transform: translateX(0);
            opacity: 1;
          }

          .info-panel-desktop.closed {
            transform: translateX(100%);
            opacity: 0;
          }

          /* Mobile panel animations */
          .info-panel-mobile {
            transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
            transform-origin: bottom center;
          }

          .info-panel-mobile.pre-open {
            transform: translateY(30%);
            opacity: 0;
          }

          .info-panel-mobile.open {
            transform: translateY(0);
            opacity: 1;
          }

          .info-panel-mobile.closed {
            transform: translateY(30%);
            opacity: 0;
          }
        `}</style>
        {children}
      </div>
    </FilterSidebar>
  );
}
