"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import mapboxgl from "mapbox-gl";
import { LoaderCircle, Search } from "lucide-react";

// project imports
import {
  OptimizedMapboxProps as BaseOptimizedMapboxProps,
  Feature,
} from "@/types/sites/site-finder";
import useCustomLayers from "./MockupLayers";
import initMap from "./InitMap";
import dataLayers from "./MapLayerControl/dataLayers";
import initBaseLayer from "./MapLayerControl/initBaseLayer";
import { useAuth } from "@/components/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { urlParamsToFilterState } from "@/utils/urlFilters";

// Extended OptimizedMapboxProps interface with additional properties used in this component
interface OptimizedMapboxProps extends BaseOptimizedMapboxProps {
  selectedCancerType?: string;
  onLayerLoadingChange?: (loading: boolean) => void;
}

const Mapbox = ({
  setLayerName,
  setLayerData,
  setLayerFullData,
  setDrawerOpen,
  isMobile,
  mapRef,
  loadingState,
  onLoadingStateChange,
  onMapLoaded,
  onLayerControlsChange,
  selectedCancerType,
  fetchFilterMetadata,
  saveMapBounds,
  onLayerLoadingChange,
}: OptimizedMapboxProps) => {
  const { user, token } = useAuth();
  const customLayers = useCustomLayers();
  const router = useRouter();

  // Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);
  const layerControlsRef = useRef<any>(null);
  const locationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Simplified map state tracking
  const mapStateRef = useRef({
    facilityDataLoaded: false,
    initialLoadCompleted: false,
    mapMoved: false,
    currentTileUrl: null as string | null,
    activeRequests: 0,
    lastLoadTime: 0,
    justSearchedArea: false, // New flag to prevent button reappearing immediately
  });

  // Local state
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [showSearchAreaButton, setShowSearchAreaButton] =
    useState<boolean>(false);

  // Memoized vector tile endpoint
  const vectorTileEndpoint = useMemo(() => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/api/site/site_list_map/{z}/{x}/{y}.pbf`;
    }
    return `/api/site/site_list_map/{z}/{x}/{y}.pbf`;
  }, []);

  const vectorTileSourceLayer = "sites";

  // Handler callbacks
  const handleOpenDrawer = useCallback(() => {
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  // Safety function to clear loading states
  const clearLoadingState = useCallback(() => {
    onLoadingStateChange(false);
    mapStateRef.current.facilityDataLoaded = true;

    // Show search button if map has moved and we haven't just searched
    if (
      mapStateRef.current.mapMoved &&
      mapStateRef.current.initialLoadCompleted &&
      !mapStateRef.current.justSearchedArea
    ) {
      setShowSearchAreaButton(true);
    }
  }, [onLoadingStateChange]);

  const getLayerStatus = (map: mapboxgl.Map) => {
    const source = map.getSource("base_layer");
    const layer = map.getLayer("base_layer");

    if (!source || !layer) {
      return {
        exists: false,
        loaded: false,
        hasFeatures: false,
        visibleFeatures: 0,
      };
    }

    const isLoaded = map.isSourceLoaded("base_layer");
    const renderedFeatures = map.queryRenderedFeatures({
      layers: ["base_layer"],
    });

    return {
      exists: true,
      loaded: isLoaded,
      hasFeatures: renderedFeatures.length > 0,
      visibleFeatures: renderedFeatures.length,
      source: source,
      layer: layer,
    };
  };

  // Main function for loading facility data
  const loadFacilityData = useCallback(
    async (
      searchQuery?: string,
      forceRefresh: boolean = false,
      loadingSource?: string
    ) => {
      if (!mapRef.current) return;

      // Create the tile endpoint with query parameters
      let tileEndpoint = vectorTileEndpoint;
      const queryParams: string[] = [];

      // Add search query if provided
      if (searchQuery) {
        queryParams.push(`nlq=${encodeURIComponent(searchQuery)}`);
      }

      // Get filter values from localStorage and URL (URL takes precedence)
      if (typeof window !== "undefined") {
        // First, try to get filters from URL parameters (most reliable)
        const urlParams = new URLSearchParams(window.location.search);
        const urlFilters = urlParamsToFilterState(urlParams);

        // Also get filters from localStorage as fallback
        const stored = localStorage.getItem("list-view-table-filters");
        let localStorageFilters: any[] = [];
        if (stored) {
          try {
            localStorageFilters = JSON.parse(stored);
          } catch (err) {
            console.error("Error parsing filters from localStorage:", err);
          }
        }

        // Merge filters: URL filters take precedence, then localStorage
        const getFilterValue = (filterKey: string) => {
          // Check URL filters first
          if (filterKey === "condition" && urlFilters.condition) {
            return urlFilters.condition;
          }
          if (filterKey === "sponsor" && urlFilters.sponsor) {
            return urlFilters.sponsor;
          }
          if (filterKey === "facility_name" && urlFilters.facilityName) {
            return urlFilters.facilityName;
          }
          if (filterKey === "nct_id" && urlFilters.nctID) {
            return urlFilters.nctID;
          }
          if (filterKey === "organizationId" && urlFilters.organizationId) {
            return urlFilters.organizationId.toString();
          }
          if (filterKey === "siteGroups" && urlFilters.siteGroups) {
            return urlFilters.siteGroups;
          }

          // Fallback to localStorage
          const filter = localStorageFilters.find(
            (f: any) => f.key === filterKey
          );
          return filter?.value;
        };

        // Add filter parameters
        const filterParams = [
          ["condition", "conditions"],
          ["sponsor", "sponsors"],
          ["facility_name", "facility_name"],
          ["nct_id", "nct_id"],
          ["organizationId", "org_id"],
          ["siteGroups", "site_tags"],
        ] as const;

        filterParams.forEach(([filterKey, apiParam]) => {
          const value = getFilterValue(filterKey);
          if (value) {
            // Handle array values (like siteGroups)
            if (Array.isArray(value)) {
              if (value.length > 0) {
                queryParams.push(
                  `${apiParam}=${encodeURIComponent(value.join(","))}`
                );
              }
            } else {
              queryParams.push(`${apiParam}=${encodeURIComponent(value)}`);
            }
          }
        });
      }

      // Add query parameters to endpoint
      if (queryParams.length > 0) {
        tileEndpoint = `${tileEndpoint}${
          tileEndpoint.includes("?") ? "&" : "?"
        }${queryParams.join("&")}`;
      }

      // Only reload if different URL or forced refresh
      if (
        !forceRefresh &&
        tileEndpoint === mapStateRef.current.currentTileUrl &&
        mapStateRef.current.facilityDataLoaded
      ) {
        return;
      }

      // Set loading state
      const loadingType =
        (loadingSource as "initial" | "search" | "filter" | "area") ||
        (searchQuery ? "search" : "initial");
      const message = searchQuery
        ? `Searching for "${searchQuery}"...`
        : loadingSource === "area"
        ? "Searching this map area..."
        : "Loading site data...";

      onLoadingStateChange(true, loadingType, message);
      mapStateRef.current.lastLoadTime = Date.now();
      mapStateRef.current.facilityDataLoaded = false;

      try {
        if (!mapRef.current) {
          throw new Error("Map reference lost during facility data loading");
        }

        // Store the current tile URL
        mapStateRef.current.currentTileUrl = tileEndpoint;

        // Add the facility data layer
        await initBaseLayer(
          mapRef,
          router,
          selectedFeatureRef,
          setSelectedFeature,
          tileEndpoint,
          vectorTileSourceLayer,
          user?.id,
          token,
          forceRefresh
        );

        // Fetch filter metadata
        await fetchFilterMetadata?.(tileEndpoint);

        // Mark facility data as loaded
        setTimeout(() => {
          if (mapRef.current) {
            mapStateRef.current.facilityDataLoaded = true;
            mapStateRef.current.initialLoadCompleted = true;
          }
        }, 1000);

        // Safety timeout
        if (loadingTimeoutRef.current) {
          clearTimeout(loadingTimeoutRef.current);
        }
        loadingTimeoutRef.current = setTimeout(() => {
          clearLoadingState();

          const status = getLayerStatus(mapRef.current as mapboxgl.Map);

          if (status.exists && status.loaded && status.hasFeatures) {
            if (status.visibleFeatures === 0) {
              onLoadingStateChange(false, loadingType, "No Results found");
            }
          } else if (status.exists && status.loaded && !status.hasFeatures) {
            onLoadingStateChange(false, loadingType, "No Results found");
          }
        }, 4000);
      } catch (error) {
        console.error("Error in loadFacilityData:", error);
        mapStateRef.current.facilityDataLoaded = true;
        mapStateRef.current.initialLoadCompleted = true;
        clearLoadingState();
      }
    },
    [
      vectorTileEndpoint,
      user,
      token,
      fetchFilterMetadata,
      clearLoadingState,
      onLoadingStateChange,
    ]
  );

  // Handler for searching the current map area
  const handleSearchArea = useCallback(() => {
    if (!mapRef.current) return;

    setShowSearchAreaButton(false);
    mapStateRef.current.currentTileUrl = null;
    mapStateRef.current.mapMoved = false;
    mapStateRef.current.facilityDataLoaded = false;
    mapStateRef.current.justSearchedArea = true; // Prevent immediate reappearance

    onLoadingStateChange(true, "area", "Searching this map area...");

    // Save bounds first to trigger list update
    saveMapBounds(mapRef);

    loadFacilityData(undefined, true, "area");

    // Allow button to appear again after 2 seconds
    setTimeout(() => {
      mapStateRef.current.justSearchedArea = false;
    }, 2000);
  }, [loadFacilityData, onLoadingStateChange, saveMapBounds]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      onLoadingStateChange(true, "initial", "Initializing map...");
      mapStateRef.current.lastLoadTime = Date.now();

      // Initialize map
      initMap(mapRef, mapContainerRef, {
        isMobile,
        mapStateRef: mapStateRef,
      });

      // Initialize layer controls
      layerControlsRef.current = dataLayers(
        mapRef,
        customLayers,
        onMapLoaded,
        popupRef,
        setLayerName,
        setLayerData,
        setLayerFullData,
        handleOpenDrawer,
        selectedCancerType
      );

      onLayerControlsChange(layerControlsRef.current);

      // Add event listeners when map is loaded
      if (mapRef.current) {
        (mapRef.current as mapboxgl.Map).on("load", () => {
          console.log("Map loaded");
          onMapLoaded(true);

          // Save initial map bounds to trigger site list API call
          saveMapBounds(mapRef);

          // Update URL with initial map position after map loads
          try {
            const center = mapRef.current?.getCenter();
            const zoom = mapRef.current?.getZoom();
            if (
              center &&
              zoom !== undefined &&
              typeof window !== "undefined" &&
              window.updateUrlWithMapPosition
            ) {
              window.updateUrlWithMapPosition({
                x: center.lng,
                y: center.lat,
                z: zoom,
              });
            }
          } catch (error) {
            console.warn(
              "Error updating URL with initial map position:",
              error
            );
          }
        });
      }
    }

    return () => {
      if (popupRef.current) popupRef.current.remove();
      if (locationMarkerRef.current) locationMarkerRef.current.remove();
      if (loadingTimeoutRef.current) clearTimeout(loadingTimeoutRef.current);
    };
  }, [
    customLayers,
    handleOpenDrawer,
    isMobile,
    setLayerData,
    setLayerName,
    setLayerFullData,
    selectedCancerType,
    onMapLoaded,
    onLayerControlsChange,
    onLoadingStateChange,
  ]);

  // Track map movement for "Search this area" button and URL updates
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current as mapboxgl.Map;

    const handleMapMoved = () => {
      // Skip if loading or initial load not completed
      if (loadingState.isLoading || !mapStateRef.current.initialLoadCompleted) {
        return;
      }

      mapStateRef.current.mapMoved = true;
      setShowSearchAreaButton(true);

      // Update URL with map position
      try {
        const center = map.getCenter();
        const zoom = map.getZoom();
        if (typeof window !== "undefined" && window.updateUrlWithMapPosition) {
          window.updateUrlWithMapPosition({
            x: center.lng,
            y: center.lat,
            z: zoom,
          });
        }
      } catch (error) {
        console.warn("Error updating URL with map position:", error);
      }
    };

    const handleMapZoomed = () => {
      // Update URL on zoom changes
      try {
        const center = map.getCenter();
        const zoom = map.getZoom();
        if (typeof window !== "undefined" && window.updateUrlWithMapPosition) {
          window.updateUrlWithMapPosition({
            x: center.lng,
            y: center.lat,
            z: zoom,
          });
        }
      } catch (error) {
        console.warn("Error updating URL with map position:", error);
      }
    };

    map.on("moveend", handleMapMoved);
    map.on("zoomend", handleMapZoomed);

    return () => {
      if (mapRef.current) {
        const m = mapRef.current as mapboxgl.Map;
        m.off("moveend", handleMapMoved);
        m.off("zoomend", handleMapZoomed);
      }
    };
  }, [loadingState.isLoading]);

  // Track source data loading/loaded events - FIXED VERSION
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current as mapboxgl.Map;
    let tileLoadTimeout: NodeJS.Timeout;

    const handleSourceDataLoading = (e: any) => {
      if (e.sourceId === "base_layer" && e.isSourceLoaded === false) {
        clearTimeout(tileLoadTimeout);
        mapStateRef.current.activeRequests += 1;
      }
    };

    const handleSourceDataLoaded = (e: any) => {
      if (e.sourceId === "base_layer" && e.isSourceLoaded === true) {
        clearTimeout(tileLoadTimeout);

        tileLoadTimeout = setTimeout(() => {
          mapStateRef.current.activeRequests = Math.max(
            0,
            mapStateRef.current.activeRequests - 1
          );

          if (mapStateRef.current.activeRequests <= 0) {
            // Dispatch event when search loading completes
            if (loadingState.type === "search") {
              window.dispatchEvent(new CustomEvent("search-results-loaded"));
            }

            clearLoadingState();

            // Restore search button if needed - FIXED: Added justSearchedArea check
            if (
              mapStateRef.current.mapMoved &&
              mapStateRef.current.initialLoadCompleted &&
              !mapStateRef.current.justSearchedArea
            ) {
              setShowSearchAreaButton(true);
            }
          }
        }, 200);
      }
    };

    const handleError = () => {
      clearLoadingState();
      // FIXED: Added justSearchedArea check here too
      if (
        mapStateRef.current.mapMoved &&
        mapStateRef.current.initialLoadCompleted &&
        !mapStateRef.current.justSearchedArea
      ) {
        setShowSearchAreaButton(true);
      }
    };

    map.on("sourcedataloading", handleSourceDataLoading);
    map.on("sourcedata", handleSourceDataLoaded);
    map.on("error", handleError);

    return () => {
      clearTimeout(tileLoadTimeout);
      map.off("sourcedataloading", handleSourceDataLoading);
      map.off("sourcedata", handleSourceDataLoaded);
      map.off("error", handleError);
    };
  }, [clearLoadingState, loadingState.type]);

  // Listen for consolidated search events
  useEffect(() => {
    const handleMapSearch = (event: CustomEvent) => {
      const { query, type, filters } = event.detail;

      if (type === "nlq") {
        mapStateRef.current.facilityDataLoaded = false;
        mapStateRef.current.lastLoadTime = Date.now();
        mapStateRef.current.justSearchedArea = false; // Reset flag for new searches
        loadFacilityData(query, true, "search");
        mapStateRef.current.mapMoved = false;
        setShowSearchAreaButton(false);
      } else if (type === "filter") {
        mapStateRef.current.facilityDataLoaded = false;
        mapStateRef.current.lastLoadTime = Date.now();
        mapStateRef.current.currentTileUrl = null;
        mapStateRef.current.justSearchedArea = false; // Reset flag for new searches
        loadFacilityData(undefined, true, "filter");
        mapStateRef.current.mapMoved = false;
        setShowSearchAreaButton(false);
      } else if (type === "reset") {
        mapStateRef.current.facilityDataLoaded = false;
        mapStateRef.current.lastLoadTime = Date.now();
        mapStateRef.current.currentTileUrl = null;
        mapStateRef.current.justSearchedArea = false; // Reset flag for resets
        loadFacilityData(undefined, true, "filter");
        mapStateRef.current.mapMoved = false;
        setShowSearchAreaButton(false);
      }
    };

    // Handle layer toggle
    const handleLayerToggle = (event: CustomEvent) => {
      const { layerId, isActive } = event.detail;

      if (layerControlsRef.current?.loadLayer) {
        if (isActive) {
          layerControlsRef.current.loadLayer(layerId, selectedCancerType);
        } else {
          layerControlsRef.current.removeLegend();
          if (mapRef.current) {
            const map = mapRef.current as mapboxgl.Map;
            try {
              [layerId, `${layerId}-outline`].forEach((id) => {
                if (map.getLayer(id)) {
                  map.setLayoutProperty(id, "visibility", "none");
                }
              });
            } catch (error) {
              console.warn("Error hiding layer:", error);
            }
          }
        }
      }
    };

    // Handle location setting
    const handleSetMapLocation = (event: CustomEvent) => {
      const { lng, lat, zoom = 8 } = event.detail;

      if (!mapRef.current) {
        const storedCoords = { lng, lat, zoom };
        sessionStorage.setItem(
          "pending-map-location",
          JSON.stringify(storedCoords)
        );
        return;
      }

      try {
        mapRef.current.flyTo({
          center: [lng, lat],
          zoom: zoom,
          essential: true,
        });

        if (locationMarkerRef.current) {
          locationMarkerRef.current.remove();
        }

        locationMarkerRef.current = new mapboxgl.Marker()
          .setLngLat([lng, lat])
          .addTo(mapRef.current);

        mapStateRef.current.mapMoved = false;
        mapStateRef.current.justSearchedArea = false; // Reset flag for location changes
        setShowSearchAreaButton(false);
        mapStateRef.current.facilityDataLoaded = false;
        mapStateRef.current.currentTileUrl = null;
        loadFacilityData(undefined, true, "area");
      } catch (error) {
        console.error("Error setting map location:", error);
      }
    };

    window.addEventListener("map-search", handleMapSearch as EventListener);
    window.addEventListener("layer-toggle", handleLayerToggle as EventListener);
    window.addEventListener(
      "set-map-location",
      handleSetMapLocation as EventListener
    );

    return () => {
      window.removeEventListener(
        "map-search",
        handleMapSearch as EventListener
      );
      window.removeEventListener(
        "layer-toggle",
        handleLayerToggle as EventListener
      );
      window.removeEventListener(
        "set-map-location",
        handleSetMapLocation as EventListener
      );
    };
  }, [loadFacilityData, selectedCancerType]);

  // Initial data load when map first loads
  useEffect(() => {
    if (mapRef.current && !mapStateRef.current.facilityDataLoaded) {
      const onMapLoad = () => {
        loadFacilityData();
      };

      if ((mapRef.current as mapboxgl.Map).loaded()) {
        onMapLoad();
      } else {
        (mapRef.current as mapboxgl.Map).on("load", onMapLoad);
      }
    }
  }, [loadFacilityData]);

  // Handle pending location from session storage
  useEffect(() => {
    if (mapRef.current) {
      const pendingLocationStr = localStorage.getItem("pending-map-location");
      if (pendingLocationStr) {
        try {
          const pendingLocation = JSON.parse(pendingLocationStr);
          localStorage.removeItem("pending-map-location");
          window.dispatchEvent(
            new CustomEvent("set-map-location", { detail: pendingLocation })
          );
        } catch (error) {
          console.error("Error processing stored map location:", error);
        }
      }
    }
  }, []);

  // Keep selectedFeatureRef in sync
  useEffect(() => {
    selectedFeatureRef.current = selectedFeature;
  }, [selectedFeature]);

  // Close drawer when cancer type changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [selectedCancerType, setDrawerOpen]);

  // Update cancer type in layer controls
  useEffect(() => {
    if (layerControlsRef.current?.updateCancerType) {
      layerControlsRef.current.updateCancerType(selectedCancerType);
    }
  }, [selectedCancerType]);

  // Memoized mobile-responsive button styles
  const searchButtonStyles = useMemo(() => {
    const isMobileScreen =
      typeof window !== "undefined" && window.innerWidth < 768;
    return {
      top: isMobileScreen ? "16px" : "24px", // Less top spacing on mobile
      padding: isMobileScreen ? "6px 12px" : "8px 16px", // Less padding on mobile
    };
  }, []);

  return (
    <div className="relative h-full">
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />

      {/* Search this area button - Mobile Optimized */}
      {showSearchAreaButton ||
      (loadingState.isLoading && loadingState.type === "area") ? (
        <button
          onClick={loadingState.isLoading ? undefined : handleSearchArea}
          disabled={loadingState.isLoading}
          className="absolute left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 
            rounded-full shadow-lg z-10 flex items-center
            transition-all duration-400 ease-in-out opacity-100 scale-100"
          style={searchButtonStyles}
        >
          {loadingState.isLoading && loadingState.type === "area" ? (
            <LoaderCircle
              className="animate-spin text-blue-500"
              size={
                typeof window !== "undefined" && window.innerWidth < 768
                  ? 12
                  : 16
              }
            />
          ) : (
            <Search
              className="text-blue-500"
              size={
                typeof window !== "undefined" && window.innerWidth < 768
                  ? 12
                  : 16
              }
            />
          )}
          <span
            className="font-medium ml-2"
            style={{
              fontSize:
                typeof window !== "undefined" && window.innerWidth < 768
                  ? "12px"
                  : "14px",
            }}
          >
            {loadingState.isLoading && loadingState.type === "area"
              ? "Searching..."
              : "Search this area"}
          </span>
        </button>
      ) : (
        <>
          {loadingState.isLoading && (
            <div
              className="absolute left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 
              rounded-full shadow-lg z-10 flex items-center
              transition-all duration-400 ease-in-out opacity-100 scale-100"
              style={searchButtonStyles}
            >
              <LoaderCircle
                className="animate-spin text-blue-500"
                size={
                  typeof window !== "undefined" && window.innerWidth < 768
                    ? 12
                    : 16
                }
              />
              <span
                className="font-medium ml-2"
                style={{
                  fontSize:
                    typeof window !== "undefined" && window.innerWidth < 768
                      ? "12px"
                      : "14px",
                }}
              >
                Loading...
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Mapbox;
