"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import mapboxgl from "mapbox-gl";

// project imports
import { MapboxProps, Feature } from "@/types/sitefinder";
import useCustomLayers from "./MockupLayers";
import initMap from "./InitMap";
import dataLayers from "./MapLayerControl/dataLayers";
import initBaseLayer from "./MapLayerControl/initBaseLayer";
import {
  getGeocoder,
  isGeocoderAttachedToMap,
  setGeocoderAttachedToMap,
} from "./service";
import { useAuth } from "@/components/Contexts/AuthContext";
import { useRouter } from 'next/navigation';

const CANCER_TYPES = [
  "Breast", "Bladder", "Brain", "Cervix", "Childhood", "Colon",
  "Esophagus", "Kidney", "Leukemia", "Liver", "Lung", "Skin",
  "Oral", "Ovary", "Pancreas", "Prostate", "Stomach", "Thyroid", "Uterus",
];

const Mapbox = ({
  setLayerName,
  setLayerData,
  setLayerFullData,
  setDrawerOpen,
  isMobile,
  mapRef,
  onLoadingStateChange,
  selectedCancerType = CANCER_TYPES[0],
}: MapboxProps & { selectedCancerType?: string }) => {
  const { user, token } = useAuth();
  const customLayers = useCustomLayers();

  const router = useRouter();

  // Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);
  const prevIsMobileRef = useRef<boolean | undefined>(undefined);
  const layerControlsRef = useRef<any>(null);
  const locationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Consolidated refs into a single mapState ref
  const mapStateRef = useRef({
    facilityDataLoaded: false,
    urlParamsProcessed: false,
    initialLoadCompleted: false,
    mapMoved: false,
    currentTileUrl: null as string | null,
    activeRequests: 0,
    lastLoadTime: 0, // Track when we last initiated a load
  });

  // State
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  // Filter metadata state
  const [filterMetadata, setFilterMetadata] = useState<any>(null);

  // Enhanced loading state with type information
  const [loadingState, setLoadingState] = useState({
    isFiltersLoading: false,     // Specifically for filters
    isSearchLoading: false,      // For NLQ/text search
    isAreaSearchLoading: false,  // For "Search this area"
    isAnyLoading: false,         // General loading flag
    isTilesLoading: false,       // Tile loading
    loadingType: "initial" as "area" | "search" | "filter" | "initial",
    loadingMessage: ""           // Optional custom loading message
  });

  const [showSearchAreaButton, setShowSearchAreaButton] = useState<boolean>(false);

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

  // Notify parent about loading state changes
  useEffect(() => {
    if (onLoadingStateChange) {
      onLoadingStateChange(loadingState);
    }

    // Dispatch loading state change events
    window.dispatchEvent(new CustomEvent('mapbox-loading-state-changed', {
      detail: {
        isSearchLoading: loadingState.isSearchLoading,
        isAnyLoading: loadingState.isAnyLoading,
        loadingType: loadingState.loadingType
      }
    }));
  }, [loadingState, onLoadingStateChange]);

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

        // Dispatch filter metadata change event
        window.dispatchEvent(new CustomEvent('filter-metadata-change', {
          detail: { filterMetadata: data.filters }
        }));

        const url = new URL(window.location.href);

        // Update URL with condition if it exists
        if (data.filters?.conditions && data.filters?.conditions?.length > 0 && data.filters.conditions[0].trim()) {
          url.searchParams.set("condition", data.filters?.conditions[0]);
        } else {
          url.searchParams.delete("condition");
        }

        // Update URL with sponsor if it exists
        if (data.filters?.sponsors && data.filters?.sponsors?.length > 0 && data.filters.sponsors[0].trim()) {
          url.searchParams.set("sponsor", data.filters?.sponsors[0]);
        } else {
          url.searchParams.delete("sponsor");
        }

        // Update browser history without reloading the page
        window.history.replaceState({}, "", url.toString());

        // This is the critical part - dispatch an event with the filter metadata
        // so that other components can react to it
        window.dispatchEvent(new CustomEvent('filter-metadata-updated', {
          detail: data.filters
        }));
      } else {
        console.log("No filter metadata available in response");
        setFilterMetadata(null);
        // Dispatch null filter metadata
        window.dispatchEvent(new CustomEvent('filter-metadata-change', {
          detail: { filterMetadata: null }
        }));
      }
    } catch (error) {
      console.error("Error fetching filter metadata:", error);
      setFilterMetadata(null);
      // Dispatch null filter metadata on error
      window.dispatchEvent(new CustomEvent('filter-metadata-change', {
        detail: { filterMetadata: null }
      }));
    }
  }, []);

  // Safety function to ensure loading state is eventually cleared
  const clearAllLoadingStates = useCallback(() => {
    setLoadingState(prev => ({
      ...prev,
      isFiltersLoading: false,
      isSearchLoading: false,
      isAreaSearchLoading: false,
      isAnyLoading: false,
      isTilesLoading: false
    }));

    // Dispatch filter loading state clear
    window.dispatchEvent(new CustomEvent('filter-loading-change', {
      detail: {
        isFiltersLoading: false,
        isSearchLoading: false,
        isAnyLoading: false
      }
    }));

    mapStateRef.current.facilityDataLoaded = true;

    // Check if map has been moved and if so, show search button
    if (mapStateRef.current.mapMoved && mapStateRef.current.initialLoadCompleted) {
      console.log("Map moved and load completed, showing search button");
      setShowSearchAreaButton(true);
    }
  }, []);

  // Function to ensure loading is cleared after a timeout
  const ensureLoadingCleared = useCallback(() => {
    // If loading has been active for more than 8 seconds, force clear it
    const currentTime = Date.now();
    const timeSinceLastLoad = currentTime - mapStateRef.current.lastLoadTime;

    if (timeSinceLastLoad > 8000 && loadingState.isAnyLoading) {
      console.log("Force clearing loading state after timeout");
      clearAllLoadingStates();
    }
  }, [loadingState.isAnyLoading, clearAllLoadingStates]);

  // Main function for loading facility data
  const loadFacilityData = useCallback(async (
    searchQuery?: string,
    forceRefresh: boolean = false,
    loadingSource: "area" | "search" | "filter" | "initial" = "initial"
  ) => {
    if (!mapRef.current) return;

    // Create the tile endpoint with query parameters
    let tileEndpoint = vectorTileEndpoint;
    const queryParams: string[] = [];

    // Add search query if provided
    if (searchQuery) {
      queryParams.push(`nlq=${encodeURIComponent(searchQuery)}`);
    }

    // Get URL parameters for filters
    const url = new URL(window.location.href);
    const condition = url.searchParams.get('condition');
    const sponsor = url.searchParams.get('sponsor');
    const country = url.searchParams.get('country');
    const state = url.searchParams.get('state');

    // Add filter parameters if they exist
    if (condition) queryParams.push(`conditions=${encodeURIComponent(condition)}`);
    if (sponsor) queryParams.push(`sponsors=${encodeURIComponent(sponsor)}`);
    if (country) queryParams.push(`country=${encodeURIComponent(country)}`);
    if (state) queryParams.push(`state=${encodeURIComponent(state)}`);

    // Add query parameters to endpoint
    if (queryParams.length > 0) {
      tileEndpoint = `${tileEndpoint}${tileEndpoint.includes('?') ? '&' : '?'}${queryParams.join('&')}`;
    }

    // Only reload if the tile URL is different or if we're explicitly forcing a refresh
    if (!forceRefresh &&
      tileEndpoint === mapStateRef.current.currentTileUrl &&
      mapStateRef.current.facilityDataLoaded) {
      console.log('Skipping facility data load - same query parameters and already loaded');
      return;
    }

    console.log(`Loading facility data from vector tiles: ${tileEndpoint}`);

    // Set appropriate loading state based on source
    setLoadingState(prev => {
      const newState = { ...prev };

      // Always mark as loading
      newState.isAnyLoading = true;
      newState.isTilesLoading = true;

      // Set specific loading flag based on source
      if (loadingSource === "area") {
        newState.isAreaSearchLoading = true;
        newState.loadingType = "area";
        newState.loadingMessage = "Searching this map area...";
      } else if (loadingSource === "search" || searchQuery) {
        newState.isSearchLoading = true;
        newState.loadingType = "search";
        newState.loadingMessage = searchQuery ? `Searching for "${searchQuery}"...` : "Searching...";
      } else if (loadingSource === "filter") {
        newState.isFiltersLoading = true;
        newState.loadingType = "filter";
        newState.loadingMessage = "Applying filters...";
      } else {
        newState.loadingType = "initial";
        newState.loadingMessage = "Loading site data...";
      }

      return newState;
    });

    // Dispatch filter loading state change event
    window.dispatchEvent(new CustomEvent('filter-loading-change', {
      detail: {
        isFiltersLoading: loadingSource === "filter",
        isSearchLoading: loadingSource === "search" || !!searchQuery,
        isAnyLoading: true,
        loadingType: loadingSource
      }
    }));

    // Dispatch loading state change event
    window.dispatchEvent(new CustomEvent('mapbox-loading-state-changed', {
      detail: {
        isSearchLoading: loadingSource === "search" || !!searchQuery,
        isAnyLoading: true,
        loadingType: loadingSource
      }
    }));

    // Record the time we started loading
    mapStateRef.current.lastLoadTime = Date.now();
    mapStateRef.current.facilityDataLoaded = false;

    try {
      if (!mapRef.current) {
        throw new Error("Map reference lost during facility data loading");
      }

      // Remove previous source and layers if they exist
      if ((mapRef.current as mapboxgl.Map).getSource("base_layer")) {
        ["base_layer", "base_layer-outline"].forEach(layerId => {
          if (mapRef.current && (mapRef.current as mapboxgl.Map).getLayer(layerId)) {
            (mapRef.current as mapboxgl.Map).removeLayer(layerId);
          }
        });
        (mapRef.current as mapboxgl.Map).removeSource("base_layer");
      }

      // Store the current tile URL
      mapStateRef.current.currentTileUrl = tileEndpoint;

      // Add the facility data layer with forceRefresh flag
      initBaseLayer(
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
      await fetchFilterMetadata(tileEndpoint);

      // Mark facility data as loaded - ensure this happens
      setTimeout(() => {
        if (mapRef.current) {
          mapStateRef.current.facilityDataLoaded = true;
          mapStateRef.current.initialLoadCompleted = true; // Make sure this gets set
          console.log("Map initial load completed:", mapStateRef.current.initialLoadCompleted);
        }
      }, 1000);

      // Set a safety timeout to ensure loading state is cleared
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }

      loadingTimeoutRef.current = setTimeout(() => {
        clearAllLoadingStates();
      }, 10000);

    } catch (error) {
      console.error("Error in loadFacilityData:", error);
      mapStateRef.current.facilityDataLoaded = true;
      mapStateRef.current.initialLoadCompleted = true; // Also set in catch block
      clearAllLoadingStates();

      // Dispatch loading state clear on error
      window.dispatchEvent(new CustomEvent('filter-loading-change', {
        detail: {
          isFiltersLoading: false,
          isSearchLoading: false,
          isAnyLoading: false
        }
      }));
    }
  }, [
    vectorTileEndpoint,
    vectorTileSourceLayer,
    user,
    token,
    fetchFilterMetadata,
    clearAllLoadingStates
  ]);

  // Handler for searching the current map area
  const handleSearchArea = useCallback(() => {
    if (!mapRef.current) return;

    const center = (mapRef.current as mapboxgl.Map).getCenter();
    const zoom = (mapRef.current as mapboxgl.Map).getZoom();

    console.log("Searching current area with center:", {
      lat: center.lat,
      lng: center.lng,
      zoom: zoom
    });

    setShowSearchAreaButton(false);

    // Reset the current tile URL to force reload
    mapStateRef.current.currentTileUrl = null;
    mapStateRef.current.mapMoved = false;
    mapStateRef.current.facilityDataLoaded = false;
    mapStateRef.current.lastLoadTime = Date.now();

    // Set loading state with area search type
    setLoadingState(prev => ({
      ...prev,
      isAreaSearchLoading: true,
      isAnyLoading: true,
      isTilesLoading: true,
      loadingType: "area",
      loadingMessage: "Searching this map area..."
    }));

    // Load facility data with force refresh set to true
    loadFacilityData(undefined, true, "area");

    // Set safety timeout
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    loadingTimeoutRef.current = setTimeout(() => {
      ensureLoadingCleared();
    }, 10000);
  }, [loadFacilityData, ensureLoadingCleared]);

  // Add CSS styles for the map UI
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .mapboxgl-ctrl-top-right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }
      .mapboxgl-ctrl-top-right .mapboxgl-ctrl-geocoder {
        z-index: 10;
        margin-bottom: 10px;
        order: -1;
      }
      
      /* Search area button styles */
      .search-area-button {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: white;
        color: #3b82f6;
        font-weight: 600;
        padding: 10px 16px;
        border-radius: 20px;
        border: none;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        z-index: 10;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.2s ease-in-out;
      }
      
      .search-area-button:hover {
        background-color: #f9fafb;
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
      }
      
      .search-area-button svg {
        width: 18px;
        height: 18px;
      }
      
      .search-area-button-hidden {
        transform: translate(-50%, calc(-50% + 20px));
        opacity: 0;
        pointer-events: none;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      console.log("Initializing map for the first time, isMobile:", isMobile);

      // Set initial loading state
      setLoadingState(prev => ({
        ...prev,
        isAnyLoading: true,
        loadingType: "initial",
        loadingMessage: "Initializing map..."
      }));

      mapStateRef.current.lastLoadTime = Date.now();

      // Initialize map
      initMap(mapRef, mapContainerRef, {
        isMobile,
        mapStateRef: mapStateRef
      });

      prevIsMobileRef.current = isMobile;

      // Initialize layer controls
      layerControlsRef.current = dataLayers(
        mapRef,
        customLayers,
        setMapLoaded,
        popupRef,
        setLayerName,
        setLayerData,
        setLayerFullData,
        handleOpenDrawer,
        selectedCancerType
      );

      // Dispatch layer controls change event
      window.dispatchEvent(new CustomEvent('layer-controls-change', {
        detail: { layerControls: layerControlsRef.current }
      }));

      // Add event listeners when map is loaded
      if (mapRef.current) {
        (mapRef.current as mapboxgl.Map).on("load", () => {
          console.log("Map loaded event fired");
          setMapLoaded(true);
          // Dispatch map loaded change event
          window.dispatchEvent(new CustomEvent('map-loaded-change', {
            detail: { mapLoaded: true }
          }));
        });
      }
    }

    return () => {
      // Cleanup
      if (popupRef.current) popupRef.current.remove();
      if (locationMarkerRef.current) locationMarkerRef.current.remove();
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [
    customLayers,
    handleOpenDrawer,
    isMobile,
    setLayerData,
    setLayerName,
    setLayerFullData,
    selectedCancerType,
  ]);

  // Initial data load only when map first loads
  useEffect(() => {
    if (mapRef.current && mapLoaded && !mapStateRef.current.facilityDataLoaded) {
      console.log("Loading initial facility data after map load");

      // Set initial loading state
      setLoadingState(prev => ({
        ...prev,
        isAnyLoading: true,
        loadingType: "initial",
        loadingMessage: "Loading site data..."
      }));

      loadFacilityData();
    }
  }, [mapLoaded, loadFacilityData]);

  // Track map movement for "Search this area" button
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;

    const handleMapMoved = () => {
      console.log("Map moved event triggered");
      console.log("initialLoadCompleted:", mapStateRef.current.initialLoadCompleted);

      // Skip if map is currently loading
      if (loadingState.isAnyLoading) {
        console.log("Skipping search button because map is loading");
        return;
      }

      // Don't show during initial load
      if (!mapStateRef.current.initialLoadCompleted) {
        console.log("Skipping search button because initial load not completed");
        return;
      }

      console.log("Setting mapMoved flag and showing search button");
      mapStateRef.current.mapMoved = true;
      setShowSearchAreaButton(true);
    };

    console.log("Adding moveend listener to map");
    (mapRef.current as mapboxgl.Map).on('moveend', handleMapMoved);

    return () => {
      if (mapRef.current) {
        (mapRef.current as mapboxgl.Map).off('moveend', handleMapMoved);
      }
    };
  }, [mapLoaded, loadingState.isAnyLoading]);

  // Track source data loading/loaded events
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current as mapboxgl.Map;
    let tileLoadTimeout: NodeJS.Timeout;

    // Track when source data starts loading
    const handleSourceDataLoading = (e: any) => {
      // Only track our vector tile source
      if (e.sourceId === 'base_layer' && e.isSourceLoaded === false) {
        clearTimeout(tileLoadTimeout);

        // Mark as loading
        mapStateRef.current.activeRequests += 1;
        setLoadingState(prev => ({
          ...prev,
          isTilesLoading: true,
          isAnyLoading: true,
        }));
      }
    };

    // Track when source data is loaded
    const handleSourceDataLoaded = (e: any) => {
      // Only track our vector tile source
      if (e.sourceId === 'base_layer' && e.isSourceLoaded === true) {
        clearTimeout(tileLoadTimeout);

        // Give a small delay before marking as complete
        tileLoadTimeout = setTimeout(() => {
          mapStateRef.current.activeRequests = Math.max(0, mapStateRef.current.activeRequests - 1);

          if (mapStateRef.current.activeRequests <= 0) {
            // All tile requests finished
            console.log("All tile requests finished, clearing loading state");

            // Check if map was moved and search button should be shown
            if (mapStateRef.current.mapMoved &&
              mapStateRef.current.initialLoadCompleted &&
              !loadingState.isAreaSearchLoading) {
              console.log("Restoring search button visibility after load");
              setShowSearchAreaButton(true);
            }

            // Dispatch event when search loading completes
            if (loadingState.isSearchLoading) {
              console.log("Search results loaded, dispatching event");
              window.dispatchEvent(new CustomEvent('search-results-loaded'));

              // Also dispatch loading state change event
              window.dispatchEvent(new CustomEvent('mapbox-loading-state-changed', {
                detail: {
                  isSearchLoading: false,
                  isAnyLoading: false
                }
              }));
            }

            clearAllLoadingStates();
          }
        }, 200);
      }
    };

    // Handle error case
    const handleError = (e: any) => {
      clearAllLoadingStates();

      // Also restore search button after error
      if (mapStateRef.current.mapMoved && mapStateRef.current.initialLoadCompleted) {
        setShowSearchAreaButton(true);
      }
    };

    // Listen for source data events
    map.on('sourcedataloading', handleSourceDataLoading);
    map.on('sourcedata', handleSourceDataLoaded);
    map.on('error', handleError);

    return () => {
      clearTimeout(tileLoadTimeout);
      map.off('sourcedataloading', handleSourceDataLoading);
      map.off('sourcedata', handleSourceDataLoaded);
      map.off('error', handleError);
    };
  }, [clearAllLoadingStates, loadingState.isAreaSearchLoading, loadingState.isSearchLoading]);

  // Listen for search and filter events
  useEffect(() => {
    // Handle NLQ search
    const handleNlqSearch = (event: CustomEvent) => {
      const { nlq } = event.detail;

      // Set loading state for NLQ search
      setLoadingState(prev => ({
        ...prev,
        isSearchLoading: true,
        isAnyLoading: true,
        isTilesLoading: true,
        loadingType: "search",
        loadingMessage: `Searching for "${nlq}"...`
      }));

      // Dispatch loading state change event
      window.dispatchEvent(new CustomEvent('mapbox-loading-state-changed', {
        detail: {
          isSearchLoading: true,
          isAnyLoading: true,
          loadingType: "search"
        }
      }));

      mapStateRef.current.facilityDataLoaded = false;
      mapStateRef.current.lastLoadTime = Date.now();

      // Force refresh with search source
      loadFacilityData(nlq, true, "search");
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };

    // Handle search query
    const handleSearchQuery = (event: CustomEvent) => {
      const { searchQuery } = event.detail;

      // Set loading state for search
      setLoadingState(prev => ({
        ...prev,
        isSearchLoading: true,
        isAnyLoading: true,
        isTilesLoading: true,
        loadingType: "search",
        loadingMessage: `Searching for "${searchQuery}"...`
      }));

      mapStateRef.current.facilityDataLoaded = false;
      mapStateRef.current.lastLoadTime = Date.now();

      // Force refresh with search source
      loadFacilityData(searchQuery, true, "search");
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };

    // Handle filter events
    const handleApplyFilters = (event: CustomEvent) => {
      const filterData = event.detail;

      // Set loading state for filters
      setLoadingState(prev => ({
        ...prev,
        isFiltersLoading: true,
        isAnyLoading: true,
        isTilesLoading: true,
        loadingType: "filter",
        loadingMessage: "Applying filters..."
      }));

      mapStateRef.current.facilityDataLoaded = false;
      mapStateRef.current.lastLoadTime = Date.now();

      // If endpoint is different, reload data with force refresh
      mapStateRef.current.currentTileUrl = null;
      loadFacilityData(filterData.nlq, true, "filter");
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };

    // Handle filter clearing
    const handleClearFilters = () => {
      // Set loading state for clearing filters
      setLoadingState(prev => ({
        ...prev,
        isFiltersLoading: true,
        isAnyLoading: true,
        isTilesLoading: true,
        loadingType: "filter",
        loadingMessage: "Clearing filters..."
      }));

      mapStateRef.current.facilityDataLoaded = false;
      mapStateRef.current.lastLoadTime = Date.now();

      mapStateRef.current.currentTileUrl = null;
      loadFacilityData(undefined, true, "filter");
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };

    // Handle layer toggle from FilterMenu
    const handleLayerToggle = (event: CustomEvent) => {
      const { layerId, isActive } = event.detail;

      if (layerControlsRef.current && layerControlsRef.current.loadLayer) {
        if (isActive) {
          // Load the layer
          layerControlsRef.current.loadLayer(layerId, selectedCancerType);
        } else {
          // Remove the layer
          layerControlsRef.current.removeLegend();
          // Hide the layer if it exists
          if (mapRef.current) {
            const map = mapRef.current as mapboxgl.Map;
            try {
              if (map.getLayer(layerId)) {
                map.setLayoutProperty(layerId, "visibility", "none");
              }
              const outlineId = `${layerId}-outline`;
              if (map.getLayer(outlineId)) {
                map.setLayoutProperty(outlineId, "visibility", "none");
              }
            } catch (error) {
              console.warn("Error hiding layer:", error);
            }
          }
        }
      }
    };

    // Add event listeners
    window.addEventListener('nlq-search-query', handleNlqSearch as EventListener);
    window.addEventListener('apply-search-query', handleSearchQuery as EventListener);
    window.addEventListener('apply-filters', handleApplyFilters as EventListener);
    window.addEventListener('filters-cleared', handleClearFilters as EventListener);
    window.addEventListener('layer-toggle', handleLayerToggle as EventListener);

    // Clean up listeners
    return () => {
      window.removeEventListener('nlq-search-query', handleNlqSearch as EventListener);
      window.removeEventListener('apply-search-query', handleSearchQuery as EventListener);
      window.removeEventListener('apply-filters', handleApplyFilters as EventListener);
      window.removeEventListener('filters-cleared', handleClearFilters as EventListener);
      window.removeEventListener('layer-toggle', handleLayerToggle as EventListener);
    };
  }, [loadFacilityData, selectedCancerType]);

  // Handle geocoder visibility when isMobile changes
  useEffect(() => {
    // Skip on the initial render
    if (prevIsMobileRef.current === undefined || !mapRef.current) return;

    // Only do something if isMobile has changed
    if (prevIsMobileRef.current !== isMobile) {
      const geocoder = getGeocoder();

      if (geocoder && mapRef.current) {
        if (isMobile && isGeocoderAttachedToMap()) {
          // Switching to mobile: remove geocoder from map
          try {
            (mapRef.current as mapboxgl.Map).removeControl(geocoder);
            setGeocoderAttachedToMap(false);
            (window as any)._mapboxInstance = mapRef.current;
            window.dispatchEvent(new CustomEvent("geocoder-removed-from-map"));
          } catch (e) {
            // Fallback: manually remove the geocoder DOM element
            const geocoderElement = document
              .querySelector(".mapboxgl-ctrl-geocoder")
              ?.closest(".mapboxgl-ctrl");
            if (geocoderElement?.parentNode) {
              geocoderElement.parentNode.removeChild(geocoderElement);
              setGeocoderAttachedToMap(false);
              (window as any)._mapboxInstance = mapRef.current;
              window.dispatchEvent(new CustomEvent("geocoder-removed-from-map"));
            }
          }
        } else if (!isMobile && !isGeocoderAttachedToMap()) {
          // Switching to desktop: add geocoder back to map
          try {
            // Remove from header if present
            const headerGeocoderElement = document.querySelector(
              ".geocoder-container .mapboxgl-ctrl-geocoder"
            );
            if (headerGeocoderElement?.parentElement) {
              while (headerGeocoderElement.parentElement.firstChild) {
                headerGeocoderElement.parentElement.removeChild(headerGeocoderElement.parentElement.firstChild);
              }
            }

            // Add to map
            (mapRef.current as mapboxgl.Map).addControl(geocoder, "top-right");
            setGeocoderAttachedToMap(true);

            // Add result listener
            geocoder.on("result", (e: any) => {
              if (mapRef.current && e.result?.center) {
                // Fly to location
                (mapRef.current as mapboxgl.Map).flyTo({
                  center: e.result.center,
                  zoom: 12,
                  padding: { top: 50, bottom: 50, left: 50, right: 50 },
                });

                // Add marker
                if (locationMarkerRef.current) locationMarkerRef.current.remove();
                const coordinates: [number, number] = [e.result.center[0], e.result.center[1]];
                locationMarkerRef.current = new mapboxgl.Marker()
                  .setLngLat(coordinates)
                  .addTo(mapRef.current as mapboxgl.Map);

                // Reset map moved flag
                mapStateRef.current.mapMoved = false;
                setShowSearchAreaButton(false);
              }
            });
          } catch (error) {
            console.warn("Error adding geocoder:", error);
          }
        }
      }

      // Update the ref
      prevIsMobileRef.current = isMobile;
    }
  }, [isMobile]);

  // Track tile loading events and user navigation
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current as mapboxgl.Map;

    // Detect start of user navigation (drag/zoom)
    const handleMoveStart = () => {
      setLoadingState(prev => ({ ...prev, isUserNavigation: true }));
    };

    // Detect end of user navigation
    const handleMoveEnd = () => {
      // Delay resetting the flag to allow for any final tile loads
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isUserNavigation: false }));
      }, 300);
    };

    const handleTileDataLoading = () => {
      mapStateRef.current.activeRequests += 1;
      setLoadingState(prev => ({ ...prev, isTilesLoading: true }));
    };

    const handleTileDataLoaded = () => {
      mapStateRef.current.activeRequests -= 1;

      if (mapStateRef.current.activeRequests <= 0) {
        mapStateRef.current.activeRequests = 0;
        setLoadingState(prev => ({ ...prev, isTilesLoading: false }));
      }
    };

    const handleTileError = handleTileDataLoaded;

    // Add listeners for user movement
    map.on('movestart', handleMoveStart);
    map.on('dragstart', handleMoveStart);
    map.on('zoomstart', handleMoveStart);

    map.on('moveend', handleMoveEnd);
    map.on('dragend', handleMoveEnd);
    map.on('zoomend', handleMoveEnd);

    // Add listeners for tile loading
    map.on('dataloading', handleTileDataLoading);
    map.on('data', handleTileDataLoaded);
    map.on('error', handleTileError);

    return () => {
      // Remove user movement listeners
      map.off('movestart', handleMoveStart);
      map.off('dragstart', handleMoveStart);
      map.off('zoomstart', handleMoveStart);

      map.off('moveend', handleMoveEnd);
      map.off('dragend', handleMoveEnd);
      map.off('zoomend', handleMoveEnd);

      // Remove tile loading listeners
      map.off('dataloading', handleTileDataLoading);
      map.off('data', handleTileDataLoaded);
      map.off('error', handleTileError);
    };
  }, []);

  // Keep selectedFeatureRef in sync with state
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

  // Add an effect to periodically check and restore search button if needed
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (mapStateRef.current.mapMoved &&
        mapStateRef.current.initialLoadCompleted &&
        !loadingState.isAnyLoading &&
        !showSearchAreaButton) {
        console.log("Restoring search button visibility via interval check");
        setShowSearchAreaButton(true);
      }
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [loadingState.isAnyLoading, showSearchAreaButton]);

  // Listen for set-map-location events from URL params
  useEffect(() => {
    const handleSetMapLocation = (event: CustomEvent) => {
      const { lng, lat, zoom } = event.detail;

      if (!mapRef.current || !mapLoaded) {
        console.log("Map not ready yet, will handle location when loaded");

        // Store the coordinates to apply when map is loaded
        const storedCoords = {
          lng: lng,
          lat: lat,
          zoom: zoom || 12
        };
        sessionStorage.setItem('pending-map-location', JSON.stringify(storedCoords));
        return;
      }

      console.log(`Setting map location to: lng=${lng}, lat=${lat}, zoom=${zoom}`);

      try {
        // Fly to the location
        mapRef.current.flyTo({
          center: [lng, lat],
          zoom: zoom || 12,
          essential: true
        });

        // Add a location marker
        if (locationMarkerRef.current) {
          locationMarkerRef.current.remove();
        }

        locationMarkerRef.current = new mapboxgl.Marker()
          .setLngLat([lng, lat])
          .addTo(mapRef.current);

        // Reset the mapMoved flag to avoid showing "Search this area"
        // since we'll be loading data for this area automatically
        mapStateRef.current.mapMoved = false;
        setShowSearchAreaButton(false);

        // You might want to reload facility data for this area
        // Set facilityDataLoaded to false to trigger a reload
        mapStateRef.current.facilityDataLoaded = false;
        mapStateRef.current.currentTileUrl = null;
        loadFacilityData(undefined, true, "area");

      } catch (error) {
        console.error("Error setting map location:", error);
      }
    };

    // Add listener for the custom event
    window.addEventListener('set-map-location', handleSetMapLocation as EventListener);

    return () => {
      window.removeEventListener('set-map-location', handleSetMapLocation as EventListener);
    };
  }, [mapRef, mapLoaded, loadFacilityData]);

  // Add another effect to handle the case when map loads after URL is processed
  useEffect(() => {
    // Only run once when map first loads
    if (mapRef.current && mapLoaded) {
      // Check for stored coordinates from before map was ready
      const pendingLocationStr = sessionStorage.getItem('pending-map-location');

      if (pendingLocationStr) {
        try {
          const pendingLocation = JSON.parse(pendingLocationStr);

          // Clear the stored coordinates
          sessionStorage.removeItem('pending-map-location');

          // Dispatch the event now that the map is ready
          window.dispatchEvent(new CustomEvent('set-map-location', {
            detail: pendingLocation
          }));
        } catch (error) {
          console.error("Error processing stored map location:", error);
        }
      }

      // Also check URL parameters directly in case we missed the event
      const url = new URL(window.location.href);
      const lng = url.searchParams.get('lng');
      const lat = url.searchParams.get('lat');

      if (lng && lat) {
        window.dispatchEvent(new CustomEvent('set-map-location', {
          detail: {
            lng: parseFloat(lng),
            lat: parseFloat(lat),
            zoom: 12
          }
        }));
      }
    }
  }, [mapLoaded]);

  return (
    <div className="relative h-full">
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />

      {/* Search this area button with inline loading state */}
      {(showSearchAreaButton || loadingState.isAreaSearchLoading) && (
        <button
          onClick={loadingState.isAreaSearchLoading ? undefined : handleSearchArea}
          disabled={loadingState.isAreaSearchLoading}
          className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 
            px-4 py-2 rounded-full shadow-lg z-10 flex items-center space-x-2
            transition-all duration-400 ease-in-out opacity-100 scale-100"
        >
          {loadingState.isAreaSearchLoading ? (
            <svg className="animate-spin h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <div className="h-4 w-4 text-blue-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          )}
          <span className="text-sm font-medium">
            {loadingState.isAreaSearchLoading ? "Searching..." : "Search this area"}
          </span>
        </button>
      )}
    </div>
  );
};

export default Mapbox;