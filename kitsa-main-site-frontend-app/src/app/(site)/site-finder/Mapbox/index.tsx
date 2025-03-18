"use client";

import { useRef, useEffect, useState, useCallback } from "react";

// project imports
import { MapboxProps, FacilityData, Feature } from "@/types/sitefinder";
import useCustomLayers from "./MockupLayers";
import FacilityJsonData from "@data/facility_geo_details.json";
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

  const customLayers = useCustomLayers();

  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);
  const [selectedCancerType, setSelectedCancerType] = useState<string>(
    cancerTypes[0]
  );
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);

  const handleOpenDrawer = useCallback(() => {
    // Set drawer to open (true) instead of toggling
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  // Initial map setup
  useEffect(() => {
    if (!mapRef.current) {
      console.log("Initializing map for the first time, isMobile:", isMobile);

      // Only prepare the facility data initially, not the large GeoJSON files
      const facilityData = {
        type: "FeatureCollection",
        features: (FacilityJsonData as FacilityData[])?.map((item) => ({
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

      // Initialize map with the isMobile flag
      initMap(mapRef, mapContainerRef, {
        isMobile,
        addGeocoderToMap: !isMobile, // Only add geocoder to map on desktop
      });

      initBaseLayer(
        mapRef,
        selectedFeatureRef as any,
        setSelectedFeature as any,
        facilityData as any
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
    }

    return () => {
      // Cleanup
      if (popupRef.current) {
        popupRef.current.remove();
      }
    };
  }, [customLayers, handleOpenDrawer, isMobile, setLayerData, setLayerName]);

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
  }, [isMobile]);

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
