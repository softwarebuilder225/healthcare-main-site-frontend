"use client";

import { useRef, useEffect, useState, useCallback } from "react";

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

const Mapbox = ({
  setLayerName,
  setLayerData,
  setLayerFullData,
  setDrawerOpen,
  isMobile,
}: MapboxProps) => {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<any>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);
  const prevIsMobileRef = useRef<boolean | undefined>(undefined);
  const styleElementRef = useRef<HTMLStyleElement | null>(null);
  const layerControlsRef = useRef<any>(null);
  const facilityDataLoadedRef = useRef<boolean>(false);

  const customLayers = useCustomLayers();

  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    cancerTypes[0]
  );
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [isLoadingFacilityData, setIsLoadingFacilityData] =
    useState<boolean>(false);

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
      const geoJsonData = {
        type: "FeatureCollection",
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

  // Load facility data and make sure it's visible
  const loadFacilityData = useCallback(async () => {
    if (!mapRef.current || facilityDataLoadedRef.current) return;

    console.log("Loading facility data");

    try {
      // Set loading state
      setIsLoadingFacilityData(true);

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

      // Now add the facility data to the map
      console.log("Adding facility data to map");
      initBaseLayer(
        mapRef,
        selectedFeatureRef as any,
        setSelectedFeature as any,
        facilityData as any
      );

      // Additional check to ensure facility layer is visible
      setTimeout(() => {
        if (mapRef.current && mapRef.current.getLayer("base_layer")) {
          console.log("Ensuring base_layer is visible");
          mapRef.current.setLayoutProperty(
            "base_layer",
            "visibility",
            "visible"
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
  }, [fetchFacilityData]);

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

          // Load facility data after a short delay to ensure map is ready
          setTimeout(() => {
            loadFacilityData();
          }, 500);
        });
      }
    }

    return () => {
      // Cleanup
      if (popupRef.current) {
        popupRef.current.remove();
      }
    };
  }, [
    customLayers,
    handleOpenDrawer,
    isMobile,
    loadFacilityData,
    setLayerData,
    setLayerName,
    setLayerFullData,
    selectedCancerType,
  ]);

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
      if (facilityDataLoadedRef.current) {
        console.log("Map style changed, reloading facility data");
        // Reset the loaded flag
        facilityDataLoadedRef.current = false;
        // Reload facility data
        loadFacilityData();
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
  }, [loadFacilityData]);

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
  }, [isMobile]);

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
