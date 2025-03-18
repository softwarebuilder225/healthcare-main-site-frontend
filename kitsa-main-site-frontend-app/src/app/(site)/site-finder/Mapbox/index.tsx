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
  const initialZoomEndFiredRef = useRef<boolean>(false);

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

  // Handle zoom change and load/show/hide facility data based on zoom level
  const handleZoomChange = useCallback(async () => {
    if (!mapRef.current) return;

    const currentZoom = mapRef.current.getZoom();
    const minZoom = 4; // Match the minZoom from InitMap.ts

    // Check if we're zoomed in beyond the minimum zoom level
    if (currentZoom > minZoom) {
      console.log(`Current zoom: ${currentZoom}, should show facility data`);

      // If we haven't loaded the data yet, load it
      if (!facilityDataLoadedRef.current && !isLoadingFacilityData) {
        // Fetch the facility data
        const facilityData = await fetchFacilityData();

        if (facilityData && mapRef.current) {
          // Now add the facility data to the map
          initBaseLayer(
            mapRef,
            selectedFeatureRef as any,
            setSelectedFeature as any,
            facilityData as any
          );

          // Mark facility data as loaded
          facilityDataLoadedRef.current = true;
          console.log("Facility data loaded and added to map successfully");
        }
      } else if (facilityDataLoadedRef.current && mapRef.current) {
        // Data is already loaded, just make sure the layer is visible
        if (mapRef.current.getLayer("base_layer")) {
          mapRef.current.setLayoutProperty(
            "base_layer",
            "visibility",
            "visible"
          );
          console.log("Made facility layer visible");
        }
      }
    } else {
      // We're at or below the minimum zoom level, hide the facility data if it's loaded
      console.log(`Current zoom: ${currentZoom}, should hide facility data`);

      if (
        facilityDataLoadedRef.current &&
        mapRef.current &&
        mapRef.current.getLayer("base_layer")
      ) {
        mapRef.current.setLayoutProperty("base_layer", "visibility", "none");
        console.log("Made facility layer hidden");
      }
    }
  }, [fetchFacilityData, isLoadingFacilityData]);

  // Initial map setup without facility data
  useEffect(() => {
    if (!mapRef.current) {
      console.log("Initializing map for the first time, isMobile:", isMobile);

      // Initialize map with the isMobile flag, but without facility data
      initMap(mapRef, mapContainerRef, {
        isMobile,
        addGeocoderToMap: !isMobile, // Only add geocoder to map on desktop
      });

      // Initialize base layer without facility data (pass null)
      initBaseLayer(
        mapRef,
        selectedFeatureRef as any,
        setSelectedFeature as any,
        null
      );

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

      // Initialize the layer controls but don't attach to window
      layerControlsRef.current = dataLayers(
        mapRef,
        customLayers,
        setMapLoaded,
        popupRef,
        setLayerName,
        setLayerData,
        handleOpenDrawer
      );

      // Add event listeners
      if (mapRef.current) {
        // Explicitly cast mapRef.current to mapboxgl.Map to avoid TypeScript errors
        const map = mapRef.current as mapboxgl.Map;

        // When map is initially loaded
        map.on("load", () => {
          console.log("Map loaded event fired");
          setMapLoaded(true);
        });

        // Listen for zoom changes
        map.on("zoomend", () => {
          console.log("Zoom end event fired");
          handleZoomChange();
        });

        // Also check zoom level on style load to handle initial visibility
        map.on("style.load", () => {
          console.log("Style load event fired");
          handleZoomChange();
        });

        // Listen for map interaction to check if we need to load data
        map.on("moveend", () => {
          // Only check on the first moveend (after initial load)
          if (!initialZoomEndFiredRef.current) {
            initialZoomEndFiredRef.current = true;
            handleZoomChange();
          }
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
    setLayerData,
    setLayerName,
    handleZoomChange,
  ]);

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
            // Important: We need to check if the geocoder is already in the header
            // so we don't get duplicate elements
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
                  zoom: 12, // Lower zoom level
                  padding: { top: 50, bottom: 50, left: 50, right: 50 }, // Add padding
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
  }, [isMobile, isLoadingFacilityData]);

  useEffect(() => {
    selectedFeatureRef.current = selectedFeature;
  }, [selectedFeature]);

  const handleLayerToggle = useCallback((layer: string | null) => {
    setSelectedLayer(layer);

    if (popupRef.current) {
      popupRef.current.remove();
    }
  }, []);

  return (
    <div className="relative" style={{ height: "calc(100vh - 113px)" }}>
      <div
        ref={mapContainerRef}
        className="map-container absolute top-0 w-full"
      />
      {/* {isLoadingFacilityData && (
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 px-4 py-2 rounded shadow-md z-50">
          <span className="text-sm">Loading...</span>
        </div>
      )} */}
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
