"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronDown, Filter } from "lucide-react";
import { createPortal } from "react-dom";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "react-select";
import GeocoderSearchbox from "@/components/SharedComponent/GeocoderSearchbox";
import {
  Layer,
  SelectOption,
  FilterMenuProps,
} from "@/types/sites/site-finder";

const FilterMenu = ({
  mapLoaded = false,
  map,
  layers = [],
  selectedLayer,
  onToggleLayer,
  selectedCondition = "",
  selectedSponsor = "",
  selectedFacilityName = "",
  selectedNctID = "",
  selectedLocationValue = "",
  cancerTypes = [],
  selectedCancerType,
  setSelectedCancerType,
  layerControls,
  isFiltersLoading = false,
  openFilterSidebar,
  setOpenFilterSidebar,
}: FilterMenuProps) => {
  // State to track filter panel visibility
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);

  const [currentView, setCurrentView] = useState<"map" | "list">("map");

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Filter states
  const [isLayerLoading, setIsLayerLoading] = useState(false);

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
      minHeight: "38px",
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

  // Handle toggle between map and list views
  const handleToggleView = (view: "map" | "list") => {
    setCurrentView?.(view);

    window.dispatchEvent(
      new CustomEvent("toggle-map-list-view", {
        detail: { view },
      })
    );
  };

  // Handle filter toggle
  const toggleFilters = () => {
    // Don't toggle if loading
    if (isFiltersLoading) return;

    // Only call setOpenFilterSidebar if it exists
    if (setOpenFilterSidebar) {
      setOpenFilterSidebar((prev) => !prev);
    }
  };

  // Handle data layers toggle
  const toggleDataLayers = () => {
    setIsDataLayersOpen(!isDataLayersOpen);
  };

  // layer toggle functionality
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

    // Remove cancer layers
    removeCancerLayers();

    if (selectedLayer === layer.id) {
      if (onToggleLayer) onToggleLayer(null);
      layerControls.removeLegend();
      setIsLayerLoading(false);
    } else {
      if (onToggleLayer) onToggleLayer(layer.id);

      // For cancer profile layers, we need to use the selected cancer type
      if (layer.id === "2016-2020-county-cancer-profile") {
        await layerControls.loadLayer(layer.id, selectedCancerType);
      } else {
        await layerControls.loadLayer(layer.id);
      }

      setIsLayerLoading(false);
    }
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
    if (!option || !setSelectedCancerType) return;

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

  // Helper function to check if there are active filters
  const hasActiveFilters = () => {
    return (
      selectedCondition?.trim() !== "" ||
      selectedSponsor.trim() !== "" ||
      selectedFacilityName.trim() !== "" ||
      selectedNctID.trim() !== "" ||
      selectedLocationValue.trim() !== ""
    );
  };

  // Helper function to get the number of active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedCondition.trim() !== "") count++;
    if (selectedSponsor.trim() !== "") count++;
    if (selectedFacilityName.trim() !== "") count++;
    if (selectedNctID.trim() !== "") count++;
    if (selectedLocationValue.trim() !== "") count++;
    return count;
  };

  // Set up click outside handler
  useEffect(() => {
    // Listen for layer changes from outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dataLayersDropdownRef.current &&
        !dataLayersDropdownRef.current.contains(event.target as Node)
      ) {
        const dropdownPanel = document.querySelector(
          ".map-layers-dropdown-panel"
        );
        if (dropdownPanel && !dropdownPanel.contains(event.target as Node)) {
          setIsDataLayersOpen(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      id="site-filter-menu"
      className="w-full h-[72px]"
      style={{
        backgroundColor: "#FAFAFA",
        boxShadow: "0 1px 0 0 #E5E7EB",
      }}
    >
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left side - Filters and Map Layers */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Filters Button with Enhanced Functionality */}
            {!openFilterSidebar && (
              <div ref={filterDropdownRef} className="relative">
                <button
                  onClick={isFiltersLoading ? undefined : toggleFilters}
                  disabled={isFiltersLoading}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${
                    isFiltersLoading ? "opacity-80 cursor-wait" : ""
                  } ${
                    hasActiveFilters() ? "border-blue-500" : "border-gray-300"
                  }`}
                  style={{
                    height: "40px",
                    paddingLeft: "12px",
                    paddingRight: "12px",
                    border: `1px solid ${
                      hasActiveFilters() ? "#4B679F" : "#DDDDDD"
                    }`,
                    gap: "8px",
                  }}
                  id="filters-toggle"
                  name="filtersToggle"
                >
                  {isFiltersLoading ? (
                    <svg
                      className="animate-spin h-4 w-4 text-blue-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  ) : (
                    <Filter
                      size={16}
                      color={hasActiveFilters() ? "#4B679F" : "#4B679F"}
                    />
                  )}
                  <span
                    style={{
                      fontWeight: 400,
                      fontSize: "14px",
                      color: "#4B679F",
                    }}
                  >
                    {isFiltersLoading ? "Filtering..." : "Filters"}
                    {hasActiveFilters() && !isFiltersLoading && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-blue-500 rounded-full">
                        {getActiveFiltersCount()}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            )}

            {/* Enhanced Map Layers Dropdown */}
            {currentView === "map" && (
              <div ref={dataLayersDropdownRef} className="relative">
                <button
                  onClick={toggleDataLayers}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${
                    !mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
                  } ${selectedLayer ? "border-blue-500" : "border-gray-300"}`}
                  style={{
                    height: "40px",
                    paddingLeft: "12px",
                    paddingRight: "12px",
                    border: `1px solid ${
                      selectedLayer ? "#4B679F" : "#DDDDDD"
                    }`,
                    gap: "8px",
                  }}
                  disabled={!mapLoaded || isLayerLoading}
                  id="map-layers-toggle"
                  name="mapLayersToggle"
                >
                  <span
                    style={{
                      fontWeight: 400,
                      fontSize: "14px",
                      color: "#4B679F",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                  >
                    Map Layers
                  </span>
                  <ChevronDown size={16} color="#4B679F" />
                </button>

                {/* Enhanced Map Layers Panel */}
                {isDataLayersOpen &&
                  createPortal(
                    <div
                      className="fixed bg-white map-layers-dropdown-panel"
                      style={{
                        width: "280px",
                        top: dataLayersDropdownRef.current
                          ? dataLayersDropdownRef.current.getBoundingClientRect()
                              .bottom + 8
                          : 0,
                        left: dataLayersDropdownRef.current
                          ? dataLayersDropdownRef.current.getBoundingClientRect()
                              .left
                          : 0,
                        borderRadius: "16px",
                        boxShadow:
                          "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
                        border: "1px solid #DDDDDD",
                        padding: "16px 8px",
                        fontFamily: "Inter, sans-serif",
                        overflow: "hidden",
                        zIndex: 1000,
                      }}
                    >
                      {/* Map Layers Section */}
                      <div className="space-y-0">
                        {layers.map((layer, index) => (
                          <div
                            key={index}
                            className={`transition-all duration-200 ${
                              selectedLayer === layer.id ? "bg-blue-50" : ""
                            }`}
                            style={{
                              borderBottom:
                                index < layers.length - 1
                                  ? "1px solid #DDDDDD"
                                  : "none",
                              paddingBottom: "2px",
                              margin: "2px 0",
                            }}
                          >
                            <button
                              onClick={() => handleLayerToggle(layer)}
                              className={`flex items-center w-full text-left transition-colors duration-200 ${
                                isLayerLoading ? "opacity-60 cursor-wait" : ""
                              } ${
                                selectedLayer === layer.id
                                  ? ""
                                  : "hover:bg-gray-50"
                              }`}
                              disabled={isLayerLoading}
                              style={{
                                height: "auto",
                                padding: "12px 8px",
                                // Remove borderRadius from the button as well
                                borderRadius: "8px",
                                width: "100%",
                              }}
                            >
                              <div className="flex items-start gap-2 w-full">
                                <div className="flex items-center justify-center relative">
                                  <div
                                    className={`flex items-center justify-center transition-colors ${
                                      selectedLayer === layer.id
                                        ? "border-blue-500 bg-white"
                                        : "border-gray-300"
                                    }`}
                                    style={{
                                      width: "18px",
                                      height: "18px",
                                      borderRadius: "50%",
                                      border:
                                        selectedLayer === layer.id
                                          ? "2px solid #133882"
                                          : "2px solid #D1D5DB",
                                      flexShrink: 0,
                                    }}
                                  >
                                    {selectedLayer === layer.id && (
                                      <div
                                        className="rounded-full bg-[#133882]"
                                        style={{ width: "8px", height: "8px" }}
                                      ></div>
                                    )}
                                  </div>
                                </div>
                                <span
                                  className={`${
                                    selectedLayer === layer.id
                                      ? "text-[#133882]"
                                      : "text-gray-700"
                                  }`}
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontWeight: 400,
                                    fontSize: "14px",
                                    lineHeight: "18px",
                                  }}
                                >
                                  {layer.name}
                                </span>
                              </div>
                            </button>

                            {/* Cancer type select remains unchanged */}
                            {selectedLayer === layer.id &&
                              selectedLayer ===
                                "2016-2020-county-cancer-profile" && (
                                <div className="pb-2 mx-8">
                                  <label
                                    htmlFor="cancer-type-select"
                                    className="block text-xs font-medium text-gray-600 mb-2"
                                  >
                                    Cancer Type
                                  </label>
                                  <Select
                                    id="cancer-type-select"
                                    name="cancerType"
                                    value={selectedCancerOption}
                                    onChange={handleChangeCancerType}
                                    options={cancerTypeOptions}
                                    styles={selectStyles}
                                    isDisabled={isLayerLoading}
                                    placeholder="Select cancer type..."
                                    menuPortalTarget={document.body}
                                  />
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    </div>,
                    document.body
                  )}
              </div>
            )}
          </div>

          {/* Right side - Search Bar and Map/List Toggle */}
          <div className="flex items-center gap-4">
            {/* Enhanced Search Bar - Using Geocoder with portal for suggestions */}
            <div
              className="hidden md:block relative"
              style={{
                width: "244px",
                overflow: "visible",
                zIndex: 20,
              }}
            >
              <GeocoderSearchbox />
            </div>
            {/* Map/List Toggle */}
            <div
              className="flex bg-white rounded-full overflow-hidden z-20"
              style={{
                height: "40px",
                width: "133px",
                border: "1px solid #DDDDDD",
                padding: "4px 2px",
              }}
            >
              <button
                id="map-view-button"
                name="mapView"
                className="flex-1 flex items-center justify-center rounded-full transition-colors"
                style={{
                  height: "100%",
                  fontWeight: 500,
                  fontSize: "14px",
                  color: currentView === "map" ? "#0E82FF" : "#4B679F",
                  backgroundColor:
                    currentView === "map"
                      ? "rgba(14, 130, 255, 0.08)"
                      : "transparent",
                }}
                onClick={() => handleToggleView("map")}
              >
                Map
              </button>
              <div
                style={{
                  width: "1px",
                  height: "24px",
                  backgroundColor: "#DDDDDD",
                  alignSelf: "center",
                }}
              ></div>
              <button
                id="list-view-button"
                name="listView"
                className="flex-1 flex items-center justify-center rounded-full transition-colors hover:bg-gray-50"
                style={{
                  height: "100%",
                  fontWeight: 500,
                  fontSize: "14px",
                  color: currentView === "list" ? "#0E82FF" : "#4B679F",
                  backgroundColor:
                    currentView === "list"
                      ? "rgba(14, 130, 255, 0.08)"
                      : "transparent",
                }}
                onClick={() => handleToggleView("list")}
              >
                List
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading indicator for layers */}
      {isLayerLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-gray-700">
              Loading layer...
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterMenu;
