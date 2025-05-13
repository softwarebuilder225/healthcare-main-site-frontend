"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import mapboxgl from "mapbox-gl";

// project imports
import { MapboxProps, Feature } from "@/types/sitefinder";
import useCustomLayers from "./MockupLayers";
import initMap from "./InitMap";
import dataLayers from "./MapLayerControl/dataLayers";
import MapLayerControlPanel from "./MapLayerControl/ControlPanel";
import initBaseLayer from "./MapLayerControl/initBaseLayer";
import {
  getGeocoder,
  isGeocoderAttachedToMap,
  setGeocoderAttachedToMap,
} from "./service";
import { useAuth } from "@/components/Contexts/AuthContext";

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
}: MapboxProps) => {
  const { user, token } = useAuth();
  const customLayers = useCustomLayers();

  // Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);
  const prevIsMobileRef = useRef<boolean | undefined>(undefined);
  const layerControlsRef = useRef<any>(null);
  const locationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  
  // Consolidated refs into a single mapState ref
  const mapStateRef = useRef({
    facilityDataLoaded: false,
    urlParamsProcessed: false,
    initialLoadCompleted: false,
    mapMoved: false,
    currentTileUrl: null as string | null,
    activeRequests: 0,
  });

  // State
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(CANCER_TYPES[0]);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  
  // NEW: Add filter metadata state
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  
  // UI State
  const [loadingState, setLoadingState] = useState({
    isLoadingFacilityData: false,
    isTilesLoading: false,
    showLoadingIndicator: false,
    isUserNavigation: false,
    isExplicitSearch: false // Track if loading is from explicit user search action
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

  // NEW: Add function to fetch filter metadata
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
        console.log("Received filter metadata:", data.filters);
        setFilterMetadata(data.filters);
        
        // Optionally dispatch an event with the filter metadata
        window.dispatchEvent(new CustomEvent('filter-metadata-updated', {
          detail: data.filters
        }));
      } else {
        console.log("No filter metadata available in response");
        setFilterMetadata(null);
      }
    } catch (error) {
      console.error("Error fetching filter metadata:", error);
      setFilterMetadata(null);
    }
  }, []);

  // This is the critical function we need to update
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

    // Temporarily mark data as not loaded to allow tile requests through transformRequest
    mapStateRef.current.facilityDataLoaded = false;

    // Set explicit search flag to true to show loading indicator
    setLoadingState(prev => ({...prev, isExplicitSearch: true}));
    
    // Load facility data with force refresh set to true
    loadFacilityData(undefined, true);
  }, []);

  const loadFacilityData = useCallback(async (searchQuery?: string, forceRefresh: boolean = false) => {
    if (!mapRef.current || loadingState.isLoadingFacilityData) return;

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
    
    // Add filter parameters if they exist
    if (condition) queryParams.push(`conditions=${encodeURIComponent(condition)}`);
    if (sponsor) queryParams.push(`sponsors=${encodeURIComponent(sponsor)}`);
    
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

    try {
      // Set loading state
      setLoadingState(prev => ({
        ...prev, 
        isLoadingFacilityData: true,
        // Only set isExplicitSearch if forceRefresh is true or if it was already true
        // This ensures we maintain the flag from handleSearchArea
        isExplicitSearch: forceRefresh || prev.isExplicitSearch
      }));
      
      // Reset the loaded flag
      mapStateRef.current.facilityDataLoaded = false;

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
        selectedFeatureRef,
        setSelectedFeature,
        tileEndpoint,
        vectorTileSourceLayer,
        user?.id,
        token,
        forceRefresh // Pass the forceRefresh flag to initBaseLayer
      );

      // NEW: Fetch filter metadata
      await fetchFilterMetadata(tileEndpoint);

      // Ensure layer visibility
      setTimeout(() => {
        if (mapRef.current && (mapRef.current as mapboxgl.Map).getLayer("base_layer")) {
          (mapRef.current as mapboxgl.Map).setLayoutProperty("base_layer", "visibility", "visible");
        }
      }, 500);

      // Mark facility data as loaded
      // mapStateRef.current.facilityDataLoaded = false;
      mapStateRef.current.initialLoadCompleted = true;
    } catch (error) {
      console.error("Error in loadFacilityData:", error);
    } finally {
      setLoadingState(prev => ({
        ...prev, 
        isLoadingFacilityData: false,
        // Reset isExplicitSearch to false if we were doing a forced refresh
        isExplicitSearch: forceRefresh ? false : prev.isExplicitSearch
      }));
    }
  }, [vectorTileEndpoint, vectorTileSourceLayer, user, token, loadingState.isLoadingFacilityData, fetchFilterMetadata]);

  const handleLayerToggle = useCallback((layer: string | null) => {
    setSelectedLayer(layer);

    if (popupRef.current) {
      popupRef.current.remove();
    }

    // If a new layer is selected, load it with the current cancer type
    if (layer && layerControlsRef.current?.loadLayer) {
      layerControlsRef.current.loadLayer(layer, selectedCancerType);
    }
  }, [selectedCancerType]);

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

      // Initialize map
      initMap(mapRef, mapContainerRef, {
        isMobile,
        addGeocoderToMap: !isMobile,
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

      // Add event listeners when map is loaded
      if (mapRef.current) {
        (mapRef.current as mapboxgl.Map).on("load", () => {
          console.log("Map loaded event fired");
          setMapLoaded(true);
        });
      }
    }

    return () => {
      // Cleanup
      if (popupRef.current) popupRef.current.remove();
      if (locationMarkerRef.current) locationMarkerRef.current.remove();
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
      loadFacilityData();
    }
  }, [mapLoaded, loadFacilityData]);

  // Track map movement for "Search this area" button
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;

    const handleMapMoved = () => {
      // Don't show during initial load
      if (!mapStateRef.current.initialLoadCompleted) return;
      
      mapStateRef.current.mapMoved = true;
      setShowSearchAreaButton(true);
    };

    (mapRef.current as mapboxgl.Map).on('moveend', handleMapMoved);
    
    return () => {
      if (mapRef.current) {
        (mapRef.current as mapboxgl.Map).off('moveend', handleMapMoved);
      }
    };
  }, [mapLoaded]);

  // Listen for search and filter events
  useEffect(() => {
    // Handle NLQ search
    const handleNlqSearch = (event: CustomEvent) => {
      const { nlq } = event.detail;
      // Always force refresh on explicit search actions
      loadFacilityData(nlq, true);
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };
    
    // Handle search query
    const handleSearchQuery = (event: CustomEvent) => {
      const { searchQuery } = event.detail;
      // Always force refresh on explicit search actions
      loadFacilityData(searchQuery, true);
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };
    
    // Handle filter events
    const handleApplyFilters = (event: CustomEvent) => {
      const filterData = event.detail;
      
      // Build endpoint with filter parameters
      let tileEndpoint = vectorTileEndpoint;
      const queryParams: string[] = [];
      
      if (filterData.conditions) queryParams.push(`conditions=${encodeURIComponent(filterData.conditions)}`);
      if (filterData.sponsors) queryParams.push(`sponsors=${encodeURIComponent(filterData.sponsors)}`);
      if (filterData.city) queryParams.push(`city=${encodeURIComponent(filterData.city)}`);
      if (filterData.state) queryParams.push(`state=${encodeURIComponent(filterData.state)}`);
      if (filterData.zip) queryParams.push(`zip=${encodeURIComponent(filterData.zip)}`);
      
      if (queryParams.length > 0) {
        tileEndpoint = `${tileEndpoint}${tileEndpoint.includes('?') ? '&' : '?'}${queryParams.join('&')}`;
      }
      
      // If endpoint is different, reload data with force refresh
      if (tileEndpoint !== mapStateRef.current.currentTileUrl) {
        mapStateRef.current.currentTileUrl = null;
        loadFacilityData(filterData.nlq, true);
        mapStateRef.current.mapMoved = false;
        setShowSearchAreaButton(false);
      }
    };
    
    // Handle filter clearing
    const handleClearFilters = () => {
      mapStateRef.current.currentTileUrl = null;
      loadFacilityData(undefined, true);
      mapStateRef.current.mapMoved = false;
      setShowSearchAreaButton(false);
    };
    
    // Add event listeners
    window.addEventListener('nlq-search-query', handleNlqSearch as EventListener);
    window.addEventListener('apply-search-query', handleSearchQuery as EventListener);
    window.addEventListener('apply-filters', handleApplyFilters as EventListener);
    window.addEventListener('filters-cleared', handleClearFilters as EventListener);
    
    // Clean up listeners
    return () => {
      window.removeEventListener('nlq-search-query', handleNlqSearch as EventListener);
      window.removeEventListener('apply-search-query', handleSearchQuery as EventListener);
      window.removeEventListener('apply-filters', handleApplyFilters as EventListener);
      window.removeEventListener('filters-cleared', handleClearFilters as EventListener);
    };
  }, [loadFacilityData, vectorTileEndpoint]);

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
      setLoadingState(prev => ({...prev, isUserNavigation: true}));
    };
    
    // Detect end of user navigation
    const handleMoveEnd = () => {
      // Delay resetting the flag to allow for any final tile loads
      setTimeout(() => {
        setLoadingState(prev => ({...prev, isUserNavigation: false}));
      }, 300);
    };
    
    const handleTileDataLoading = () => {
      mapStateRef.current.activeRequests += 1;
      setLoadingState(prev => ({...prev, isTilesLoading: true}));
    };
    
    const handleTileDataLoaded = () => {
      mapStateRef.current.activeRequests -= 1;
      
      if (mapStateRef.current.activeRequests <= 0) {
        mapStateRef.current.activeRequests = 0;
        setLoadingState(prev => ({...prev, isTilesLoading: false}));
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

  // Handle loading indicator visibility
  useEffect(() => {
    let timeoutId: NodeJS.Timeout | undefined;
    
    // Only show loading indicator for actual data loading or non-user-navigation tile loading
    const shouldShowIndicator = loadingState.isLoadingFacilityData || 
                               (loadingState.isTilesLoading && !loadingState.isUserNavigation);
    
    if (shouldShowIndicator) {
      setLoadingState(prev => ({...prev, showLoadingIndicator: true}));
      clearTimeout(timeoutId);
    } else {
      // Delay hiding the indicator
      timeoutId = setTimeout(() => {
        setLoadingState(prev => ({...prev, showLoadingIndicator: false}));
      }, 500);
    }
    
    return () => clearTimeout(timeoutId);
  }, [loadingState.isLoadingFacilityData, loadingState.isTilesLoading, loadingState.isUserNavigation]);

  // Keep selectedFeatureRef in sync with state
  useEffect(() => {
    selectedFeatureRef.current = selectedFeature;
  }, [selectedFeature]);

  // Close drawer when layer or cancer type changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [selectedLayer, selectedCancerType, setDrawerOpen]);

  // Update cancer type in layer controls
  useEffect(() => {
    if (layerControlsRef.current?.updateCancerType) {
      layerControlsRef.current.updateCancerType(selectedCancerType);
    }
  }, [selectedCancerType]);

  return (
    <div className="relative h-full">
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />
      
      {/* Loading indicator repurposed as Search this area button */}
      <div 
        onClick={handleSearchArea}
        className={`absolute top-20 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 
          px-4 py-2 rounded-full shadow-lg z-50 flex items-center space-x-2 cursor-pointer
          transition-all duration-400 ease-in-out
          ${showSearchAreaButton 
            ? 'opacity-100 scale-100' 
            : 'opacity-0 scale-95 pointer-events-none'}`}
      >
        <div className="h-4 w-4 text-blue-500">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <span className="text-sm font-medium">
          Search this area
        </span>
      </div>
      
      <MapLayerControlPanel
        mapLoaded={mapLoaded}
        map={mapRef.current}
        layers={customLayers}
        selectedLayer={selectedLayer}
        onToggleLayer={handleLayerToggle}
        cancerTypes={CANCER_TYPES}
        selectedCancerType={selectedCancerType}
        setSelectedCancerType={setSelectedCancerType}
        layerControls={layerControlsRef.current}
        filterMetadata={filterMetadata} // Pass filter metadata to the control panel
      />
      
      {/* Results count display */}
      {filterMetadata && filterMetadata.total_count !== undefined && (
        <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-md z-40 text-sm font-medium text-gray-700 dark:text-gray-200">
          {filterMetadata.total_count.toLocaleString()} sites found
        </div>
      )}
    </div>
  );
};

export default Mapbox;