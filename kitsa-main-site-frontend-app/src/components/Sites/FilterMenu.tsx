"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ChevronDown, Filter, LoaderCircle } from "lucide-react";
import { createPortal } from "react-dom";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "react-select";
import {
  Layer,
  SelectOption,
  FilterMenuProps,
} from "@/types/sites/site-finder";
import NewSiteRegistrationModal from "@/app/(auth)/kitsa-admin/claim-request-site/register-site/NewRegisterSiteModal";
import { RegisterSiteRequestForm } from "@/types/managed_sites/site_register";
import { createSiteRegisterRequest } from "@/app/api/kitsa-admin/claim-request-site/register-site";

// Constants moved outside component to prevent recreation
const SELECT_STYLES = {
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

const DROPDOWN_PANEL_STYLES = {
  width: "280px",
  borderRadius: "16px",
  boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
  border: "1px solid #DDDDDD",
  padding: "16px 8px",
  fontFamily: "Inter, sans-serif",
  overflow: "hidden" as const,
  zIndex: 1000,
};

const LOADING_OVERLAY_STYLES = {
  position: "fixed" as const,
  inset: 0,
  backgroundColor: "rgba(0, 0, 0, 0.25)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 50,
};

// Memoized sub-components
const LayerButton = ({
  layer,
  isSelected,
  isLoading,
  onToggle,
}: {
  layer: Layer;
  isSelected: boolean;
  isLoading: boolean;
  onToggle: (layer: Layer) => void;
}) => (
  <button
    onClick={() => onToggle(layer)}
    className={`flex items-center w-full text-left transition-colors duration-200 ${
      isLoading ? "opacity-60 cursor-wait" : ""
    } ${isSelected ? "" : "hover:bg-gray-50"}`}
    disabled={isLoading}
    style={{
      height: "auto",
      padding: "12px 8px",
      borderRadius: "8px",
      width: "100%",
    }}
  >
    <div className="flex items-start gap-2 w-full">
      <div className="flex items-center justify-center relative">
        <div
          className={`flex items-center justify-center transition-colors ${
            isSelected ? "border-blue-500 bg-white" : "border-gray-300"
          }`}
          style={{
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            border: isSelected ? "2px solid #133882" : "2px solid #D1D5DB",
            flexShrink: 0,
          }}
        >
          {isSelected && (
            <div
              className="rounded-full bg-[#133882]"
              style={{ width: "8px", height: "8px" }}
            />
          )}
        </div>
      </div>
      <span
        className={`text-xs md:text-sm font-normal leading-[18px] ${
          isSelected ? "text-[#133882]" : "text-gray-700"
        }`}
      >
        {layer.name}
      </span>
    </div>
  </button>
);

const LoadingIndicator = () => (
  <div style={LOADING_OVERLAY_STYLES}>
    <div className="bg-white rounded-lg p-4 flex items-center gap-3">
      <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
      <span className="text-sm font-medium text-gray-700">
        Loading layer...
      </span>
    </div>
  </div>
);

const FilterMenu = ({
  mapLoaded = false,
  map = null,
  layers = [],
  selectedLayer,
  onToggleLayer,
  selectedCondition = "",
  onConditionChange,
  selectedSponsor = "",
  onSponsorChange,
  selectedFacilityName = "",
  selectedNctID = "",
  onNctIDChange,
  selectedLocationValue = "",
  cancerTypes = [],
  selectedCancerType,
  setSelectedCancerType,
  layerControls,
  isFiltersLoading = false,
  openFilterSidebar,
  setOpenFilterSidebar,
  isMapView,
  isListView,
  onReset,
  onApply,
}: FilterMenuProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const [showSiteRegisterModal, setShowSiteRegisterModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Memoized calculations
  const activeFilters = useMemo(() => {
    const filters = [
      selectedCondition,
      selectedSponsor,
      selectedFacilityName,
      selectedNctID,
      selectedLocationValue,
    ].filter((filter) => filter.trim() !== "");

    return {
      count: filters.length,
      hasActive: filters.length > 0,
    };
  }, [
    selectedCondition,
    selectedSponsor,
    selectedFacilityName,
    selectedNctID,
    selectedLocationValue,
  ]);

  // Memoized cancer type options
  const cancerTypeOptions = useMemo(
    (): SelectOption[] =>
      cancerTypes.map((cancer) => ({
        value: cancer,
        label: cancer,
      })),
    [cancerTypes]
  );

  // Memoized selected cancer option
  const selectedCancerOption = useMemo(
    () =>
      cancerTypeOptions.find((option) => option.value === selectedCancerType) ||
      null,
    [cancerTypeOptions, selectedCancerType]
  );

  // Memoized dropdown position calculation
  const dropdownPosition = useMemo(() => {
    if (!dataLayersDropdownRef.current || !isDataLayersOpen)
      return { top: 0, left: 0 };

    const rect = dataLayersDropdownRef.current.getBoundingClientRect();
    return {
      top: rect.bottom + 8,
      left: rect.left,
    };
  }, [isDataLayersOpen]);

  // Memoized filter button styles
  const filterButtonStyles = useMemo(
    () => ({
      border: `1px solid ${activeFilters.hasActive ? "#4B679F" : "#DDDDDD"}`,
    }),
    [activeFilters.hasActive]
  );

  const mapLayerButtonStyles = useMemo(
    () => ({
      height: "40px",
      paddingLeft: "12px",
      paddingRight: "12px",
      border: `1px solid ${selectedLayer ? "#4B679F" : "#DDDDDD"}`,
      gap: "8px",
    }),
    [selectedLayer]
  );

  // OPTIMIZED: Immediate view toggle with request cancellation
  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      // Check if we're already in the target view
      const targetPrefix = view === "map" ? "/s" : "/l";
      if (pathname?.startsWith(targetPrefix)) {
        // Already in the target view, don't navigate
        return;
      }

      // Cancel any pending requests immediately
      if (typeof window !== "undefined" && window.cancelMapRequests) {
        window.cancelMapRequests();
      }

      // Close sidebar immediately for better UX
      setOpenFilterSidebar?.(false);

      // Navigate immediately
      const currentSearchParams = new URLSearchParams(window.location.search);
      const searchParams = currentSearchParams.toString()
        ? `?${currentSearchParams.toString()}`
        : "";
      const prefix = view === "map" ? "s" : "l";
      router.push(`/${prefix}${searchParams}`);
    },
    [router, pathname, setOpenFilterSidebar]
  );

  const toggleFilters = useCallback(() => {
    if (isFiltersLoading) return;
    setOpenFilterSidebar?.((prev) => !prev);
  }, [isFiltersLoading, setOpenFilterSidebar]);

  const toggleDataLayers = useCallback(() => {
    setIsDataLayersOpen((prev) => !prev);
  }, []);

  const removeCancerLayers = useCallback(() => {
    if (!map) return;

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
  }, [map, cancerTypes]);

  const handleLayerToggle = useCallback(
    async (layer: Layer) => {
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

      try {
        if (selectedLayer === layer.id) {
          onToggleLayer?.(null);
          layerControls.removeLegend();
        } else {
          onToggleLayer?.(layer.id);

          if (layer.id === "2016-2020-county-cancer-profile") {
            await layerControls.loadLayer(layer.id, selectedCancerType);
          } else {
            await layerControls.loadLayer(layer.id);
          }
        }
      } finally {
        setIsLayerLoading(false);
      }
    },
    [
      map,
      layerControls,
      layers,
      removeCancerLayers,
      selectedLayer,
      onToggleLayer,
      selectedCancerType,
    ]
  );

  const handleChangeCancerType = useCallback(
    async (option: SelectOption | null) => {
      if (!option || !setSelectedCancerType) return;

      const newCancerType = option.value;
      setSelectedCancerType(newCancerType);

      if (!map || !layerControls) return;

      setIsLayerLoading(true);
      removeCancerLayers();

      try {
        if (
          selectedLayer &&
          selectedLayer === "2016-2020-county-cancer-profile"
        ) {
          await layerControls.loadLayer(selectedLayer, newCancerType);
        }
      } finally {
        setIsLayerLoading(false);
      }
    },
    [
      setSelectedCancerType,
      map,
      layerControls,
      removeCancerLayers,
      selectedLayer,
    ]
  );

  // OPTIMIZED: Cancel requests immediately and navigate without waiting
  const handleListViewToggle = useCallback(() => {
    // Cancel all pending tile requests immediately
    if (typeof window !== "undefined" && window.cancelMapRequests) {
      window.cancelMapRequests();
    }

    // Trigger map-to-list event in the background (non-blocking)
    window.dispatchEvent(new CustomEvent("toggle-map-to-list"));

    // Navigate immediately without waiting
    handleToggleView("list");
  }, [handleToggleView]);

  const handleCreateSiteRegisterRequest = async (
    data: RegisterSiteRequestForm
  ) => {
    setLoading(true);
    try {
      const responseData = await createSiteRegisterRequest(data);
      if (responseData) {
        setShowSiteRegisterModal(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create site register request");
    } finally {
      setLoading(false);
    }
  };

  // Optimized click outside handler
  useEffect(() => {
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

    if (isDataLayersOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isDataLayersOpen]);

  // Memoized dropdown panel
  const dropdownPanel = useMemo(() => {
    if (!isDataLayersOpen) return null;

    return createPortal(
      <div
        className="fixed bg-white map-layers-dropdown-panel"
        style={{
          ...DROPDOWN_PANEL_STYLES,
          top: dropdownPosition.top,
          left: dropdownPosition.left,
        }}
      >
        <div className="space-y-0">
          {layers.map((layer, index) => (
            <div
              key={layer.id}
              className={`transition-all duration-200 ${
                selectedLayer === layer.id ? "bg-blue-50" : ""
              }`}
              style={{
                borderBottom:
                  index < layers.length - 1 ? "1px solid #DDDDDD" : "none",
                paddingBottom: "2px",
                margin: "2px 0",
              }}
            >
              <LayerButton
                layer={layer}
                isSelected={selectedLayer === layer.id}
                isLoading={isLayerLoading}
                onToggle={handleLayerToggle}
              />

              {selectedLayer === layer.id &&
                selectedLayer === "2016-2020-county-cancer-profile" && (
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
                      styles={SELECT_STYLES}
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
    );
  }, [
    isDataLayersOpen,
    dropdownPosition,
    layers,
    selectedLayer,
    isLayerLoading,
    handleLayerToggle,
    selectedCancerOption,
    handleChangeCancerType,
    cancerTypeOptions,
  ]);

  return (
    <div id="site-filter-menu" className="w-full h-[72px]">
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left side - Filters and Map Layers */}
          <div className="flex items-center gap-2">
            {/* Filters Button */}
            {!openFilterSidebar && (
              <div ref={filterDropdownRef} className="relative">
                <button
                  onClick={isFiltersLoading ? undefined : toggleFilters}
                  disabled={isFiltersLoading}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors h-10 pl-3 pr-3 gap-2 ${
                    isFiltersLoading ? "opacity-80 cursor-wait" : ""
                  } ${
                    activeFilters.hasActive
                      ? "border-blue-500"
                      : "border-gray-300"
                  }`}
                  style={filterButtonStyles}
                  id="filters-toggle"
                  name="filtersToggle"
                >
                  {isFiltersLoading ? (
                    <LoaderCircle
                      size={24}
                      className="animate-spin text-blue-500"
                    />
                  ) : (
                    <Filter size={16} color="#4B679F" />
                  )}
                  <span className="text-xs md:text-sm font-normal text-[#4B679F]">
                    {isFiltersLoading ? "Filtering..." : "Filters"}
                    {activeFilters.hasActive && !isFiltersLoading && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-blue-500 rounded-full">
                        {activeFilters.count}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => setShowSiteRegisterModal(true)}
                className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors`}
                style={{
                  height: "40px",
                  paddingLeft: "12px",
                  paddingRight: "12px",
                  border: `1px solid ${selectedLayer ? "#4B679F" : "#DDDDDD"}`,
                  gap: "8px",
                }}
                id="register-site"
                name="registerSite"
              >
                <span
                  className="text-xs md:text-sm font-normal text-[#4B679F]"
                  style={{
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  Register Site
                </span>
              </button>
            </div>

            {/* Map Layers Dropdown */}
            {isMapView && (
              <div ref={dataLayersDropdownRef} className="relative">
                <button
                  onClick={toggleDataLayers}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${
                    !mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
                  } ${selectedLayer ? "border-blue-500" : "border-gray-300"}`}
                  style={mapLayerButtonStyles}
                  disabled={!mapLoaded || isLayerLoading}
                  id="map-layers-toggle"
                  name="mapLayersToggle"
                >
                  <span
                    className="text-xs md:text-sm font-normal text-[#4B679F]"
                    style={{
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                  >
                    Map Layers
                  </span>
                  <ChevronDown size={16} color="#4B679F" />
                </button>

                {dropdownPanel}
              </div>
            )}
            <input
              id="condition-input"
              name="condition"
              type="text"
              placeholder="Enter condition"
              value={selectedCondition}
              onChange={(e) => onConditionChange?.(e.target.value)}
              className="hidden md:block px-3 py-1.5 h-10 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-48 min-w-[100px]"
            />

            <input
              id="sponsor-input"
              name="sponsor"
              type="text"
              placeholder="Enter sponsor name"
              value={selectedSponsor}
              onChange={(e) => onSponsorChange?.(e.target.value)}
              className="hidden md:block px-3 py-1.5 h-10 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-48 min-w-[100px]"
            />

            <input
              id="nct-id-input"
              name="nctID"
              type="text"
              placeholder="Enter NCT ID"
              value={selectedNctID}
              onChange={(e) => onNctIDChange?.(e.target.value)}
              className="hidden md:block px-3 py-1.5 h-10 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-42 min-w-[100px]"
            />

            <button
              onClick={isFiltersLoading ? undefined : onApply}
              disabled={isFiltersLoading}
              className={`h-10 py-3 px-2 rounded-full text-blue-600 font-inter font-medium text-[14px] leading-[1] text-center transition-colors duration-200 ease-in-out hover:text-blue-700 hover:font-semibold focus:outline-none ${
                isFiltersLoading ? "cursor-wait" : ""
              }`}
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              {isFiltersLoading ? "Applying..." : "Apply"}
            </button>

            <button
              onClick={() => {
                onReset?.();
              }}
              className="h-10 py-3 px-2 rounded-full text-gray-700 font-inter font-medium text-[14px] leading-[1] text-center transition-colors duration-200 ease-in-out hover:text-gray-900 hover:font-semibold focus:outline-none"
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              Reset
            </button>
          </div>

          {/* Right side - Search Bar and Map/List Toggle */}
          <div className="flex items-center gap-2">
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
                className="flex-1 flex items-center justify-center rounded-full transition-colors text-xs md:text-sm font-normal"
                style={{
                  color: isMapView ? "#0E82FF" : "#4B679F",
                  backgroundColor: isMapView
                    ? "rgba(14, 130, 255, 0.08)"
                    : "transparent",
                }}
                onClick={() => handleToggleView("map")}
                disabled={isMapView}
                title={isMapView ? "Already in map view" : "Switch to map view"}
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
              />
              <button
                id="list-view-button"
                name="listView"
                className="flex-1 flex items-center justify-center rounded-full transition-colors hover:bg-gray-50 text-xs md:text-sm font-normal"
                style={{
                  color: isListView ? "#0E82FF" : "#4B679F",
                  backgroundColor: isListView
                    ? "rgba(14, 130, 255, 0.08)"
                    : "transparent",
                }}
                onClick={handleListViewToggle}
                disabled={isListView}
                title={
                  isListView ? "Already in list view" : "Switch to list view"
                }
              >
                List
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      {isLayerLoading && <LoadingIndicator />}
      <NewSiteRegistrationModal
        isOpen={showSiteRegisterModal}
        onClose={() => setShowSiteRegisterModal(false)}
        loading={loading}
        onSave={handleCreateSiteRegisterRequest}
      />
    </div>
  );
};

export default FilterMenu;
