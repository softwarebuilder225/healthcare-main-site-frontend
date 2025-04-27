"use client";

import { Layer, MapLayerControlPanelProps } from "@/types/sitefinder";
import { useState, useEffect, useRef } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";

// Define interfaces for country option type
interface CountryOption {
  label: string;
  value: string;
}

// Define interface for select options
interface SelectOption {
  value: string;
  label: string;
}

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
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isMapLayersOpen, setIsMapLayersOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isStateOpen, setIsStateOpen] = useState(false);
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const [countryValue, setCountryValue] = useState<any>(null);
  const [stateValue, setStateValue] = useState("");
  const countryOptions = useRef<any[]>(countryList().getData()).current;
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Convert cancer types to select options format
  const cancerTypeOptions: SelectOption[] = cancerTypes.map((cancer) => ({
    value: cancer,
    label: cancer,
  }));

  // Current selected cancer type for react-select
  const selectedCancerOption =
    cancerTypeOptions.find((option) => option.value === selectedCancerType) ||
    null;

  // Custom styles for Select component
  const selectStyles = {
    control: (base: any) => ({
      ...base,
      backgroundColor: "white",
      borderColor: "#D1D5DB",
      borderRadius: "0.375rem",
      minHeight: "30px",
      boxShadow: "none",
      "&:hover": {
        borderColor: "#9CA3AF",
      },
    }),
    menu: (base: any) => ({
      ...base,
      zIndex: 9999,
      boxShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    }),
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#EFF6FF"
        : state.isFocused
        ? "#F9FAFB"
        : "white",
      color: state.isSelected ? "#1E40AF" : "#4B5563",
      "&:active": {
        backgroundColor: "#EFF6FF",
      },
      fontSize: "0.875rem",
      padding: "0.5rem 1rem",
    }),
    container: (base: any) => ({
      ...base,
      fontSize: "0.875rem",
    }),
    valueContainer: (base: any) => ({
      ...base,
      padding: "0 8px",
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      padding: "0 8px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
  };

  // Dark mode styles for Select
  const darkSelectStyles = {
    ...selectStyles,
    control: (base: any) => ({
      ...base,
      backgroundColor: "#374151",
      borderColor: "#4B5563",
      borderRadius: "0.375rem",
      minHeight: "30px",
      boxShadow: "none",
      "&:hover": {
        borderColor: "#6B7280",
      },
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: "#374151",
      zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#4B5563"
        : state.isFocused
        ? "#4B5563"
        : "#374151",
      color: state.isSelected ? "#F9FAFB" : "#D1D5DB",
      "&:active": {
        backgroundColor: "#4B5563",
      },
      fontSize: "0.875rem",
      padding: "0.5rem 1rem",
    }),
    singleValue: (base: any) => ({
      ...base,
      color: "#F9FAFB",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "#9CA3AF",
    }),
  };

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

  const handleChangeCancerType = async (option: SelectOption | null) => {
    if (!option) return;

    const newCancerType = option.value;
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

  const handleCountryChange = (option: any) => {
    setCountryValue(option);
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStateValue(e.target.value);
  };

  const toggleFilters = () => {
    setIsFiltersOpen(!isFiltersOpen);
  };

  const toggleMapLayers = () => {
    setIsMapLayersOpen(!isMapLayersOpen);
  };

  const toggleCountry = () => {
    setIsCountryOpen(!isCountryOpen);
  };

  const toggleState = () => {
    setIsStateOpen(!isStateOpen);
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
  };

  // Handle clicks outside of the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsFiltersOpen(false);
      }
    };

    // Add event listeners
    document.addEventListener("mousedown", handleClickOutside);

    // Return cleanup function
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const applyFilter = () => {
    // Implement apply filter functionality
    // This could just close the filter panel and apply any selected filters
    setIsFiltersOpen(false);
  };

  return (
    <div
      className="absolute top-5 md:top-2.5 left-2.5 w-64"
      ref={dropdownRef}
      style={{ zIndex: 999 }}
    >
      {/* Filters button */}
      <button
        onClick={toggleFilters}
        className={`px-3 py-2 mb-2 bg-white dark:bg-gray-700 rounded-[10px] w-32 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition-all shadow-md ${
          !mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
        }`}
        disabled={!mapLoaded || isLayerLoading}
      >
        {/* Hamburger Icon - 24x24px */}
        <svg
          className="h-5 w-5 text-gray-700 dark:text-gray-200"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="4" y1="6" x2="20" y2="6"></line>
          <line x1="4" y1="12" x2="20" y2="12"></line>
          <line x1="4" y1="18" x2="20" y2="18"></line>
        </svg>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Filters
        </span>
      </button>

      {/* Filters Panel */}
      {isFiltersOpen && (
        <div className="absolute right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[16px] shadow-lg z-20 w-full overflow-hidden">
          <div className="p-3">
            {/* Map Layers Dropdown */}
            <div className="mb-3">
              <button
                onClick={toggleMapLayers}
                className="w-full flex justify-between items-center p-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md"
              >
                <span className="font-medium">Map Layers</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
                    isMapLayersOpen ? "transform rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {isMapLayersOpen && (
                <div className="pl-2 pr-2 py-2">
                  {layers.map((layer, index) => (
                    <div
                      key={index}
                      className={`flex flex-col mb-1 ${
                        selectedLayer === layer.id
                          ? "bg-blue-50 dark:bg-gray-700/50 rounded-md"
                          : ""
                      }`}
                    >
                      <button
                        onClick={() => handleLayerToggle(layer)}
                        className={`flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 w-full text-left transition-colors duration-150 rounded-md ${
                          isLayerLoading ? "opacity-60 cursor-wait" : ""
                        }`}
                        disabled={isLayerLoading}
                      >
                        <div className="flex items-center mr-3">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                              selectedLayer === layer.id
                                ? "border-blue-500 bg-white dark:bg-gray-800"
                                : "border-gray-300 dark:border-gray-500"
                            }`}
                          >
                            {selectedLayer === layer.id && (
                              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            )}
                          </div>
                        </div>
                        <span
                          className={`${
                            selectedLayer === layer.id ? "font-medium" : ""
                          }`}
                        >
                          {layer.name}
                        </span>
                      </button>

                      {selectedLayer === layer.id &&
                        selectedLayer === "2016-2020-county-cancer-profile" && (
                          <div className="px-8 py-2 pb-3">
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                              Cancer Type
                            </label>
                            <Select
                              value={selectedCancerOption}
                              onChange={handleChangeCancerType}
                              options={cancerTypeOptions}
                              placeholder="Select cancer type"
                              styles={
                                document.documentElement.classList.contains(
                                  "dark"
                                )
                                  ? darkSelectStyles
                                  : selectStyles
                              }
                              isDisabled={isLayerLoading}
                              menuPortalTarget={document.body}
                              classNamePrefix="cancer-select"
                              className="text-sm"
                            />
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Location Filters Section */}
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-2">
                Location Filters
              </h4>

              {/* Country Dropdown */}
              <button
                onClick={toggleCountry}
                className="w-full flex justify-between items-center p-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md"
              >
                <span>Country</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
                    isCountryOpen ? "transform rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {isCountryOpen && (
                <div className="pl-4 pr-2 py-2">
                  <Select
                    options={countryOptions}
                    value={countryValue}
                    onChange={handleCountryChange}
                    className="text-sm"
                    classNamePrefix="country-select"
                    placeholder="Select a country"
                    styles={
                      document.documentElement.classList.contains("dark")
                        ? darkSelectStyles
                        : selectStyles
                    }
                    menuPortalTarget={document.body}
                  />
                </div>
              )}

              {/* State Input */}
              <button
                onClick={toggleState}
                className="w-full flex justify-between items-center p-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md"
              >
                <span>State</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
                    isStateOpen ? "transform rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {isStateOpen && (
                <div className="pl-4 pr-2 py-2">
                  <div className="mb-2">
                    <input
                      type="text"
                      value={stateValue}
                      onChange={handleStateChange}
                      placeholder="Enter state name"
                      className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gray-500 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Filter Action Buttons */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={applyFilter}
                className="flex-1 py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isLayerLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center rounded-md">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default MapLayerControlPanel;
