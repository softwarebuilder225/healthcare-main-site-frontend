"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import InfoPanel from "./InfoPanel";
import NLQFilter from "./NLQFilter";
import ListView from "./ListView";
import SiteCardDetailModal from "./Mapbox/MapLayerControl/SiteCardDetailModal";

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

function SiteFinder() {
  // Add state for modal control
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    null
  );

  // Existing state variables
  const [open, setOpen] = useState<boolean>(false);
  const [layerName, setLayerName] = useState<string | undefined>("");
  const [layerData, setLayerData] = useState<LayerData>({});
  const [layerFullData, setLayerFullData] = useState<LayerData>({});

  // Filter states - managed at parent level for synchronization
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sponsorFilter, setSponsorFilter] = useState<string>("");
  const [locationFilterType, setLocationFilterType] = useState<
    "city" | "state" | "zip"
  >("state");
  const [locationValue, setLocationValue] = useState<string>("");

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

  // Add this to track if it's the initial mount
  const isInitialMount = useRef(true);

  // Add a function to load filters from URL parameters on page load
  const loadFiltersFromURL = () => {
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);

    // Get filter values from URL
    const queryParam = params.get("q");
    const conditionParam = params.get("condition");
    const sponsorParam = params.get("sponsor");
    const locationTypeParam = params.get("location_type") as
      | "city"
      | "state"
      | "zip"
      | null;
    const locationValueParam = params.get("location_value");

    // Set state based on URL parameters if they exist
    if (queryParam) {
      setSearchQuery(queryParam);
    }

    if (conditionParam) {
      setCondition(conditionParam);
    }

    if (sponsorParam) {
      setSponsorFilter(sponsorParam);
    }

    if (locationTypeParam && locationValueParam) {
      setLocationFilterType(locationTypeParam as "city" | "state" | "zip");
      setLocationValue(locationValueParam);
    }

    // If any filter was applied, trigger the filter application
    if (queryParam || conditionParam || sponsorParam || locationValueParam) {
      console.log("Loaded filters from URL parameters");
      // Use a slight delay to ensure the state has been updated
      setTimeout(() => {
        handleApplyFilters();
      }, 100);
    }
  };

  // Add this to track if we've processed the ID
  const processedIdRef = useRef(false);

  // Check URL for site ID on mount and URL changes
  useEffect(() => {
    const checkUrlForProfileId = () => {
      const params = new URLSearchParams(window.location.search);
      const profileId = params.get("id");

      // Only process if there's an ID and we haven't processed it already
      if (profileId && !processedIdRef.current) {
        setSelectedProfileId(profileId);
        setIsDetailModalOpen(true);
        processedIdRef.current = true; // Mark as processed
      }
    };

    // Check on mount
    checkUrlForProfileId();

    // Also listen for browser navigation events
    window.addEventListener("popstate", checkUrlForProfileId);
    return () => {
      window.removeEventListener("popstate", checkUrlForProfileId);
    };
  }, []);

  // Add this to reset the processed flag when the modal is closed
  useEffect(() => {
    if (!isDetailModalOpen) {
      processedIdRef.current = false;
    }
  }, [isDetailModalOpen]);

  // Add a close handler that updates URL
  const handleCloseDetailModal = () => {
    // Remove the ID parameter from URL
    const url = new URL(window.location.href);
    url.searchParams.delete("id");
    window.history.replaceState({}, "", url.toString());

    // Close the modal
    setIsDetailModalOpen(false);
  };

  // Add useEffect to load filters from URL on initial page load
  useEffect(() => {
    loadFiltersFromURL();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add or update popstate handler to load filters from URL
  useEffect(() => {
    const handlePopState = () => {
      // Load filters from URL when user navigates with browser back/forward buttons
      loadFiltersFromURL();
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Update the searchQuery initialization effect
  useEffect(() => {
    // Only set search query from URL if it's explicitly provided
    // This prevents maintaining state across refreshes if not intended
    const params = new URLSearchParams(window.location.search);
    const query = params.get("q");

    if (query && query.trim() !== "") {
      setSearchQuery(query);

      // Dispatch event for the search but after a slight delay to ensure map is ready
      setTimeout(() => {
        const searchEvent = new CustomEvent("nlq-search-query", {
          detail: { nlq: query },
        });
        window.dispatchEvent(searchEvent);
      }, 1500);
    } else {
      // Explicitly reset to empty string on page load if no query param
      setSearchQuery("");
    }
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
    return {
      top: isMobile ? "44px" : "64px",
      height: isMobile ? "calc(100vh - 44px)" : "calc(100vh - 64px)",
    };
  };

  // Handle URL parameter changes during runtime (for deep linking)
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const query = params.get("q");
      const lng = params.get("lng");
      const lat = params.get("lat");

      if (query) {
        setSearchQuery(query);
      }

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

    // Update URL with search query if it exists
    if (searchQuery.trim()) {
      url.searchParams.set("q", searchQuery);
    } else {
      url.searchParams.delete("q");
    }

    // Update URL with condition if it exists
    if (condition.trim()) {
      url.searchParams.set("condition", condition);
    } else {
      url.searchParams.delete("condition");
    }

    // Update URL with sponsor if it exists
    if (sponsorFilter.trim()) {
      url.searchParams.set("sponsor", sponsorFilter);
    } else {
      url.searchParams.delete("sponsor");
    }

    // Update URL with location information if it exists
    if (locationValue.trim()) {
      url.searchParams.set("location_type", locationFilterType);
      url.searchParams.set("location_value", locationValue);
    } else {
      url.searchParams.delete("location_type");
      url.searchParams.delete("location_value");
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
      filterData.conditions = condition.trim();
    }

    // Add sponsor filter if provided
    if (sponsorFilter.trim()) {
      filterData.sponsors = sponsorFilter.trim();
    }

    // Add location filter if provided
    if (locationValue.trim()) {
      if (locationFilterType === "city") {
        filterData.city = locationValue.trim();
      } else if (locationFilterType === "state") {
        filterData.state = locationValue.trim();
      } else if (locationFilterType === "zip") {
        filterData.zip = locationValue.trim();
      }
    }

    // Log the filters being applied
    console.log("Applying filters:", filterData);

    // Update URL with current filter values
    updateURLWithFilters();

    // Dispatch an event to apply all filters
    const filterEvent = new CustomEvent("apply-filters", {
      detail: filterData,
    });
    window.dispatchEvent(filterEvent);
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

    // Set the search query in component state
    setSearchQuery(query);

    // Update the URL with the search query
    const url = new URL(window.location.href);
    url.searchParams.set("q", query);
    window.history.replaceState({}, "", url.toString());

    // Dispatch an event specifically for NLQ search
    const searchEvent = new CustomEvent("nlq-search-query", {
      detail: { nlq: query },
    });
    window.dispatchEvent(searchEvent);
  };

  // Add this function to update URL with map coordinates
  const updateURLWithCoordinates = (z: number, x: number, y: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set("z", z.toString());
    url.searchParams.set("x", x.toString());
    url.searchParams.set("y", y.toString());
    window.history.replaceState({}, "", url.toString());
  };

  // Add this to the SiteFinder component to sync filter values when switching back to map view
  useEffect(() => {
    // This effect handles synchronizing filters when returning from list view to map view
    const handleMapViewShown = () => {
      console.log(
        "MapView shown - applying filters from URL to map components"
      );

      // Get current URL parameters
      const url = new URL(window.location.href);

      // Extract filter values from URL
      const queryParam = url.searchParams.get("q") || "";
      const conditionParam = url.searchParams.get("condition") || "";
      const sponsorParam = url.searchParams.get("sponsor") || "";
      const locationTypeParam =
        (url.searchParams.get("location_type") as "city" | "state" | "zip") ||
        "state";
      const locationValueParam = url.searchParams.get("location_value") || "";

      console.log("Retrieved filter values from URL:", {
        q: queryParam,
        condition: conditionParam,
        sponsor: sponsorParam,
        locationType: locationTypeParam,
        locationValue: locationValueParam,
      });

      // Apply these values to map view filters if different from current state
      if (queryParam !== searchQuery) {
        setSearchQuery(queryParam);
      }

      if (conditionParam !== condition) {
        setCondition(conditionParam);
      }

      if (sponsorParam !== sponsorFilter) {
        setSponsorFilter(sponsorParam);
      }

      if (locationTypeParam && locationTypeParam !== locationFilterType) {
        setLocationFilterType(locationTypeParam);
      }

      if (locationValueParam !== locationValue) {
        setLocationValue(locationValueParam);
      }

      // Only dispatch events for non-empty values to prevent clearing existing filters
      const filterData: any = {};

      if (conditionParam) {
        filterData.conditions = conditionParam;
      }

      if (sponsorParam) {
        filterData.sponsors = sponsorParam;
      }

      if (locationValueParam) {
        if (locationTypeParam === "city") {
          filterData.city = locationValueParam;
        } else if (locationTypeParam === "state") {
          filterData.state = locationValueParam;
        } else if (locationTypeParam === "zip") {
          filterData.zip = locationValueParam;
        }
      }

      // Apply filters to map view if any exist
      if (Object.keys(filterData).length > 0) {
        console.log("Applying filters to map:", filterData);

        // Dispatch event for filters
        const filterEvent = new CustomEvent("apply-filters", {
          detail: filterData,
        });
        window.dispatchEvent(filterEvent);
      }

      // Apply search query if it exists
      if (queryParam) {
        console.log("Applying search query to map:", queryParam);

        // Dispatch event for NLQ search
        const searchEvent = new CustomEvent("nlq-search-query", {
          detail: { nlq: queryParam },
        });
        window.dispatchEvent(searchEvent);
      }
    };

    // Listen for the mapview-shown event
    window.addEventListener("mapview-shown", handleMapViewShown);

    return () => {
      window.removeEventListener("mapview-shown", handleMapViewShown);
    };
  }, [
    searchQuery,
    condition,
    sponsorFilter,
    locationFilterType,
    locationValue,
  ]);

  const positionStyles = getPositionStyles();

  return (
    <div className="relative h-full w-full">
      {/* Render Mapbox */}
      {mapReady && (
        <div
          className="absolute inset-0 z-20"
          aria-labelledby="map-title"
          role="application"
          style={positionStyles}
        >
          <Mapbox
            setLayerName={setLayerName}
            setLayerData={setLayerData}
            setLayerFullData={setLayerFullData}
            setDrawerOpen={setOpen}
            isMobile={isMobile}
            mapRef={mapRef}
          />
        </div>
      )}

      {/* List View Modal with immediate animation */}
      <div
        className={`fixed inset-0 z-30 bg-white dark:bg-gray-800 list-modal ${
          showListModal ? "list-open" : "list-closed"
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
          sponsorFilter={sponsorFilter}
          locationFilterType={locationFilterType}
          locationValue={locationValue}
          setSearchQuery={setSearchQuery}
          setCondition={setCondition}
          setSponsorFilter={setSponsorFilter}
          setLocationFilterType={setLocationFilterType}
          setLocationValue={setLocationValue}
        />
      </div>

      {/* NLQFilter component with fixed position */}
      <div
        className="fixed top-[73px] left-[150px] right-[250px]"
        style={{ zIndex: 20 }}
      >
        <NLQFilter
          searchQuery={searchQuery}
          setSearchQuery={(query) => {
            setSearchQuery(query);
          }}
          onSubmit={handleQuerySearchSubmit}
          isSearchLoading={isNlqSearchLoading}
        />
      </div>

      {/* Toggle component between map and list */}
      <div className="fixed bottom-6 md:bottom-12 left-0 right-0 z-50 pointer-events-none">
        <div className="flex justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-full shadow-lg transition-all duration-300 flex items-center pointer-events-auto"
            onClick={() => {
              // Toggle list modal - calculate new value before using it
              const newShowListModal = !showListModal;

              console.log(
                `Toggling view from ${showListModal ? "list" : "map"} to ${
                  newShowListModal ? "list" : "map"
                }`
              );

              // If we're SHOWING the list modal (switching FROM map TO list)
              if (newShowListModal) {
                console.log(
                  "Switching to ListView - checking for map coordinates: ",
                  mapRef.current
                );

                // Update URL with current map view before switching to list view
                if (
                  mapRef.current &&
                  typeof mapRef.current.getCenter === "function"
                ) {
                  console.log("Map reference found, extracting coordinates");
                  try {
                    const map = mapRef.current;
                    const center = map.getCenter();
                    const zoom = map.getZoom();

                    // Get tile coordinates for the current view
                    const z = Math.floor(zoom - 2);
                    const x = Math.floor(
                      ((center.lng + 180) / 360) * Math.pow(2, z)
                    );
                    const y = Math.floor(
                      ((1 -
                        Math.log(
                          Math.tan((center.lat * Math.PI) / 180) +
                            1 / Math.cos((center.lat * Math.PI) / 180)
                        ) /
                          Math.PI) /
                        2) *
                        Math.pow(2, z)
                    );

                    // Update URL with these coordinates
                    updateURLWithCoordinates(z, x, y);
                    console.log(
                      `Added map coordinates to URL: z=${z}, x=${x}, y=${y}`
                    );
                  } catch (error) {
                    console.error("Error getting map coordinates:", error);
                  }
                } else {
                  console.warn(
                    "Map reference is not available - can't add coordinates to URL"
                  );
                }
              }
              // If we're HIDING the list modal (switching FROM list TO map)
              else {
                console.log(
                  "Switching to MapView - removing map coordinates from URL"
                );

                // Remove map coordinates from URL when switching to map view
                const url = new URL(window.location.href);
                url.searchParams.delete("lng");
                url.searchParams.delete("lat");
                url.searchParams.delete("zoom");
                url.searchParams.delete("z");
                url.searchParams.delete("x");
                url.searchParams.delete("y");
                window.history.replaceState({}, "", url.toString());
              }

              // Set the state AFTER updating the URL
              setShowListModal(newShowListModal);

              // The event will be dispatched in the useEffect for showListModal
            }}
          >
            {!showListModal ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
                Show List
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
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
                Show Map
              </>
            )}
          </button>
        </div>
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

      {isDetailModalOpen && (
        <SiteCardDetailModal
          isOpen={isDetailModalOpen}
          onClose={handleCloseDetailModal}
          facilityId={selectedProfileId || undefined}
        />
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
    </div>
  );
}

export default SiteFinder;
