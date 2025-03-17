"use client";

import { useRef, useEffect, useState, useCallback } from "react";

// project imports
import { MapboxProps, FacilityData, Feature } from "@/types/sitefinder";
import useCustomLayers from "./MockupLayers";
import FacilityJsonData from "@data/facility_geo_details.json";
import initMap, { getGeocoderInstance } from "./InitMap";
import dataLayers from "./MapLayerControl/dataLayers";
import MapLayerControlPanel from "./MapLayerControl/ControlPanel";
import initBaseLayer from "./MapLayerControl/initBaseLayer";
import mapboxgl from "mapbox-gl";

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
  const geocoderRef = useRef<any>(null);
  const prevIsMobileRef = useRef<boolean | undefined>(undefined);
  const styleElementRef = useRef<HTMLStyleElement | null>(null);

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

  // Function to ensure geocoder is on top using CSS
  const ensureGeocoderOnTop = useCallback(() => {
    // Add a small delay to allow DOM to update
    setTimeout(() => {
      // Get the control container
      const controlContainer = document.querySelector(
        ".mapboxgl-ctrl-top-right"
      );
      if (controlContainer) {
        // Find geocoder control
        const geocoderControl = controlContainer
          .querySelector(".mapboxgl-ctrl-geocoder")
          ?.closest(".mapboxgl-ctrl");

        if (geocoderControl) {
          // Set a higher z-index for the geocoder's parent
          (geocoderControl as HTMLElement).style.zIndex = "10";

          // Ensure it's positioned at the top
          (geocoderControl as HTMLElement).style.marginBottom = "10px";

          // Move the geocoder to be the first child
          if (
            controlContainer.firstChild &&
            controlContainer.firstChild !== geocoderControl
          ) {
            controlContainer.insertBefore(
              geocoderControl,
              controlContainer.firstChild
            );
          }
        }
      }
    }, 100);
  }, []);

  // Initial map setup
  useEffect(() => {
    if (!mapRef.current) {
      console.log("Initializing map for the first time, isMobile:", isMobile);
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
      geocoderRef.current = initMap(mapRef, mapContainerRef, {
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

      // Ensure geocoder is on top for desktop
      if (!isMobile) {
        ensureGeocoderOnTop();
      }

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
    }

    // Store the map layer controls API globally for access from MapLayerControlPanel
    (window as any).dataLayers = dataLayers(
      mapRef,
      customLayers as any,
      setMapLoaded,
      popupRef,
      setLayerName,
      setLayerData,
      handleOpenDrawer
    );

    return () => {
      // Cleanup
      if (popupRef.current) {
        popupRef.current.remove();
      }
      delete (window as any).dataLayers;
    };
  }, [
    customLayers,
    handleOpenDrawer,
    isMobile,
    setLayerData,
    setLayerName,
    ensureGeocoderOnTop,
  ]);

  // Handle geocoder visibility when isMobile changes
  useEffect(() => {
    // Skip on the initial render or when map isn't initialized
    if (prevIsMobileRef.current === undefined || !mapRef.current) {
      return;
    }

    // Only do something if isMobile has changed
    if (prevIsMobileRef.current !== isMobile) {

      const geocoder = getGeocoderInstance();

      if (geocoder) {
        if (isMobile) {
          // Switching to mobile: remove geocoder from map
          try {
            if (mapRef.current) {
              // First try normal removal
              try {
                mapRef.current.removeControl(geocoder);
                console.log("Geocoder removed from map");
              } catch (e) {
                console.warn("Error in standard removal:", e);

                // Fallback: manually remove the geocoder DOM element
                const geocoderElement = document
                  .querySelector(".mapboxgl-ctrl-geocoder")
                  ?.closest(".mapboxgl-ctrl");
                if (geocoderElement && geocoderElement.parentNode) {
                  geocoderElement.parentNode.removeChild(geocoderElement);
                  console.log("Geocoder manually removed from DOM");
                }
              }
            }
          } catch (error) {
            console.warn("Error removing geocoder:", error);
          }
        } else {
          // Switching to desktop: add geocoder to map
          try {
            if (
              mapRef.current &&
              !document.querySelector(".mapboxgl-ctrl-geocoder")
            ) {
              mapRef.current.addControl(geocoder, "top-right");
              console.log("Geocoder added to map");

              // Ensure geocoder is positioned at the top
              ensureGeocoderOnTop();
            }
          } catch (error) {
            console.warn("Error adding geocoder:", error);
          }
        }
      }

      // Update the ref
      prevIsMobileRef.current = isMobile;
    }
  }, [isMobile, ensureGeocoderOnTop]);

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
        layers={customLayers as any}
        selectedLayer={selectedLayer}
        onToggleLayer={handleLayerToggle}
        cancerTypes={cancerTypes}
        selectedCancerType={selectedCancerType}
        setSelectedCancerType={setSelectedCancerType}
      />
    </div>
  );
};

export default Mapbox;
