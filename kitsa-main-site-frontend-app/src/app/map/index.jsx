"use client"

import PropTypes from "prop-types";
import { useRef, useEffect, useState, useCallback } from "react";

// material-ui
import { Box } from "@mui/material";

// project imports
import { initMap } from "./InitMap";
import { mapLayerControl } from "./MapLayerControl/index"
import MapLayerControlPanel from "./MapLayerControl/Panel";
import { useCustomLayers } from "./data/MockupLayers";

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

  const customLayers = useCustomLayers();

  const [selectedCancerType, setSelectedCancerType] = useState(cancerTypes[0]);

  const [mapLoaded, setMapLoaded] = useState(false);

  const handleOpenDrawer = useCallback(() => {
    // Set drawer to open (true) instead of toggling
    setDrawerOpen(true);
  }, [setDrawerOpen]);

  const [selectedLayer, setSelectedLayer] = useState(null);

  useEffect(() => {
    if (!mapRef.current) {
      initMap(mapRef, mapContainerRef);
    }

    // Store the map layer controls API globally for access from MapLayerControlPanel
    window.mapLayerControls = mapLayerControl(
      mapRef,
      customLayers,
      setMapLoaded,
      popupRef,
      setLayerName,
      setLayerData,
      handleOpenDrawer
    );

    window.mapLayerControls.loadLayer(selectedLayer, selectedCancerType);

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
      delete window.mapLayerControls;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCancerType, selectedLayer]);

  const handleLayerToggle = useCallback((layer) => {
    if (selectedLayer === layer) {
      setSelectedLayer(null);
      if (window.mapLayerControls) {
        window.mapLayerControls.loadLayer(null); // This will remove the layer
      }
    } else {
      setSelectedLayer(layer);
    }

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
        onToggle={handleLayerToggle}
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
