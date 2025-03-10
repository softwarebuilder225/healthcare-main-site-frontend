"use client";

import { useRef, useEffect, useState, useCallback } from "react";

// project imports
import { MapboxProps, FacilityData, Feature } from "@/types/sitefinder";
import { useCustomLayers } from "./MockupLayers";
import FacilityJsonData from "@data/facility_geo_details.json";
import { initMap } from "./InitMap";
import { dataLayers } from "./MapLayerControl/dataLayers";
import MapLayerControlPanel from "./MapLayerControl/ControlPanel";
import { initBaseLayer } from "./MapLayerControl/initBaseLayer";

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

const Mapbox = ({ setLayerName, setLayerData, setDrawerOpen }: MapboxProps) => {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<any>(null);
  const selectedFeatureRef = useRef<Feature | null>(null);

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

  useEffect(() => {
    if (!mapRef.current) {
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
            ...(item.geocoding_details || {}), // Include additional details if needed
          },
          geometry: {
            type: "Point",
            coordinates: [item.longitude, item.latitude], // [longitude, latitude]
          },
        })),
      };

      initMap(mapRef, mapContainerRef);
      initBaseLayer(
        mapRef,
        selectedFeatureRef as any,
        setSelectedFeature as any,
        facilityData as any
      );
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
      if (!selectedCancerType && mapRef.current) {
        mapRef.current.remove();
      }
      delete (window as any).dataLayers;
    };
  }, [
    selectedCancerType,
    selectedLayer,
    customLayers,
    handleOpenDrawer,
    setLayerData,
    setLayerName,
  ]);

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
    <div className="relative" style={{ height: "calc(100vh - 92px)" }}>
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
