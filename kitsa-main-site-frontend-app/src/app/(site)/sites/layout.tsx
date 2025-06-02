"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, ReactNode, useCallback } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import FilterSidebar from "./FilterSidebar";
import InfoPanel from "./InfoPanel";
import NLQFilter from "./NLQFilter";
import ListView from "./ListView";
import FilterMenu from "./FilterMenu";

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

// Define Layer interface for FilterMenu
interface Layer {
  id: string;
  name: string;
}

// Define default layers
const DEFAULT_LAYERS: Layer[] = [
  { id: "2015-2019-acs-counties", name: "US County-Level Demographic" },
  { id: "2016-2020-county-cancer-profile", name: "2016 - 2020 County Cancer Profile" },
  // { id: "world-bank-indicators", name: "2023 World bank indicators" },
  // { id: "cbsa-demographic", name: "2015 - 2019 US CBSA Level Demographic" },
  // { id: "nvss-mortality-2021", name: "2021 NVSS Mortality" },
  // { id: "nvss-mortality-2022", name: "2022 NVSS Mortality" }
];

const CANCER_TYPES = [
  "Breast", "Bladder", "Brain", "Cervix", "Childhood", "Colon",
  "Esophagus", "Kidney", "Leukemia", "Liver", "Lung", "Skin",
  "Oral", "Ovary", "Pancreas", "Prostate", "Stomach", "Thyroid", "Uterus",
];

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
    "All", "Breast Cancer", "Diabetes"
  ]);
  const [availableSponsors] = useState<string[]>(["All"]);

  // Filter states - managed at parent level for synchronization
  const [openFilterSidebar, setOpenFilterSidebar] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sponsor, setSponsor] = useState<string>("");
  const [facilityName, setFacilityName] = useState<string>("");
  const [nctID, setNctID] = useState<string>("");
  const [locationType, setLocationType] = useState<"state" | "city" | "zip">("state");
  const [locationValue, setLocationValue] = useState<string>("");

  const [view, setView] = useState<string>("map");

  // NLQ search loading state
  const [isNlqSearchLoading, setIsNlqSearchLoading] = useState<boolean>(false);

  // Other existing states
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [showListModal, setShowListModal] = useState<boolean>(false);
  const [listAnimationState, setListAnimationState] = useState<
    "initial" | "opening" | "open" | "closing"
  >("initial");
  const [animationState, setAnimationState] = useState<
    "initial" | "opening" | "open" | "closing"
  >("initial");
  const animationTimer = useRef<NodeJS.Timeout | null>(null);
  const listAnimationTimer = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<any>(null);

  // Add this state in SiteFinder.tsx
  const [mapBounds, setMapBounds] = useState<{
    west: string | null;
    south: string | null;
    east: string | null;
    north: string | null;
  }>({ west: null, south: null, east: null, north: null });

  // Add this to track if it's the initial mount
  const isInitialMount = useRef(true);

  // New states for FilterMenu integration
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(CANCER_TYPES[0]);
  const [layerControls, setLayerControls] = useState<any>(null);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [isFiltersLoading, setIsFiltersLoading] = useState<boolean>(false);

  // Update condition and sponsor from filter metadata when it changes
  useEffect(() => {
    if (filterMetadata) {
      const url = new URL(window.location.href);

      // Update condition if it exists in applied filters
      if (filterMetadata?.conditions && filterMetadata?.conditions?.length > 0) {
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
      if (filterMetadata?.facility_name && filterMetadata?.facility_name.length > 0) {
        setFacilityName(filterMetadata.facility_name[0]);
        url.searchParams.set("facility-name", filterMetadata.facility_name[0]);
      } else {
        url.searchParams.delete("facility-name");
      }

      // Update NCT ID if it exists in applied filters
      if (filterMetadata?.nct_id && filterMetadata?.nct_id.length > 0) {
        setFacilityName(filterMetadata.nct_id[0]);
        url.searchParams.set("nct-id", filterMetadata.nct_id[0]);
      } else {
        url.searchParams.delete("nct-id");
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
      const originalUrl = new URL(endpoint.replace(/{z}\/{x}\/{y}\.pbf/, ""), window.location.origin);

      // Keep just the query parameters
      const filterEndpoint = `/api/site/filter-metadata${originalUrl.search}`;

      console.log("Fetching filter metadata from:", filterEndpoint);

      const response = await fetch(filterEndpoint, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-cache'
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

  // Add a function to load filters from URL parameters on page load
  const loadFiltersFromURL = () => {
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);

    console.log("Loading filters from URL parameters:", params.toString());

    // Get filter values from URL
    const conditionParam = params.get("condition");
    const sponsorParam = params.get("sponsor");
    const facilityNameParam = params.get("facility-name");
    const nctIDParam = params.get("nct-id");
    const locationTypeParam = params.get("location-type");
    const locationValueParam = params.get("location-value");

    if (conditionParam) {
      setCondition(conditionParam);
    }

    if (sponsorParam) {
      setSponsor(sponsorParam);
    }

    if (facilityNameParam) {
      setFacilityName(facilityNameParam);
    }

    if (nctIDParam) {
      setNctID(nctIDParam);
    }

    if (locationTypeParam) {
      setLocationType(locationTypeParam as "state" | "city" | "zip");
    }

    if (locationValueParam) {
      setLocationValue(locationValueParam);
    }

    // If any filter was applied, trigger the filter application
    if (conditionParam || sponsorParam || facilityNameParam || nctIDParam || locationTypeParam || locationValueParam) {
      console.log("Loaded filters from URL parameters");
      // Use a slight delay to ensure the state has been updated
      setTimeout(() => {
        handleApplyFilters();
      }, 100);
    }
  };

  // Add useEffect to load filters from URL on initial page load
  useEffect(() => {
    loadFiltersFromURL();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // UPDATE: Add effect to clear search query when search completes
  useEffect(() => {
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

    window.addEventListener("filter-loading-change", handleFilterLoadingChange as EventListener);
    window.addEventListener("map-loaded-change", handleMapLoadedChange as EventListener);
    window.addEventListener("layer-controls-change", handleLayerControlsChange as EventListener);

    return () => {
      window.removeEventListener("filter-loading-change", handleFilterLoadingChange as EventListener);
      window.removeEventListener("map-loaded-change", handleMapLoadedChange as EventListener);
      window.removeEventListener("layer-controls-change", handleLayerControlsChange as EventListener);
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

  // Handle list modal animation
  useEffect(() => {
    // Skip the initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Clear any existing timers to prevent conflicts
    if (listAnimationTimer.current) {
      clearTimeout(listAnimationTimer.current);
    }

    if (showListModal) {
      // For opening, skip the opening state and go directly to open
      // This eliminates any delay while still maintaining the animation
      setListAnimationState("open");

      // Only dispatch event when actually showing the modal (not on initial mount)
      console.log("Showing List View - dispatching listview-shown event");
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("listview-shown"));
      }, 100);
    } else {
      // Modal is being closed - start the closing animation
      setListAnimationState("closing");

      // Dispatch mapview-shown event when closing
      console.log("Hiding List View - dispatching mapview-shown event");
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("mapview-shown"));
      }, 100);

      // Complete animation
      listAnimationTimer.current = setTimeout(() => {
        setListAnimationState("initial");
      }, 300);
    }

    return () => {
      if (listAnimationTimer.current) {
        clearTimeout(listAnimationTimer.current);
      }
    };
  }, [showListModal]);

  const closeDrawer = () => {
    setOpen(false);
  };

  // Helper function to get animation class
  const getAnimationClass = () => {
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

  // Get the top position and height based on mobile status
  const getPositionStyles = () => {
    const headerHeight = isMobile ? "44px" : "64px";
    const filterMenuHeight = isMobile ? "64px" : "72px";

    return {
      height: `calc(100vh - ${headerHeight} - ${filterMenuHeight})`, // Adjust map height
    };
  };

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
      url.searchParams.set("facility-name", facilityName);
    } else {
      url.searchParams.delete("facility-name");
    }

    // Update URL with NCT ID if it exists
    if (nctID.trim()) {
      url.searchParams.set("nct-id", nctID);
    } else {
      url.searchParams.delete("nct-id");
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

    // Dispatch an event to apply all filters
    if (view === 'map') {
      const filterEvent = new CustomEvent("apply-filters-map", {
        detail: filterData,
      });
      window.dispatchEvent(filterEvent);
    } else {
      const filterEvent = new CustomEvent("apply-filters-list", {
        detail: filterData,
      });
      window.dispatchEvent(filterEvent);
    }
  };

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

  const updateURLWithBounds = (bounds: {
    west: number;
    south: number;
    east: number;
    north: number;
  }) => {
    const url = new URL(window.location.href);
    url.searchParams.set("west", bounds.west.toString());
    url.searchParams.set("south", bounds.south.toString());
    url.searchParams.set("east", bounds.east.toString());
    url.searchParams.set("north", bounds.north.toString());
    window.history.replaceState({}, "", url.toString());
  };

  // Handle layer toggle from FilterMenu
  const handleToggleLayer = (layerId: string | null) => {
    setSelectedLayer(layerId);

    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent('layer-toggle', {
      detail: { layerId, isActive: layerId !== null }
    }));
  };

  // Add this to the SiteFinder component to sync filter values when switching back to map view
  useEffect(() => {
    // This effect handles synchronizing filters when returning from list view to map view
    const handleMapViewShown = () => {
      console.log(
        "MapView shown - applying filters from URL to map components"
      );

      setView('map');

      // Get current URL parameters
      const url = new URL(window.location.href);

      const conditionParam = url.searchParams.get("condition") || "";
      const sponsorParam = url.searchParams.get("sponsor") || "";
      const facilityNameParam = url.searchParams.get("facility-name") || "";
      const nctIDParam = url.searchParams.get("nct-id") || "";
      const locationTypeParam = url.searchParams.get("location-type") || "state";
      const locationValueParam = url.searchParams.get("location-value") || "";

      // Always update state to match URL
      setCondition(conditionParam);
      setSponsor(sponsorParam);
      setFacilityName(facilityNameParam);
      setNctID(nctIDParam);
      setLocationType(locationTypeParam as "state" | "city" | "zip");
      setLocationValue(locationValueParam);

      // Always dispatch event for filters (even if empty)
      const filterData: any = {};
      if (conditionParam) filterData.condition = conditionParam;
      if (sponsorParam) filterData.sponsor = sponsorParam;
      if (facilityNameParam) filterData.facility_name = facilityNameParam;
      if (nctIDParam) filterData.nct_id = nctIDParam;
      if (locationTypeParam && locationValueParam) filterData[locationTypeParam] = locationValueParam;

      // Always apply filters to map view
      console.log("Applying filters to map:", filterData);

      const filterEvent = new CustomEvent("apply-filters-map", {
        detail: filterData,
      });
      window.dispatchEvent(filterEvent);
    };

    // Listen for the mapview-shown event
    window.addEventListener("mapview-shown", handleMapViewShown);

    return () => {
      window.removeEventListener("mapview-shown", handleMapViewShown);
    };
  }, [
    searchQuery,
    condition,
    sponsor,
    locationType,
    locationValue,
  ]);

  // Add or update this useEffect to handle toggling between map and list views
  useEffect(() => {
    const handleToggleMapList = (event: CustomEvent) => {
      const { view } = event.detail;

      setView(view);

      console.log(`Toggle button clicked, switching to ${view} view`);

      // Set showListModal based on the view
      const newShowListModal = view === 'list';

      // If switching TO list view FROM map view
      if (newShowListModal && !showListModal) {
        console.log("Switching to ListView - checking for map coordinates");

        if (mapRef.current && typeof mapRef.current.getCenter === "function") {
          try {
            const map = mapRef.current;
            const bounds = map.getBounds();

            // Get the corner coordinates
            const ne = bounds.getNorthEast();
            const sw = bounds.getSouthWest();

            // Update URL with these coordinates
            updateURLWithBounds({
              west: sw.lng,
              south: sw.lat,
              east: ne.lng,
              north: ne.lat,
            });

            // Update mapBounds state
            setMapBounds({
              west: sw.lng.toString(),
              south: sw.lat.toString(),
              east: ne.lng.toString(),
              north: ne.lat.toString(),
            });

            console.log(`Added map bounds to URL:`, bounds);
          } catch (error) {
            console.error("Error getting map coordinates:", error);
          }
        }
      }
      // If switching TO map view FROM list view
      else if (!newShowListModal && showListModal) {
        console.log("Switching to MapView - removing map coordinates from URL");

        // Remove map coordinates from URL when switching to map view
        const url = new URL(window.location.href);
        url.searchParams.delete("lng");
        url.searchParams.delete("lat");
        url.searchParams.delete("zoom");
        url.searchParams.delete("west");
        url.searchParams.delete("south");
        url.searchParams.delete("east");
        url.searchParams.delete("north");
        window.history.replaceState({}, "", url.toString());

        // Reset mapBounds state
        setMapBounds({ west: null, south: null, east: null, north: null });
        console.log("Reapplying filters when switching to MapView");
      }

      // Set the state AFTER updating the URL
      setShowListModal(newShowListModal);
    };

    window.addEventListener('toggle-map-list-view', handleToggleMapList as EventListener);

    return () => {
      window.removeEventListener('toggle-map-list-view', handleToggleMapList as EventListener);
    };
  }, [mapRef, showListModal]);

  // Add this effect:
  useEffect(() => {
    // Sync toggle button state with current view
    const mapToggle = document.querySelector('.map-toggle');
    const listToggle = document.querySelector('.list-toggle');

    if (showListModal) {
      mapToggle?.classList.remove('active');
      listToggle?.classList.add('active');
    } else {
      listToggle?.classList.remove('active');
      mapToggle?.classList.add('active');
    }
  }, [showListModal]);

  const positionStyles = getPositionStyles();

  const resetFilter = () => {
    // Clear all filter fields
    setCondition("");
    setSponsor("");
    setLocationType("state");
    setLocationValue("");

    // Clear URL parameters
    const url = new URL(window.location.href);
    url.searchParams.delete('condition');
    url.searchParams.delete('sponsor');
    url.searchParams.delete('facility-name');
    url.searchParams.delete('nct-id');
    url.searchParams.delete('location-type');
    url.searchParams.delete('location-value');
    url.searchParams.delete('west');
    url.searchParams.delete('south');
    url.searchParams.delete('east');
    url.searchParams.delete('north');
    window.history.replaceState({}, '', url.toString());

    console.log("Filters reset - cleared all filter fields and URL parameters", view);

    // Dispatch an event to clear all filters
    window.dispatchEvent(new CustomEvent(`${view}-filters-cleared`));
  }

  return (
    <FilterSidebar showFilter={openFilterSidebar} setOpenFilterSidebar={setOpenFilterSidebar}
      availableConditions={availableConditions} availableSponsors={availableSponsors}
      selectedCondition={condition} selectedSponsor={sponsor}
      selectedFacilityName={facilityName} selectedNctID={nctID}
      selectedLocationType={locationType} selectedLocationValue={locationValue}
      onConditionChange={setCondition} onSponsorChange={setSponsor}
      onFacilityNameChange={setFacilityName} onNctIDChange={setNctID}
      onLocationTypeChange={(value: string) => setLocationType(value as "state" | "city" | "zip")}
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

        {/* List View Modal with immediate animation */}
        {view === 'list' && (
          <div
            className={`absolute left-0 right-0 top-0 z-30 bg-white dark:bg-gray-800 list-modal ${showListModal ? "list-open" : "list-closed"
              }`}
            style={{
              ...positionStyles,
              display:
                listAnimationState === "initial" && !showListModal
                  ? "none"
                  : "block",
            }}
          >
            <ListView
              searchQuery={searchQuery}
              condition={condition}
              sponsor={sponsor}
              facilityName={facilityName}
              nctID={nctID}
              locationType={locationType}
              locationValue={locationValue}
              setSearchQuery={setSearchQuery}
              setCondition={setCondition}
              setSponsor={setSponsor}
              setFacilityName={setFacilityName}
              setNctID={setNctID}
              setLocationType={(value) => setLocationType(value as "state" | "city" | "zip")}
              setLocationValue={setLocationValue}
              mapBounds={mapBounds}
              setFilterMetadata={setFilterMetadata}
              setIsFiltersLoading={setIsFiltersLoading}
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
            className={`fixed top-20 right-1.5 bottom-0 z-40 w-96 flex flex-col info-panel-desktop ${getAnimationClass()}`}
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
            className={`fixed inset-0 z-50 overflow-hidden flex flex-col info-panel-mobile ${getAnimationClass()}`}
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

        /* List modal animations */
        .list-modal {
          /* Set initial state before animation starts */
          transform: translateY(100%);
          opacity: 0;
          /* Fast transition for responsive feel */
          transition: transform 200ms ease-out, opacity 200ms ease-out;
          /* Ensure animation starts immediately */
          will-change: transform, opacity;
        }

        .list-modal.list-open {
          transform: translateY(0);
          opacity: 1;
        }

        .list-modal.list-closed {
          transform: translateY(100%);
          opacity: 0;
        }
      `}</style>
        {children}
      </div>
    </FilterSidebar>
  );
}