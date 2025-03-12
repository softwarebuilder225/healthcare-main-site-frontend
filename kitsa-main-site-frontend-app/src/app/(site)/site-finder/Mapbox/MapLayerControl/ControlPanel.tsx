"use client";

import { LayerControls, Layer, MapLayerControlPanelProps } from "@/types/sitefinder";
import { useState, useEffect, ChangeEvent } from "react";

const MapLayerControlPanel = ({
  mapLoaded,
  map,
  layers,
  selectedLayer,
  onToggleLayer,
  cancerTypes,
  selectedCancerType,
  setSelectedCancerType,
}: MapLayerControlPanelProps) => {
  const [layerControls, setLayerControls] = useState<LayerControls | null>(
    null
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const removeCancerLayers = () => {
    if (!map) return;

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
        console.warn(
          `Error change cancer layer visibility: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    });
  };

  const handleChangeCancerType = (event: ChangeEvent<HTMLSelectElement>) => {
    const newCancerType = event.target.value;
    setSelectedCancerType(newCancerType);

    if (!map || !layerControls) return;

    removeCancerLayers();

    if (selectedLayer && selectedLayer === "2016-2020-county-cancer-profile") {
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
        console.warn(
          `Error setting cancer layer visibility: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }
  };

  // Receive layer controls reference
  useEffect(() => {
    if (map && !layerControls) {
      // Store reference to the mapLayerControl API
      setLayerControls((window as any).dataLayers);
    }
  }, [map, layerControls]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLayerToggle = (layer: Layer) => {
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
        console.warn(
          `Error toggling layer visibility: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    });

    removeCancerLayers();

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
        console.warn(
          `Error setting layer visibility: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
      onToggleLayer(layer.id);
    }
  };

  return (
    <div className="absolute top-2.5 left-0 ml-12 z-10">
      {/* Select Dynamic Layer dropdown button */}
      <button
        onClick={toggleMenu}
        className={`px-3 py-1 bg-white dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 shadow-sm flex items-center justify-between gap-2 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none ${!mapLoaded ? 'opacity-75 cursor-wait' : ''}`}
      >
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Select Dynamic Layer
        </span>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 text-gray-700 dark:text-gray-200" 
          viewBox="0 0 20 20" 
          fill="currentColor"
        >
          <path 
            fillRule="evenodd" 
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" 
            clipRule="evenodd" 
          />
        </svg>
        
        {!mapLoaded && (
          <div className="ml-1 w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
        )}
      </button>

      {/* Dropdown Menu */}
      {isMenuOpen && (
        <div className="absolute left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-20 min-w-[280px]">
          <div className="py-1">
            {layers.map((layer, index) => (
              <div key={index} className="flex flex-col">
                <button
                  onClick={() => handleLayerToggle(layer)}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 w-full text-left"
                >
                  <div className="flex items-center mr-2">
                    <div
                      className={`w-4 h-4 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center ${
                        selectedLayer === layer.id
                          ? "bg-primary border-primary"
                          : ""
                      }`}
                    >
                      {selectedLayer === layer.id && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                  </div>
                  {layer.name}
                </button>

                {selectedLayer === layer.id &&
                  selectedLayer === "2016-2020-county-cancer-profile" && (
                    <div className="px-4 py-2 mt-1">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Cancer Type
                      </label>
                      <select
                        value={selectedCancerType}
                        onChange={handleChangeCancerType}
                        className="block w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm focus:outline-none focus:ring-primary focus:border-primary dark:text-white"
                      >
                        {cancerTypes?.map((cancer, index) => (
                          <option key={index} value={cancer}>
                            {cancer}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MapLayerControlPanel;