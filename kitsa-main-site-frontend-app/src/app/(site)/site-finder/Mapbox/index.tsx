"use client";

import { useRef, useEffect, useState, useCallback } from "react";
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

const cancerTypes = [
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

const Mapbox = ({
  setLayerName,
  setLayerData,
  setLayerFullData,
  setDrawerOpen,
  isMobile,
  mapRef, // Receive the ref here
}: MapboxProps) => {
  const { user, token } = useAuth();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);
  const prevIsMobileRef = useRef<boolean | undefined>(undefined);
  const styleElementRef = useRef<HTMLStyleElement | null>(null);
  const layerControlsRef = useRef<any>(null);
  const facilityDataLoadedRef = useRef<boolean>(false);
  const locationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const urlParamsProcessedRef = useRef<boolean>(false);
  const zoomDisplayRef = useRef<HTMLDivElement | null>(null);
  const currentTileUrlRef = useRef<string | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const mapMovedRef = useRef<boolean>(false);
  const initialLoadCompletedRef = useRef<boolean>(false);

  const customLayers = useCustomLayers();

  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    cancerTypes[0]
  );
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [isLoadingFacilityData, setIsLoadingFacilityData] =
    useState<boolean>(false);
  const [showSearchAreaButton, setShowSearchAreaButton] = useState<boolean>(false);

  // Add a state to track tile loading
  const [isTilesLoading, setIsTilesLoading] = useState<boolean>(false);
  const activeRequestsRef = useRef<number>(0);

  // Add a new state to track the visibility timing
  const [showLoadingIndicator, setShowLoadingIndicator] = useState<boolean>(false);

  // Configuration for vector tiles
  const vectorTileEndpoint = (() => {
    // Make sure we have a full URL by adding origin if we're in a browser environment
    if (typeof window !== "undefined") {
      return `${window.location.origin}/api/site/site_list_map/{z}/{x}/{y}.pbf`;
    }
    // Fallback for SSR context
    return `/api/site/site_list_map/{z}/{x}/{y}.pbf`;
  })();
  const vectorTileSourceLayer = "sites";

  const handleOpenDrawer = useCallback(() => {
    // Set drawer to open (true) instead of toggling
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  // Handle "Search this area" button click
  const handleSearchArea = useCallback(() => {
    if (!mapRef.current) return;
    
    // Get current map center and zoom
    const center = mapRef.current.getCenter();
    const zoom = mapRef.current.getZoom();
    
    console.log("Searching current area with center:", {
      lat: center.lat,
      lng: center.lng,
      zoom: zoom
    });
    
    // Hide the button while processing
    setShowSearchAreaButton(false);
    
    // Reset the current tile URL to force reload
    currentTileUrlRef.current = null;
    
    // Load facility data with current view parameters
    // Since bbox isn't accepted, we'll just force a refresh of the current view
    loadFacilityData();
    
    // Reset the map moved flag
    mapMovedRef.current = false;
  }, []);

  // Update the loadFacilityData function
  const loadFacilityData = useCallback(async (searchQuery?: string) => {
    if (!mapRef.current) return;

    // Skip if already loading
    if (isLoadingFacilityData) return;

    // Create the tile endpoint with query parameters
    let tileEndpoint = vectorTileEndpoint;
    
    // Add search query if provided
    if (searchQuery) {
      tileEndpoint = tileEndpoint.includes('?') 
        ? `${tileEndpoint}&nlq=${encodeURIComponent(searchQuery)}`
        : `${tileEndpoint}?nlq=${encodeURIComponent(searchQuery)}`;
    }
    
    // Compare with the current loaded endpoint
    // Only reload if the tile URL is different or if we're explicitly forcing a refresh
    const forceRefresh = currentTileUrlRef.current === null;
    if (tileEndpoint === currentTileUrlRef.current && facilityDataLoadedRef.current && !forceRefresh) {
      console.log('Skipping facility data load - same query parameters and already loaded');
      return;
    }
    
    console.log(`Loading facility data from vector tiles${searchQuery ? ` with query: ${searchQuery}` : ''}`);

    try {
      // Set loading state
      setIsLoadingFacilityData(true);

      // Reset the loaded flag to force reload
      facilityDataLoadedRef.current = false;

      if (!mapRef.current) {
        throw new Error("Map reference lost during facility data loading");
      }

      // Check if the previous source exists and remove it
      if (mapRef.current.getSource("base_layer")) {
        // Remove all associated layers first
        const layersToRemove = ["base_layer", "base_layer-outline"];
        layersToRemove.forEach((layerId) => {
          if (mapRef.current && mapRef.current.getLayer(layerId)) {
            mapRef.current.removeLayer(layerId);
          }
        });

        // Then remove the source
        mapRef.current.removeSource("base_layer");
      }

      console.log(`Using tile endpoint: ${tileEndpoint}`);
      
      // Store the current tile URL for future comparisons
      currentTileUrlRef.current = tileEndpoint;

      // Now add the facility data to the map using vector tiles with proper caching
      console.log("Adding facility vector tile layer to map with caching enabled");
      initBaseLayer(
        mapRef,
        selectedFeatureRef,
        setSelectedFeature,
        tileEndpoint,
        vectorTileSourceLayer,
        user?.id,
        token
      );

      // Additional check to ensure facility layer is visible
      setTimeout(() => {
        if (mapRef.current) {
          if (mapRef.current.getLayer("base_layer")) {
            console.log("Ensuring base_layer is visible");
            mapRef.current.setLayoutProperty(
              "base_layer",
              "visibility",
              "visible"
            );
          }
        }
      }, 500);

      // Mark facility data as loaded
      facilityDataLoadedRef.current = true;
      console.log("Facility data loaded and added to map successfully");
      
      // Set initial load completed flag to true after first load
      initialLoadCompletedRef.current = true;
    } catch (error) {
      console.error("Error in loadFacilityData:", error);
    } finally {
      setIsLoadingFacilityData(false);
    }
  }, [
    isLoadingFacilityData,
    setSelectedFeature,
    vectorTileEndpoint,
    vectorTileSourceLayer,
    user,
    token,
  ]);

  // Find facilities near the given coordinates
  const findNearbyFacilities = useCallback(
    (coordinates: [number, number]) => {
      if (!mapRef.current) return;

      try {
        // Example implementation - you may need to adjust based on your needs
        console.log(
          `Looking for facilities near [${coordinates[0]}, ${coordinates[1]}]`
        );

        // Check if there's a facility layer
        if (mapRef.current.getLayer("base_layer")) {
          // This is a simplistic approach - for a real implementation,
          // you might want to use turf.js for distance calculations or
          // make an API call to find nearby facilities

          // Get features within a radius (in screen pixels)
          const screenPoint = mapRef.current.project(coordinates);
          const features = mapRef.current.queryRenderedFeatures(
            [
              [screenPoint.x - 50, screenPoint.y - 50],
              [screenPoint.x + 50, screenPoint.y + 50],
            ],
            { layers: ["base_layer"] }
          );

          console.log(`Found ${features.length} nearby facilities`);

          // If we found a feature, select the first one and open the drawer
          if (features.length > 0) {
            const feature = features[0];

            // Update selected feature
            setSelectedFeature(feature as Feature);
            selectedFeatureRef.current = feature as Feature;

            // Set data for the drawer
            setLayerName(feature.properties?.name || "Nearby Facility");
            setLayerData(feature.properties || {});
            setLayerFullData(feature.properties || {});

            // Open the drawer
            handleOpenDrawer();
          }
        } else {
          console.log("Base layer not yet available for querying");
        }
      } catch (error) {
        console.error("Error finding nearby facilities:", error);
      }
    },
    [handleOpenDrawer, setLayerData, setLayerFullData, setLayerName]
  );

  // Process URL parameters and update the map
  const processUrlParameters = useCallback(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const query = params.get("q"); // NLQ query
      const lngParam = params.get("lng"); // Geocoder longitude
      const latParam = params.get("lat"); // Geocoder latitude
      
      // Handle geographic coordinates if present
      if (lngParam && latParam) {
        const lng = parseFloat(lngParam);
        const lat = parseFloat(latParam);
        
        if (!isNaN(lng) && !isNaN(lat)) {
          const coordinates: [number, number] = [lng, lat];
          // Zoom to the location and find nearby facilities
          if (mapRef.current) {
            mapRef.current.flyTo({
              center: coordinates,
              zoom: 8,
              essential: true
            });
            findNearbyFacilities(coordinates);
          }
        }
      } 
      // Do NOT handle NLQ query here - that's done via the separate event handler
      // This keeps the geocoder and NLQ search completely separate
    } catch (error) {
      console.error("Error processing URL parameters:", error);
    }
  }, [findNearbyFacilities]);

  // Update the useEffect that watches for facility data loading needs
  useEffect(() => {
    // Load facility data when map is loaded
    if (mapRef.current && mapLoaded && !facilityDataLoadedRef.current) {
      console.log("Loading facility data after map load");
      loadFacilityData();
    }
  }, [mapLoaded, loadFacilityData]);

  // Add this useEffect to create and manage the "Search this area" button
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;

    // Add event listeners for map movement
    const handleMapMoved = () => {
      // Don't show during initial load/interactions
      if (!initialLoadCompletedRef.current) return;
      
      // Mark that the map has moved since last search
      mapMovedRef.current = true;
      
      // Show the search area button if map has moved
      setShowSearchAreaButton(true);
    };

    // Listen for map move events
    mapRef.current.on('moveend', handleMapMoved);
    
    // Clean up event listeners
    return () => {
      if (mapRef.current) {
        mapRef.current.off('moveend', handleMapMoved);
      }
    };
  }, [mapLoaded]);

  useEffect(() => {
    const handleReloadFacilityData = () => {
      console.log("Reloading facility data after favorite toggle");
      // Reset the loaded flag
      facilityDataLoadedRef.current = false;
      currentTileUrlRef.current = null; // Force refresh
      // Reload facility data
      loadFacilityData();
    };

    // Add the event listener
    window.addEventListener("reload-facility-data", handleReloadFacilityData);

    // Cleanup function
    return () => {
      window.removeEventListener(
        "reload-facility-data",
        handleReloadFacilityData
      );
    };
  }, [loadFacilityData]);

  // Add useEffect to listen for search events
  useEffect(() => {
    const handleSearchQuery = (event: CustomEvent) => {
      const { searchQuery } = event.detail;
      // Reload facility data with search query
      loadFacilityData(searchQuery);
      
      // Reset map moved flag since we just searched
      mapMovedRef.current = false;
      setShowSearchAreaButton(false);
    };
    
    // Add event listener
    window.addEventListener('apply-search-query', handleSearchQuery as EventListener);
    
    // Clean up
    return () => {
      window.removeEventListener('apply-search-query', handleSearchQuery as EventListener);
    };
  }, [loadFacilityData]);

  // Add this useEffect to handle NLQ search events separately from geocoder
  useEffect(() => {
    const handleNlqSearch = (event: CustomEvent) => {
      const { nlq } = event.detail;
      console.log(`Received NLQ search request: "${nlq}"`);
      
      // Just reload the facility data with the NLQ search query
      loadFacilityData(nlq);
      
      // Reset map moved flag since we just searched
      mapMovedRef.current = false;
      setShowSearchAreaButton(false);
    };
    
    // Add event listener
    window.addEventListener('nlq-search-query', handleNlqSearch as EventListener);
    
    // Clean up
    return () => {
      window.removeEventListener('nlq-search-query', handleNlqSearch as EventListener);
    };
  }, [loadFacilityData]);

  // Add a new useEffect hook to listen for filter events
  useEffect(() => {
    const handleApplyFilters = (event: CustomEvent) => {
      const filterData = event.detail;
      console.log("Mapbox received filter data:", filterData);
      
      // Build the endpoint URL with filter parameters
      let tileEndpoint = vectorTileEndpoint;
      let queryParams: string[] = [];
      
      // Add filters based on type
      if (filterData.conditions) {
        queryParams.push(`conditions=${encodeURIComponent(filterData.conditions)}`);
      }
      
      if (filterData.sponsors) {
        queryParams.push(`sponsors=${encodeURIComponent(filterData.sponsors)}`);
      }
      
      if (filterData.city) {
        queryParams.push(`city=${encodeURIComponent(filterData.city)}`);
      }
      
      if (filterData.state) {
        queryParams.push(`state=${encodeURIComponent(filterData.state)}`);
      }
      
      if (filterData.zip) {
        queryParams.push(`zip=${encodeURIComponent(filterData.zip)}`);
      }
      
      // Add query parameters to endpoint
      if (queryParams.length > 0) {
        tileEndpoint = `${tileEndpoint}${tileEndpoint.includes('?') ? '&' : '?'}${queryParams.join('&')}`;
      }
      
      console.log("Using tile endpoint with filters:", tileEndpoint);
      
      // If the endpoint is different, reload the data
      if (tileEndpoint !== currentTileUrlRef.current) {
        // Reset the tile URL to force a reload
        currentTileUrlRef.current = null;
        loadFacilityData(filterData.nlq);
        
        // Reset map moved flag and hide search area button
        mapMovedRef.current = false;
        setShowSearchAreaButton(false);
      }
    };
    
    // Handle filter clearing
    const handleClearFilters = () => {
      console.log("Clearing all filters in Mapbox");
      
      // Reset the URL to force reload
      currentTileUrlRef.current = null;
      
      // Load facility data without filters
      loadFacilityData();
      
      // Reset map moved flag and hide search area button
      mapMovedRef.current = false;
      setShowSearchAreaButton(false);
    };
    
    // Add event listeners
    window.addEventListener('apply-filters', handleApplyFilters as EventListener);
    window.addEventListener('filters-cleared', handleClearFilters as EventListener);
    
    // Cleanup
    return () => {
      window.removeEventListener('apply-filters', handleApplyFilters as EventListener);
      window.removeEventListener('filters-cleared', handleClearFilters as EventListener);
    };
  }, [loadFacilityData, vectorTileEndpoint]);

  // Initial map setup
  useEffect(() => {
    if (!mapRef.current) {
      console.log("Initializing map for the first time, isMobile:", isMobile);

      // Initialize map with the isMobile flag
      initMap(mapRef, mapContainerRef, {
        isMobile,
        addGeocoderToMap: !isMobile, // Only add geocoder to map on desktop
      });

      prevIsMobileRef.current = isMobile;

      // Add custom CSS for better control positioning
      if (!styleElementRef.current) {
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
        styleElementRef.current = style;
      }

      // Initialize the layer controls with selectedCancerType
      layerControlsRef.current = dataLayers(
        mapRef,
        customLayers,
        setMapLoaded,
        popupRef,
        setLayerName,
        setLayerData,
        setLayerFullData,
        handleOpenDrawer,
        selectedCancerType // Pass the initial selected cancer type
      );

      // Add event listeners
      if (mapRef.current) {
        const map = mapRef.current as mapboxgl.Map;

        // When map is initially loaded
        map.on("load", () => {
          console.log("Map loaded event fired");
          setMapLoaded(true);

          // Process URL parameters after map is loaded and facility data is initialized
          setTimeout(() => {
            processUrlParameters();
          }, 1000);
        });
      }
    }

    return () => {
      // Cleanup
      if (popupRef.current) {
        popupRef.current.remove();
      }
      if (locationMarkerRef.current) {
        locationMarkerRef.current.remove();
      }
      if (zoomDisplayRef.current && zoomDisplayRef.current.parentNode) {
        zoomDisplayRef.current.parentNode.removeChild(zoomDisplayRef.current);
      }
    };
  }, [
    customLayers,
    handleOpenDrawer,
    isMobile,
    processUrlParameters,
    setLayerData,
    setLayerName,
    setLayerFullData,
    selectedCancerType,
  ]);

  // Handle URL changes during runtime
  useEffect(() => {
    const handleUrlChange = () => {
      // Reset the processed flag when URL changes
      urlParamsProcessedRef.current = false;

      // Process the new URL parameters
      if (mapRef.current && mapLoaded) {
        processUrlParameters();
      }
    };

    // Listen for popstate events (browser back/forward buttons)
    window.addEventListener("popstate", handleUrlChange);

    return () => {
      window.removeEventListener("popstate", handleUrlChange);
    };
  }, [mapLoaded, processUrlParameters]);

  // Update cancer type in layer controls when it changes
  useEffect(() => {
    if (layerControlsRef.current && layerControlsRef.current.updateCancerType) {
      layerControlsRef.current.updateCancerType(selectedCancerType);
    }
  }, [selectedCancerType]);

  // Handle map style changes - reload facilities if needed
  useEffect(() => {
    // Store the current map reference to avoid null check errors
    const mapInstance = mapRef.current;
    if (!mapInstance) return;

    const handleStyleLoad = () => {
      if (facilityDataLoadedRef.current) {
        // Reset the loaded flag
        facilityDataLoadedRef.current = false;
        // Reload facility data
        loadFacilityData();

        // Re-process URL parameters when style changes, if it hasn't been done
        if (!urlParamsProcessedRef.current) {
          setTimeout(() => {
            processUrlParameters();
          }, 1000);
        }
      }
    };

    // Add the event listener
    mapInstance.on("style.load", handleStyleLoad);

    // Cleanup function
    return () => {
      // Check if mapInstance is still valid
      if (mapInstance) {
        mapInstance.off("style.load", handleStyleLoad);
      }
    };
  }, [loadFacilityData, processUrlParameters]);

  // Handle geocoder visibility when isMobile changes
  useEffect(() => {
    // Skip on the initial render or when map isn't initialized
    if (prevIsMobileRef.current === undefined || !mapRef.current) {
      return;
    }

    // Only do something if isMobile has changed
    if (prevIsMobileRef.current !== isMobile) {
      console.log(
        `Screen size change detected: ${
          prevIsMobileRef.current ? "mobile" : "desktop"
        } -> ${isMobile ? "mobile" : "desktop"}`
      );

      const geocoder = getGeocoder();

      if (geocoder && mapRef.current) {
        if (isMobile && isGeocoderAttachedToMap()) {
          // Switching to mobile: remove geocoder from map but keep its functionality
          console.log("Switching TO mobile: removing geocoder from map");
          try {
            // First try normal removal
            try {
              mapRef.current.removeControl(geocoder);
              setGeocoderAttachedToMap(false);

              // Update the window reference to make sure the map is available to the geocoder
              (window as any)._mapboxInstance = mapRef.current;

              // Trigger an event to notify the header that it should re-add the geocoder
              window.dispatchEvent(
                new CustomEvent("geocoder-removed-from-map")
              );
            } catch (e) {
              console.warn("Error in standard removal:", e);

              // Fallback: manually remove the geocoder DOM element
              const geocoderElement = document
                .querySelector(".mapboxgl-ctrl-geocoder")
                ?.closest(".mapboxgl-ctrl");
              if (geocoderElement && geocoderElement.parentNode) {
                geocoderElement.parentNode.removeChild(geocoderElement);
                setGeocoderAttachedToMap(false);
                console.log("Geocoder manually removed from DOM");

                // Update the window reference
                (window as any)._mapboxInstance = mapRef.current;

                // Trigger an event
                window.dispatchEvent(
                  new CustomEvent("geocoder-removed-from-map")
                );
              }
            }
          } catch (error) {
            console.warn("Error removing geocoder:", error);
          }
        } else if (!isMobile && !isGeocoderAttachedToMap()) {
          // Switching to desktop: add geocoder back to map
          console.log("Switching TO desktop: adding geocoder back to map");
          try {
            // Check if the geocoder is already in the header
            const headerGeocoderElement = document.querySelector(
              ".geocoder-container .mapboxgl-ctrl-geocoder"
            );

            if (headerGeocoderElement) {
              // If the geocoder is in the header, we should remove it first
              const parent = headerGeocoderElement.parentElement;
              if (parent) {
                while (parent.firstChild) {
                  parent.removeChild(parent.firstChild);
                }
              }
            }

            mapRef.current.addControl(geocoder, "top-right");
            setGeocoderAttachedToMap(true);

            // Add default result listener
            geocoder.on("result", (e: any) => {
              if (mapRef.current && e.result && e.result.center) {
                mapRef.current.flyTo({
                  center: e.result.center,
                  zoom: 12,
                  padding: { top: 50, bottom: 50, left: 50, right: 50 },
                });

                // Add a marker at the geocoded location
                if (locationMarkerRef.current) {
                  locationMarkerRef.current.remove();
                }

                const coordinates: [number, number] = [
                  e.result.center[0],
                  e.result.center[1],
                ];

                locationMarkerRef.current = new mapboxgl.Marker()
                  .setLngLat(coordinates)
                  .addTo(mapRef.current);

                // Find nearby facilities
                findNearbyFacilities(coordinates);
                
                // Reset map moved flag and hide search area button
                mapMovedRef.current = false;
                setShowSearchAreaButton(false);
              }
            });
          } catch (error) {
            console.warn("Error adding geocoder:", error);
          }
        }
      } else {
        console.warn("Geocoder or map is not available", {
          geocoderExists: !!geocoder,
          mapExists: !!mapRef.current,
        });
      }

      // Update the ref
      prevIsMobileRef.current = isMobile;
    }
  }, [isMobile, findNearbyFacilities]);

  // Add this effect to track tile loading events
  useEffect(() => {
    if (!mapRef.current) return;
    
    const map = mapRef.current;
    
    // Function to handle tile loading events
    const handleTileDataLoading = () => {
      activeRequestsRef.current += 1;
      setIsTilesLoading(true);
    };
    
    // Function to handle tile loaded events
    const handleTileDataLoaded = () => {
      activeRequestsRef.current -= 1;
      
      // Only set loading to false when all requests are complete
      if (activeRequestsRef.current <= 0) {
        activeRequestsRef.current = 0; // Ensure it doesn't go negative
        setIsTilesLoading(false);
      }
    };
    
    // Function to handle errors
    const handleTileError = () => {
      activeRequestsRef.current -= 1;
      
      // Only set loading to false when all requests are complete
      if (activeRequestsRef.current <= 0) {
        activeRequestsRef.current = 0;
        setIsTilesLoading(false);
      }
    };
    
    // Add event listeners
    map.on('dataloading', handleTileDataLoading);
    map.on('data', handleTileDataLoaded);
    map.on('error', handleTileError);
    
    return () => {
      // Remove event listeners on cleanup
      if (map) {
        map.off('dataloading', handleTileDataLoading);
        map.off('data', handleTileDataLoaded);
        map.off('error', handleTileError);
      }
    };
  }, [mapRef.current]);

  // Add this effect to handle the delayed hiding of the loading indicator
  useEffect(() => {
    let timeoutId: NodeJS.Timeout | undefined;
    
    // When loading starts, immediately show the indicator
    if (isLoadingFacilityData || isTilesLoading) {
      setShowLoadingIndicator(true);
      // Clear any existing timeout
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    } 
    // When loading stops, delay hiding the indicator
    else {
      timeoutId = setTimeout(() => {
        setShowLoadingIndicator(false);
      }, 500); // 500ms delay before hiding
    }
    
    // Cleanup function to clear the timeout
    return () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [isLoadingFacilityData, isTilesLoading]);

  useEffect(() => {
    selectedFeatureRef.current = selectedFeature;
  }, [selectedFeature]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [selectedLayer, selectedCancerType, setDrawerOpen]);

  const handleLayerToggle = useCallback(
    (layer: string | null) => {
      setSelectedLayer(layer);

      if (popupRef.current) {
        popupRef.current.remove();
      }

      // If a new layer is selected, load it with the current cancer type
      if (layer && layerControlsRef.current) {
        layerControlsRef.current.loadLayer(layer, selectedCancerType);
      }
    },
    [selectedCancerType]
  );

  // Update the return statement to include search area button and loading indicator
  return (
    <div className="relative h-full">
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />
      
      {/* Search this area button - appears when map is moved */}
      <button 
        ref={searchButtonRef}
        onClick={handleSearchArea}
        className={`search-area-button transition-all duration-300 ${!showSearchAreaButton ? 'search-area-button-hidden' : ''}`}
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
          />
        </svg>
        Search this area
      </button>
      
      {/* Refined loading indicator with smoother in-place animation */}
      <div 
        className={`absolute top-20 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 
          px-4 py-2 rounded-full shadow-lg z-50 flex items-center space-x-2
          transition-all duration-400 ease-in-out
          ${showLoadingIndicator 
            ? 'opacity-100 scale-100' 
            : 'opacity-0 scale-95 pointer-events-none'}`}
      >
        <div className="animate-spin h-4 w-4 text-blue-500">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <span className="text-sm font-medium">
          {isLoadingFacilityData ? "Loading data..." : "Loading map tiles..."}
        </span>
      </div>
      
      <MapLayerControlPanel
        mapLoaded={mapLoaded}
        map={mapRef.current}
        layers={customLayers}
        selectedLayer={selectedLayer}
        onToggleLayer={handleLayerToggle}
        cancerTypes={cancerTypes}
        selectedCancerType={selectedCancerType}
        setSelectedCancerType={setSelectedCancerType}
        layerControls={layerControlsRef.current}
      />
    </div>
  );
};

export default Mapbox;