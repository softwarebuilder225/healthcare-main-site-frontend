"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import mapboxgl from "mapbox-gl";

// project imports
import { MapboxProps, FacilityData, Feature } from "@/types/sitefinder";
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

// Zoom level threshold for toggling clustering
const CLUSTERING_ZOOM_THRESHOLD = 6.5;

const Mapbox = ({
  setLayerName,
  setLayerData,
  setLayerFullData,
  setDrawerOpen,
  isMobile,
}: MapboxProps) => {
  const mapRef = useRef<mapboxgl.Map | null>(null);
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
  const clusteringEnabledRef = useRef<boolean>(true);

  const customLayers = useCustomLayers();

  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    cancerTypes[0]
  );
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [isLoadingFacilityData, setIsLoadingFacilityData] =
    useState<boolean>(false);
  const [currentZoom, setCurrentZoom] = useState<number>(0);
  const [clusteringEnabled, setClusteringEnabled] = useState<boolean>(true);

  const handleOpenDrawer = useCallback(() => {
    // Set drawer to open (true) instead of toggling
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  // Function to fetch facility data from the file
  const fetchFacilityData = useCallback(async () => {
    try {
      setIsLoadingFacilityData(true);
      console.log("Fetching facility data...");

      // Use fetch to get the data from your local file
      const response = await fetch("/data/facility_geo_details.json");

      if (!response.ok) {
        throw new Error(`Failed to fetch facility data: ${response.status}`);
      }

      const facilityJsonData = await response.json();

      // Transform the data into GeoJSON format
      const geoJsonData: GeoJSON.FeatureCollection = {
        type: "FeatureCollection" as const,
        features: (facilityJsonData as FacilityData[])?.map((item) => ({
          type: "Feature",
          id: item.geom_id.toString(),
          properties: {
            name: item.name,
            facility_name_id: item.facility_name_id,
            city: item.city,
            zip: item.zip,
            country: item.country,
            ...(item.geocoding_details || {}),
          },
          geometry: {
            type: "Point",
            coordinates: [item.longitude, item.latitude],
          },
        })),
      };

      console.log(`Fetched ${geoJsonData.features.length} facility features`);
      setIsLoadingFacilityData(false);
      return geoJsonData;
    } catch (error) {
      console.error("Error fetching facility data:", error);
      setIsLoadingFacilityData(false);
      return null;
    }
  }, []);

  // Function to toggle clustering visibility without full reload
  const toggleClusteringVisibility = useCallback(
    (shouldEnableClustering: boolean) => {
      if (!mapRef.current) return;

      console.log(
        `Setting cluster visibility: ${
          shouldEnableClustering ? "visible" : "hidden"
        }`
      );

      const clusterLayers = ["base_layer_clusters", "base_layer_cluster_count"];

      // Update visibility of cluster layers
      clusterLayers.forEach((layerId) => {
        if (mapRef.current?.getLayer(layerId)) {
          mapRef.current.setLayoutProperty(
            layerId,
            "visibility",
            shouldEnableClustering ? "visible" : "none"
          );
        }
      });
    },
    []
  );

  // Load facility data and make sure it's visible
  const loadFacilityData = useCallback(async () => {
    if (!mapRef.current) return;

    // Skip if already loading or if already loaded (unless forced)
    if (
      isLoadingFacilityData ||
      (facilityDataLoadedRef.current &&
        clusteringEnabledRef.current === clusteringEnabled)
    ) {
      return;
    }

    console.log(
      "Loading facility data with clustering:",
      clusteringEnabledRef.current
    );

    try {
      // Set loading state
      setIsLoadingFacilityData(true);

      // Reset the loaded flag to force reload
      facilityDataLoadedRef.current = false;

      // Fetch the facility data
      const facilityData = await fetchFacilityData();

      if (!facilityData) {
        throw new Error("Failed to fetch facility data");
      }

      console.log(
        `Successfully fetched ${facilityData.features.length} facilities`
      );

      // Wait for the map style to be fully loaded before adding data
      if (mapRef.current && !mapRef.current.isStyleLoaded()) {
        console.log(
          "Waiting for map style to load before adding facility data"
        );
        await new Promise<void>((resolve) => {
          // Store map reference to avoid null checks inside the callback
          const mapInstance = mapRef.current;

          if (!mapInstance) {
            // If map reference is suddenly null, just resolve and handle it outside
            resolve();
            return;
          }

          const styleLoadListener = () => {
            console.log("Style loaded, now safe to add facility data");
            // Check if mapInstance still exists before removing the listener
            mapInstance.off("style.load", styleLoadListener);
            resolve();
          };

          // Add the listener
          mapInstance.on("style.load", styleLoadListener);

          // Also resolve if style is already loaded
          if (mapInstance.isStyleLoaded()) {
            console.log("Style already loaded");
            mapInstance.off("style.load", styleLoadListener);
            resolve();
          }
        });
      }

      if (!mapRef.current) {
        throw new Error("Map reference lost during facility data loading");
      }

      // Check if the previous source exists and remove it
      if (mapRef.current.getSource("base_layer")) {
        // Remove all associated layers first
        const layersToRemove = [
          "base_layer",
          "base_layer_clusters",
          "base_layer_cluster_count",
          "base_layer-outline",
        ];
        layersToRemove.forEach((layerId) => {
          if (mapRef.current && mapRef.current.getLayer(layerId)) {
            mapRef.current.removeLayer(layerId);
          }
        });

        // Then remove the source
        mapRef.current.removeSource("base_layer");
      }

      // Now add the facility data to the map with the current clustering setting
      console.log(
        "Adding facility data to map with clustering:",
        clusteringEnabledRef.current
      );
      initBaseLayer(
        mapRef,
        selectedFeatureRef,
        setSelectedFeature,
        facilityData,
        clusteringEnabledRef.current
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

          // Handle cluster layers based on the clustering setting
          ["base_layer_clusters", "base_layer_cluster_count"].forEach(
            (layerId) => {
              if (mapRef.current?.getLayer(layerId)) {
                if (clusteringEnabledRef.current) {
                  console.log(`Showing cluster layer: ${layerId}`);
                  mapRef.current.setLayoutProperty(
                    layerId,
                    "visibility",
                    "visible"
                  );
                } else {
                  console.log(`Hiding cluster layer: ${layerId}`);
                  mapRef.current.setLayoutProperty(
                    layerId,
                    "visibility",
                    "none"
                  );
                }
              }
            }
          );
        }
      }, 500);

      // Mark facility data as loaded
      facilityDataLoadedRef.current = true;
      console.log("Facility data loaded and added to map successfully");
    } catch (error) {
      console.error("Error in loadFacilityData:", error);
    } finally {
      setIsLoadingFacilityData(false);
    }
  }, [fetchFacilityData, isLoadingFacilityData, clusteringEnabled]);

  // Function to toggle clustering based on zoom level
  const toggleClusteringBasedOnZoom = useCallback(
    (zoom: number) => {
      if (!mapRef.current) return;

      const shouldEnableClustering = zoom <= CLUSTERING_ZOOM_THRESHOLD;

      // Only update if the clustering state has changed
      if (shouldEnableClustering !== clusteringEnabledRef.current) {
        console.log(
          `Toggling clustering: ${
            shouldEnableClustering ? "enabled" : "disabled"
          } at zoom ${zoom}`
        );

        // Update both the ref and state
        clusteringEnabledRef.current = shouldEnableClustering;
        setClusteringEnabled(shouldEnableClustering);

        // Force a reload of facility data with the new clustering setting
        facilityDataLoadedRef.current = false;
        loadFacilityData();
      }
    },
    [loadFacilityData]
  );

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
    if (!mapRef.current || urlParamsProcessedRef.current) return;

    try {
      console.log("Processing URL parameters");

      // Get parameters from URL
      const params = new URLSearchParams(window.location.search);
      const lngParam = params.get("lng");
      const latParam = params.get("lat");
      const query = params.get("q");

      // Clear any existing location marker
      if (locationMarkerRef.current) {
        locationMarkerRef.current.remove();
        locationMarkerRef.current = null;
      }

      if (lngParam && latParam) {
        const lng = parseFloat(lngParam);
        const lat = parseFloat(latParam);

        if (!isNaN(lng) && !isNaN(lat)) {
          console.log(`Found coordinates in URL: [${lng}, ${lat}]`);

          // Fly to the location
          mapRef.current.flyTo({
            center: [lng, lat],
            zoom: 14,
            essential: true,
          });

          // Add a marker
          locationMarkerRef.current = new mapboxgl.Marker()
            .setLngLat([lng, lat])
            .addTo(mapRef.current);

          // Optionally look for facilities near this location
          const coordinates: [number, number] = [lng, lat];
          findNearbyFacilities(coordinates);
        }
      } else if (query) {
        console.log(`Found query in URL: "${query}"`);

        // Get the geocoder (either from map or service)
        const geocoder = getGeocoder();

        if (geocoder) {
          // Set up an event listener for the geocoder result
          const resultListener = (e: any) => {
            // Remove the event listener once we get a result
            geocoder.off("result", resultListener);

            if (e.result && e.result.center) {
              const coordinates: [number, number] = [
                e.result.center[0],
                e.result.center[1],
              ];

              console.log(
                `Geocoded "${query}" to coordinates: [${coordinates[0]}, ${coordinates[1]}]`
              );

              // Fly to the location
              mapRef.current?.flyTo({
                center: coordinates,
                zoom: 14,
                essential: true,
              });

              // Add a marker
              if (locationMarkerRef.current) {
                locationMarkerRef.current.remove();
              }

              locationMarkerRef.current = new mapboxgl.Marker()
                .setLngLat(coordinates)
                .addTo(mapRef.current!);

              // Find nearby facilities
              findNearbyFacilities(coordinates);
            }
          };

          // Add the event listener
          geocoder.on("result", resultListener);

          // Set the query to trigger the geocoding
          geocoder.query(query);
        } else {
          console.warn("Geocoder not available for query processing");
        }
      }

      // Mark parameters as processed to avoid duplicate processing
      urlParamsProcessedRef.current = true;
    } catch (error) {
      console.error("Error processing URL parameters:", error);
    }
  }, [findNearbyFacilities]);

  // Function to create zoom level display
  const createZoomDisplay = useCallback(() => {
    if (!mapRef.current) return;

    // First, ensure any existing zoom display is removed to prevent duplicates
    if (zoomDisplayRef.current && zoomDisplayRef.current.parentNode) {
      zoomDisplayRef.current.parentNode.removeChild(zoomDisplayRef.current);
      zoomDisplayRef.current = null;
    }

    // Create zoom display container
    const zoomDisplay = document.createElement("div");
    zoomDisplay.className = "zoom-level-display";
    zoomDisplay.style.position = "absolute";
    zoomDisplay.style.bottom = "10px";
    zoomDisplay.style.left = "10px";
    zoomDisplay.style.backgroundColor = "rgba(255, 255, 255, 0.8)";
    zoomDisplay.style.padding = "5px 10px";
    zoomDisplay.style.borderRadius = "4px";
    zoomDisplay.style.fontSize = "12px";
    zoomDisplay.style.fontWeight = "bold";
    zoomDisplay.style.boxShadow = "0 1px 5px rgba(0,0,0,0.2)";
    zoomDisplay.style.zIndex = "999";
    zoomDisplay.innerHTML = `Zoom: ${mapRef.current.getZoom().toFixed(2)}`;

    // Append to map container
    if (mapContainerRef.current) {
      mapContainerRef.current.appendChild(zoomDisplay);
      zoomDisplayRef.current = zoomDisplay;
    }

    // Update zoom level display whenever zoom changes
    const updateZoomDisplay = () => {
      if (zoomDisplayRef.current && mapRef.current) {
        const zoom = mapRef.current.getZoom();
        setCurrentZoom(zoom);
        zoomDisplayRef.current.innerHTML = `Zoom: ${zoom.toFixed(2)}`;
      }
    };

    // Remove any existing zoom handlers to prevent duplicates
    mapRef.current.off("zoom", updateZoomDisplay);

    // Add zoom handler
    mapRef.current.on("zoom", updateZoomDisplay);

    // Also handle zoomend for clustering toggle
    mapRef.current.off("zoomend", handleZoomEnd);
    mapRef.current.on("zoomend", handleZoomEnd);
  }, []);

  // Add this function outside createZoomDisplay to handle zoom end
  const handleZoomEnd = useCallback(() => {
    if (mapRef.current) {
      const zoom = mapRef.current.getZoom();
      // Toggle clustering based on zoom threshold
      toggleClusteringBasedOnZoom(zoom);
    }
  }, [toggleClusteringBasedOnZoom]);

  // Update the useEffect that watches for facility data loading needs
  useEffect(() => {
    // Load facility data when map is loaded OR when clustering state changes
    if (
      mapRef.current &&
      mapLoaded &&
      (!facilityDataLoadedRef.current ||
        clusteringEnabledRef.current !== clusteringEnabled)
    ) {
      console.log(
        "Loading facility data due to clustering state change:",
        clusteringEnabled
      );

      // Ensure ref and state are in sync before loading
      clusteringEnabledRef.current = clusteringEnabled;

      // Force reloading by marking as not loaded
      facilityDataLoadedRef.current = false;

      // Load the data with current clustering setting
      loadFacilityData();
    }
  }, [mapLoaded, loadFacilityData, clusteringEnabled]);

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
          .clustering-toggle {
            background: white;
            border: 1px solid #ccc;
            border-radius: 4px;
            padding: 8px 12px;
            margin: 10px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .clustering-toggle:hover {
            background: #f8f8f8;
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

          // Create zoom level display
          createZoomDisplay();

          // Set initial zoom level
          const initialZoom = map.getZoom();
          setCurrentZoom(initialZoom);

          // Set initial clustering state based on zoom level
          const shouldEnableClustering =
            initialZoom <= CLUSTERING_ZOOM_THRESHOLD;
          clusteringEnabledRef.current = shouldEnableClustering;
          setClusteringEnabled(shouldEnableClustering);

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
    createZoomDisplay,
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
      console.log("Style load event detected");

      // Re-create zoom display immediately when style changes
      setTimeout(() => createZoomDisplay(), 100);

      if (facilityDataLoadedRef.current) {
        console.log("Map style changed, reloading facility data");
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
  }, [loadFacilityData, processUrlParameters, createZoomDisplay]);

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
              console.log("Geocoder removed from map");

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
              console.log("Found geocoder in header, removing it first");
              const parent = headerGeocoderElement.parentElement;
              if (parent) {
                while (parent.firstChild) {
                  parent.removeChild(parent.firstChild);
                }
              }
            }

            console.log("Now adding geocoder to map");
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
              }
            });

            console.log("Geocoder successfully added to map");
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

  return (
    <div className="relative" style={{ height: "calc(100vh - 117px)" }}>
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />
      {isLoadingFacilityData && (
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 px-4 py-1 rounded shadow-md z-50">
          <span className="text-sm">Loading data...</span>
        </div>
      )}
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
