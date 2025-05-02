"use client";

import { Layer, MapLayerControlPanelProps } from "@/types/sitefinder";
import { useState, useEffect, useRef } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";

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
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const [countryValue, setCountryValue] = useState<any>(null);
  const [stateValue, setStateValue] = useState("");
  const [locationFilterType, setLocationFilterType] = useState<'city' | 'state' | 'zip'>('state');
  const [locationValue, setLocationValue] = useState("");
  const [condition, setCondition] = useState("");
  const [sponsor, setSponsor] = useState("");
  const countryOptions = useRef<any[]>(countryList().getData()).current;
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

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

  // Dark mode styles for Select
  const darkSelectStyles = {
    ...selectStyles,
    control: (base: any) => ({
      ...base,
      backgroundColor: "#374151",
      borderColor: "#4B5563",
      borderRadius: "0.375rem",
      minHeight: "38px",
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
    setIsDataLayersOpen(false); // Close DataLayers dropdown when opening Filters
  };

  const toggleDataLayers = () => {
    setIsDataLayersOpen(!isDataLayersOpen);
    setIsFiltersOpen(false); // Close Filters dropdown when opening DataLayers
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

  // Handle clicks outside of the dropdowns to close them
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Handle filter dropdown
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFiltersOpen(false);
      }

      // Handle data layers dropdown
      if (
        dataLayersDropdownRef.current &&
        !dataLayersDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDataLayersOpen(false);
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
    // Apply the selected filters
    const filterData: any = {};
    
    // Add condition filter if provided
    if (condition.trim()) {
      filterData.conditions = condition.trim();
    }
    
    // Add sponsor filter if provided
    if (sponsor.trim()) {
      filterData.sponsors = sponsor.trim();
    }
    
    // Add location filter if provided
    if (locationValue.trim()) {
      if (locationFilterType === 'city') {
        filterData.city = locationValue.trim();
      } else if (locationFilterType === 'state') {
        filterData.state = locationValue.trim();
      } else if (locationFilterType === 'zip') {
        filterData.zip = locationValue.trim();
      }
    }
    
    // Log the filters being applied
    console.log("Applying filters:", filterData);
    
    // Update URL with current filter values
    const url = new URL(window.location.href);
    
    // Update URL with condition if it exists
    if (condition.trim()) {
      url.searchParams.set('condition', condition.trim());
    } else {
      url.searchParams.delete('condition');
    }
    
    // Update URL with sponsor if it exists
    if (sponsor.trim()) {
      url.searchParams.set('sponsor', sponsor.trim());
    } else {
      url.searchParams.delete('sponsor');
    }
    
    // Update URL with location information if it exists
    if (locationValue.trim()) {
      url.searchParams.set('location_type', locationFilterType);
      url.searchParams.set('location_value', locationValue.trim());
    } else {
      url.searchParams.delete('location_type');
      url.searchParams.delete('location_value');
    }
    
    // Update browser history without reloading the page
    window.history.replaceState({}, '', url.toString());
    
    // Dispatch an event to apply all filters
    const filterEvent = new CustomEvent('apply-filters', {
      detail: filterData
    });
    window.dispatchEvent(filterEvent);
    
    // Close the filter panel
    setIsFiltersOpen(false);
  };

  const clearFilter = () => {
    // Clear all filter fields
    setCondition("");
    setSponsor("");
    setLocationValue("");
    
    // Clear URL parameters
    const url = new URL(window.location.href);
    url.searchParams.delete('condition');
    url.searchParams.delete('sponsor');
    url.searchParams.delete('location_type');
    url.searchParams.delete('location_value');
    window.history.replaceState({}, '', url.toString());
    
    // Dispatch an event to clear all filters
    window.dispatchEvent(new CustomEvent('filters-cleared'));
    
    console.log("Cleared all filters and URL parameters");
  };

  // Add event handlers to react to filter changes
  useEffect(() => {
    const handleApplyFilters = (event: CustomEvent) => {
      const filterData = event.detail;
      console.log("ListView received filter data:", filterData);
      
      // Update local state based on the received filters
      if (filterData.conditions) {
        setCondition(filterData.conditions);
      }
      
      if (filterData.sponsors) {
        setSponsor(filterData.sponsors);
      }
      
      if (filterData.city) {
        setLocationFilterType('city');
        setLocationValue(filterData.city);
      } else if (filterData.state) {
        setLocationFilterType('state');
        setLocationValue(filterData.state);
      } else if (filterData.zip) {
        setLocationFilterType('zip');
        setLocationValue(filterData.zip);
      }
      
      // Trigger a data fetch with these filters
      console.log("Fetching data with filters:", filterData);
    };
    
    const handleClearFilters = () => {
      // Reset all filter values
      setCondition("");
      setSponsor("");
      setLocationFilterType('state');
      setLocationValue("");
      
      // Refetch without filters
      console.log("Cleared all filters");
    };
    
    // Add event listeners
    window.addEventListener('apply-filters', handleApplyFilters as EventListener);
    window.addEventListener('filters-cleared', handleClearFilters as EventListener);
    
    // Cleanup
    return () => {
      window.removeEventListener('apply-filters', handleApplyFilters as EventListener);
      window.removeEventListener('filters-cleared', handleClearFilters as EventListener);
    };
  }, []);

  return (
    <div
      className="absolute top-10 md:top-2.5 left-2.5 flex flex-col gap-2 z-40"
      style={{ zIndex: 999 }}
    >
      {/* Filters button */}
      <div ref={filterDropdownRef}>
        <button
          onClick={toggleFilters}
          className={`px-3 py-2 mb-2 bg-white dark:bg-gray-700 rounded-[10px] w-[132px] flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition-all shadow-md ${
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

        {/* Filters Panel with Animation */}
        <div
          className={`absolute left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[16px] shadow-lg z-20 w-64 overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
            isFiltersOpen
              ? "transform translate-x-0 opacity-100"
              : "transform -translate-x-full opacity-0 pointer-events-none"
          }`}
          style={{ maxHeight: isFiltersOpen ? "1000px" : "0px" }}
        >
          <div className="p-3">
            {/* Location Filters Section */}
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-3">
                Search Filters
              </h4>

              {/* Condition Input */}
              <div className="mb-3">
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
                  Medical Condition
                </label>
                <input
                  type="text"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder="e.g. Breast Cancer, Diabetes"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
                />
              </div>

              {/* Sponsor Input */}
              <div className="mb-4">
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
                  Sponsor
                </label>
                <input
                  type="text"
                  value={sponsor}
                  onChange={(e) => setSponsor(e.target.value)}
                  placeholder="e.g. Pfizer, NIH"
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
                />
              </div>

              {/* Divider */}
              <div className="h-px bg-gray-200 dark:bg-gray-700 my-4"></div>

              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 mb-2">
                Location Filters
              </h4>

              {/* Location Type Selector */}
              <div className="mb-3">
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
                  Filter by
                </label>
                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <button
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                      locationFilterType === 'city' 
                        ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400' 
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
                    }`}
                    onClick={() => setLocationFilterType('city')}
                  >
                    City
                  </button>
                  <button
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                      locationFilterType === 'state' 
                        ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400' 
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
                    }`}
                    onClick={() => setLocationFilterType('state')}
                  >
                    State
                  </button>
                  <button
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                      locationFilterType === 'zip' 
                        ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400' 
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
                    }`}
                    onClick={() => setLocationFilterType('zip')}
                  >
                    ZIP
                  </button>
                </div>
              </div>

              {/* Location Value Input */}
              <div className="py-1 mb-2">
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2">
                  {locationFilterType === 'city' ? 'Enter city name' : 
                  locationFilterType === 'state' ? 'Enter state name' : 'Enter ZIP code'}
                </label>
                <input
                  type="text"
                  value={locationValue}
                  onChange={(e) => setLocationValue(e.target.value)}
                  placeholder={
                    locationFilterType === 'city' ? 'e.g. San Francisco' : 
                    locationFilterType === 'state' ? 'e.g. California' : 'e.g. 94103'
                  }
                  className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-all"
                />
                {locationFilterType === 'zip' && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
                    Enter a ZIP code
                  </p>
                )}
              </div>
            </div>

            {/* Filter Action Buttons */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={clearFilter}
                className="flex-1 py-2 px-4 rounded-[10px] text-sm font-medium text-primary bg-white hover:bg-secondary-50 active:bg-secondary-100 focus:ring-2 focus:ring-offset-2 border-[1px] border-gray-300 transition-colors duration-300"
              >
                Clear Filter
              </button>
              <button
                onClick={applyFilter}
                className="flex-1 py-2 px-4 border border-transparent rounded-[10px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* DataLayers button */}
      <div ref={dataLayersDropdownRef}>
        <button
          onClick={toggleDataLayers}
          className={`px-3 py-2 mb-2 bg-white dark:bg-gray-700 rounded-[10px] w-33 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition-all shadow-md ${
            !mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
          }`}
          disabled={!mapLoaded || isLayerLoading}
        >
          {/* Layers Icon */}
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
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Data Layers
          </span>
        </button>

        {/* DataLayers Panel with Animation - Enhanced Design */}
        <div
          className={`absolute left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[16px] shadow-lg z-20 w-64 overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
            isDataLayersOpen
              ? "transform translate-x-0 opacity-100"
              : "transform -translate-x-full opacity-0 pointer-events-none"
          }`}
          style={{ maxHeight: isDataLayersOpen ? "1000px" : "0px" }}
        >
          <div className="p-4">
            {/* Header with icon */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-blue-500 dark:text-blue-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                  <polyline points="2 17 12 22 22 17"></polyline>
                  <polyline points="2 12 12 17 22 12"></polyline>
                </svg>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Available Data Layers
                </h3>
              </div>
              <button
                onClick={() => setIsDataLayersOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Description */}
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
              Select a data layer to visualize additional information on the
              map.
            </p>

            {/* Map Layers Section with improved styling */}
            <div className="space-y-1 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
              {layers.map((layer, index) => (
                <div
                  key={index}
                  className={`mb-2 rounded-lg transition-all duration-200 ${
                    selectedLayer === layer.id
                      ? "bg-blue-50 dark:bg-gray-700/50 shadow-sm"
                      : "hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  }`}
                >
                  <button
                    onClick={() => handleLayerToggle(layer)}
                    className={`flex items-center px-3 py-2.5 text-sm w-full text-left transition-colors duration-200 rounded-lg ${
                      isLayerLoading ? "opacity-60 cursor-wait" : ""
                    } ${
                      selectedLayer === layer.id
                        ? "text-blue-700 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                    disabled={isLayerLoading}
                  >
                    <div className="flex items-center mr-3 relative">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                          selectedLayer === layer.id
                            ? "border-blue-500 bg-white dark:bg-gray-800"
                            : "border-gray-300 dark:border-gray-500"
                        }`}
                      >
                        {selectedLayer === layer.id && (
                          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse-subtle"></div>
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
                      <div className="px-8 py-2 pb-4">
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
                          Cancer Type
                        </label>
                        <Select
                          value={selectedCancerOption}
                          onChange={handleChangeCancerType}
                          options={cancerTypeOptions}
                          placeholder="Select cancer type"
                          styles={
                            document.documentElement.classList.contains("dark")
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

            {/* No layers message - shown when no layers are available */}
            {layers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <svg
                  className="h-10 w-10 text-gray-400 dark:text-gray-500 mb-2"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No data layers available
                </p>
              </div>
            )}
          </div>

          {/* Add this CSS for custom scrollbar */}
          <style jsx global>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(0, 0, 0, 0.05);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(0, 0, 0, 0.2);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(0, 0, 0, 0.3);
            }

            @keyframes pulse-subtle {
              0%,
              100% {
                opacity: 1;
              }
              50% {
                opacity: 0.7;
              }
            }
            .animate-pulse-subtle {
              animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
          `}</style>
        </div>
      </div>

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
