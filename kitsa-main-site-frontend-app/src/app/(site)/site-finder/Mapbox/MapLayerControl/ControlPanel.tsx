"use client";

import {
  LayerControls,
  Layer,
  MapLayerControlPanelProps,
} from "@/types/sitefinder";
import { useState, useEffect, ChangeEvent, useRef } from "react";

const MapLayerControlPanel = ({
  mapLoaded,
  map,
  layers,
  selectedLayer,
  onToggleLayer,
  cancerTypes,
  selectedCancerType,
  setSelectedCancerType,
  layerControls,
}: MapLayerControlPanelProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleChangeCancerType = async (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const newCancerType = event.target.value;
    setSelectedCancerType(newCancerType);

    if (!map || !layerControls) return;

    setIsLayerLoading(true);
    removeCancerLayers();

    if (selectedLayer && selectedLayer === "2016-2020-county-cancer-profile") {
      await layerControls.loadLayer(selectedLayer, newCancerType);
      setIsLayerLoading(false);
    } else {
      setIsLayerLoading(false);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLayerToggle = async (layer: Layer) => {
    if (!map || !layerControls) return;

    setIsLayerLoading(true);

    // Hide all layers first
    layers.forEach((l) => {
      const lId = l.id;
      const lOutlineId = `${l.id}-outline`;
      try {
        if (map.getLayer(lId)) {
          map.setLayoutProperty(lId, "visibility", "none");
        }
        if (map.getLayer(lOutlineId)) {
          map.setLayoutProperty(lOutlineId, "visibility", "none");
        }
      } catch (error) {
        // Ignore errors for layers that might not exist yet
      }
    });

    removeCancerLayers();

    if (selectedLayer === layer.id) {
      onToggleLayer(null);
      layerControls.removeLegend();
      setIsLayerLoading(false);
    } else {
      onToggleLayer(layer.id);

      // For cancer profile layers, we need to use the selected cancer type
      if (layer.id === "2016-2020-county-cancer-profile") {
        await layerControls.loadLayer(layer.id, selectedCancerType);
      } else {
        await layerControls.loadLayer(layer.id);
      }

      setIsLayerLoading(false);
    }

    // Close the dropdown after selection (optional - remove if you want it to stay open)
    // setIsMenuOpen(false);
  };

  // Handle clicks outside of the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    // Handle mouseout for the entire dropdown
    const handleMouseLeave = () => {
      setIsMenuOpen(false);
    };

    // Add event listeners
    document.addEventListener("mousedown", handleClickOutside);

    // Return cleanup function
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="absolute top-2.5 left-0 ml-12 z-10"
      ref={dropdownRef}
      onMouseLeave={() => setIsMenuOpen(false)}
    >
      {/* Select Dynamic Layer dropdown button */}
      <button
        onClick={toggleMenu}
        className={`px-3 py-1 bg-white dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 shadow-sm flex items-center justify-between gap-2 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none ${
          !mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
        }`}
        disabled={!mapLoaded || isLayerLoading}
      >
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Layers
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

        {(!mapLoaded || isLayerLoading) && (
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
                  disabled={isLayerLoading}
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
                    <div className="px-8 py-2">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Cancer Type
                      </label>
                      <select
                        value={selectedCancerType}
                        onChange={handleChangeCancerType}
                        className="block w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 text-sm focus:outline-none focus:ring-primary focus:border-primary dark:text-white"
                        disabled={isLayerLoading}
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
