"use client"

import PropTypes from "prop-types";
import { useRef, useEffect, useState, useCallback } from "react";

// material-ui
import { Box } from "@mui/material";

// project imports
import { initMap } from "./InitMap";
import { dataLayers } from "./MapLayerControl/dataLayers"
import MapLayerControlPanel from "./MapLayerControl/ControlPanel";
import { useCustomLayers } from "./data/MockupLayers";
import FacilityJsonData from "./data/facility_geo_details.json"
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

const Mapbox = ({ setLayerName, setLayerData, setDrawerOpen }) => {
  const mapRef = useRef();
  const mapContainerRef = useRef();
  const popupRef = useRef(null);
  const selectedFeatureRef = useRef(null);

  const customLayers = useCustomLayers();
  
  const [selectedFeature, setSelectedFeature] = useState(null);

  const [selectedCancerType, setSelectedCancerType] = useState(cancerTypes[0]);

  const [mapLoaded, setMapLoaded] = useState(false);

  const handleOpenDrawer = useCallback(() => {
    // Set drawer to open (true) instead of toggling
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  const [selectedLayer, setSelectedLayer] = useState(null);

  useEffect(() => {
    if (!mapRef.current) {
      const facilityData = {
        type: 'FeatureCollection',
        features: FacilityJsonData?.map(item => ({
          type: 'Feature',
          id: item.geom_id.toString(),
          properties: {
            name: item.name,
            facility_name_id: item.facility_name_id,
            city: item.city,
            zip: item.zip,
            country: item.country,
            ...item.geocoding_details // Include additional details if needed
          },
          geometry: {
            type: 'Point',
            coordinates: [item.longitude, item.latitude] // [longitude, latitude]
          }
        }))
      };

      initMap(mapRef, mapContainerRef);

      initBaseLayer(mapRef, selectedFeatureRef, setSelectedFeature, facilityData);
    }

    // Store the map layer controls API globally for access from MapLayerControlPanel
    window.dataLayers = dataLayers(
      mapRef,
      customLayers,
      setMapLoaded,
      popupRef,
      setLayerName,
      setLayerData,
      handleOpenDrawer
    );

    return () => {
      // Cleanup
      if (popupRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        popupRef.current.remove();
      }
      if (!selectedCancerType && mapRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        mapRef.current.remove();
      }
      delete window.dataLayers;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCancerType, selectedLayer]);

  useEffect(() => {
    selectedFeatureRef.current = selectedFeature;
  }, [selectedFeature]);

  const handleLayerToggle = useCallback((layer) => {
    setSelectedLayer(layer);

    if (popupRef.current) {
      popupRef.current.remove();
    }
  }, []);

  return (
    <Box sx={{ position: "relative", height: "100vh" }}>
      <Box
        ref={mapContainerRef}
        sx={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: "100%",
          height: "100%",
        }}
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
      />
    </Box>
  );
};

Mapbox.propTypes = {
  setLayerName: PropTypes.func,
  setLayerData: PropTypes.func,
  setDrawerOpen: PropTypes.func,
};

export default Mapbox;
