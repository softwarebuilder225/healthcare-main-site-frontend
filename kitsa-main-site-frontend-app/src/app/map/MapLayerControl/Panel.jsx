"use client";

import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import {
  Box,
  IconButton,
  CircularProgress,
  Menu,
  MenuItem,
  ListItemIcon,
  Radio,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import LayersIcon from "@mui/icons-material/Layers";

const MapLayerControlPanel = ({
  mapLoaded,
  map,
  layers,
  selectedLayer,
  onToggleLayer,
  cancerTypes,
  selectedCancerType,
  setSelectedCancerType,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [layerControls, setLayerControls] = useState(null);

  const removeCancerLayers = () => {
    // Hide all layers first
    cancerTypes.forEach((cancer) => {
      const lId = `2016-2020-county-cancer-profile-${cancer}`;
      const lOutlineId = `${lId}-outline`;
      try {
        if (map.getLayer(lId)) {
          map.setLayoutProperty(lId, "visibility", "none");
        }
        if (map.getLayer(lOutlineId)) {
          map.setLayoutProperty(lOutlineId, "visibility", "none");
        }
      } catch (error) {
        console.warn(`Error change cancer layer visibility: ${error.message}`);
      }
    });
  }

  const handleChangeCancerType = (event) => {
    const newCancerType = event.target.value;
    setSelectedCancerType(newCancerType);

    if (!map || !layerControls) return;

    removeCancerLayers();

    if (selectedLayer && selectedLayer === '2016-2020-county-cancer-profile') {
      const layerId = `${selectedLayer}-${newCancerType}`;
      const outlineId = `${layerId}-outline`;

      layerControls.loadLayer(selectedLayer, newCancerType);

      try {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", "visible");
        }
        if (map.getLayer(outlineId)) {
          map.setLayoutProperty(outlineId, "visibility", "visible");
        }
      } catch (error) {
        console.warn(`Error setting cancer layer visibility: ${error.message}`);
      }
    }
  };

  // Receive layer controls reference
  useEffect(() => {
    if (map && !layerControls) {
      // Store reference to the mapLayerControl API
      setLayerControls(window.mapLayerControls);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLayerToggle = (layer) => {
    if (!map || !layerControls) return;

    const outlineId = `${layer.id}-outline`;

    // Hide all layers first
    layers.forEach((l) => {
      const lOutlineId = `${l.id}-outline`;
      try {
        if (map.getLayer(l.id)) {
          map.setLayoutProperty(l.id, "visibility", "none");
        }
        if (map.getLayer(lOutlineId)) {
          map.setLayoutProperty(lOutlineId, "visibility", "none");
        }
      } catch (error) {
        console.warn(`Error toggling layer visibility: ${error.message}`);
      }
    });

    removeCancerLayers()

    if (selectedLayer === layer.id) {
      onToggleLayer(null);
      layerControls.removeLegend();
    } else {
      // Load layer if not already loaded
      layerControls.loadLayer(layer.id);

      try {
        if (map.getLayer(layer.id)) {
          map.setLayoutProperty(layer.id, "visibility", "visible");
        }
        if (map.getLayer(outlineId)) {
          map.setLayoutProperty(outlineId, "visibility", "visible");
        }
      } catch (error) {
        console.warn(`Error setting layer visibility: ${error.message}`);
      }
      onToggleLayer(layer.id);
    }
  };

  const open = Boolean(anchorEl);

  return (
    <Box
      sx={{
        position: "absolute",
        top: 50,
        left: 10,
        zIndex: 1,
        "& .MuiIconButton-root": {
          backgroundColor: "white",
          borderRadius: "4px",
          "&:hover": {
            backgroundColor: "white",
          },
          border: "1px solid #ddd",
          boxShadow: "0 0 0 1px rgb(0 0 0 / 10%)",
        },
      }}
    >
      <IconButton
        onClick={handleClick}
        size="small"
        sx={{
          width: "30px",
          height: "30px",
          padding: "1px",
        }}
      >
        {mapLoaded ? (
          <LayersIcon sx={{ fontSize: "20px" }} />
        ) : (
          <CircularProgress size={18} />
        )}
      </IconButton>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          "aria-labelledby": "basic-button",
        }}
      >
        {layers.map((layer, index) => {
          const menuItems = [];

          menuItems.push(
            <MenuItem key={index} onClick={() => handleLayerToggle(layer)}>
              <ListItemIcon sx={{ minWidth: "24px !important", pl: "8px" }}>
                <Radio
                  edge="start"
                  size="small"
                  checked={selectedLayer === layer.id}
                  tabIndex={-1}
                  disableRipple
                  sx={{
                    padding: 0.5,
                  }}
                />
              </ListItemIcon>
              {layer.name}
            </MenuItem>
          );

          if (
            selectedLayer === layer.id &&
            selectedLayer === "2016-2020-county-cancer-profile"
          ) {
            menuItems.push(
              <Box
                key={`${index}-cancer-select`}
                sx={{ width: "100%", alignItems: "center", mt: 1 }}
              >
                <FormControl
                  sx={{ margin: "4px 36px", minWidth: 120, display: "flex" }}
                  size="small"
                >
                  <InputLabel id="demo-select-cancer-label">
                    Cancer Type
                  </InputLabel>
                  <Select
                    labelId="demo-select-cancer-label"
                    id="demo-select-cancer"
                    value={selectedCancerType}
                    label="Cancer Type"
                    onChange={handleChangeCancerType}
                  >
                    {cancerTypes?.map((cancer, index) => (
                      <MenuItem key={index} value={cancer}>
                        {cancer}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            );
          }

          return menuItems;
        })}
      </Menu>
    </Box>
  );
};

MapLayerControlPanel.propTypes = {
  mapLoaded: PropTypes.bool,
  map: PropTypes.object,
  layers: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  selectedLayer: PropTypes.string,
  onToggleLayer: PropTypes.func.isRequired,
  cancerTypes: PropTypes.array,
  selectedCancerType: PropTypes.string,
  setSelectedCancerType: PropTypes.func,
};

export default MapLayerControlPanel;
