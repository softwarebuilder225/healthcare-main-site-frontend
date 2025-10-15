"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { createPortal } from "react-dom";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  Layer,
  SelectOption,
  FilterMenuProps as BaseFilterMenuProps,
} from "@/types/sites/site-finder";
import { FILTERS_STORAGE_KEY } from "@/constants/sites";
import { updateUrlWithFilters } from "@/utils/urlFilters";

// Extended FilterMenuProps interface with additional properties used in this component
interface FilterMenuProps extends BaseFilterMenuProps {
  // Layer-related props
  selectedLayer?: string | null;
  onToggleLayer?: (layerId: string | null) => void;

  // Cancer type props
  cancerTypes?: string[];
  selectedCancerType?: string;
  setSelectedCancerType?: React.Dispatch<React.SetStateAction<string>>;
}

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
    }`}
    disabled={isLoading}
    style={{
      height: "auto",
      padding: "12px 8px",
      borderRadius: "8px",
      width: "100%",
    }}
  >
    <div className="flex items-start gap-2 w-full">
      <Icon
        icon={isSelected ? "mdi:checkbox-marked" : "mdi:checkbox-blank-outline"}
        color={isSelected ? "#1677ff" : "#3E3E3E"}
        width="16"
        height="16"
      />
      <span
        className={`text-xs md:text-sm font-normal leading-[18px] ${
          isSelected ? "text-[#1677ff]" : "text-gray-700"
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
  filterState,
  updateFilterState,
  cancerTypes = [],
  selectedCancerType,
  setSelectedCancerType,
  layerControls,
  loadingState,
  openFilterSidebar,
  setOpenFilterSidebar,
  isMapView,
  onReset,
  onApply,
}: FilterMenuProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(true);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [siteGroups, setSiteGroups] = useState<SelectOption[]>([]);
  const [isLoadingSiteGroups, setIsLoadingSiteGroups] = useState(false);
  const [isKitsa, setIsKitsa] = useState(false);

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Reset notification visibility when loading state changes
  useEffect(() => {
    if (loadingState?.message === "No Results found") {
      setShowNotification(true);
    }
  }, [loadingState?.message]);

  // Determine if active organization is kitsa
  useEffect(() => {
    try {
      const raw = localStorage.getItem("active-org");
      const obj = raw ? JSON.parse(raw) : null;
      setIsKitsa(obj?.org_type === "kitsa");
    } catch {
      setIsKitsa(false);
    }
  }, []);

  // Update URL when filters change in map view
  useEffect(() => {
    if (isMapView) {
      updateUrlWithFilters(filterState, true);
    }
  }, [filterState, isMapView]);

  // Memoized calculations
  const activeFilters = useMemo(() => {
    const filters = [
      filterState.condition,
      filterState.sponsor,
      filterState.facilityName,
      filterState.nctID,
      filterState.locationValue,
    ].filter((filter) => filter && filter.toString().trim() !== "");

    // Only include organization/site groups in count when kitsa org is active
    if (isKitsa) {
      if (filterState.organizationId) filters.push("org");
      if (filterState.siteGroups && filterState.siteGroups.length > 0) {
        filters.push("siteGroups");
      }
    }

    return {
      count: filters.length,
      hasActive: filters.length > 0,
    };
  }, [
    filterState.condition,
    filterState.sponsor,
    filterState.facilityName,
    filterState.nctID,
    filterState.siteGroups,
    filterState.locationValue,
    isKitsa,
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

  const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
  const filters = stored ? JSON.parse(stored) : null;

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

  // Memoized filter button styles with mobile optimization
  const filterButtonStyles = useMemo(
    () => ({
      border: `1px solid ${activeFilters.hasActive ? "#3E3E3E" : "#DDDDDD"}`,
      height: window.innerWidth < 768 ? "32px" : "40px", // Smaller on mobile
      paddingLeft: window.innerWidth < 768 ? "8px" : "12px", // Less padding on mobile
      paddingRight: window.innerWidth < 768 ? "8px" : "12px",
      gap: window.innerWidth < 768 ? "4px" : "8px", // Smaller gap on mobile
    }),
    [activeFilters.hasActive]
  );

  // Updated Map Layer button styles with mobile optimization
  const mapLayerButtonStyles = useMemo(
    () => ({
      height: window.innerWidth < 768 ? "32px" : "40px", // Smaller on mobile
      paddingLeft: window.innerWidth < 768 ? "8px" : "14px", // Less padding on mobile
      paddingRight: window.innerWidth < 768 ? "8px" : "14px",
      border: `1px solid ${selectedLayer ? "#3E3E3E" : "#DDDDDD"}`,
      gap: window.innerWidth < 768 ? "4px" : "8px", // Smaller gap on mobile
    }),
    [selectedLayer]
  );

  // Filter change handlers
  const handleFacilityNameChange = useCallback(
    (value: string) => {
      updateFilterState({ facilityName: value });
    },
    [updateFilterState]
  );

  const handleConditionChange = useCallback(
    (value: string) => {
      updateFilterState({ condition: value });
    },
    [updateFilterState]
  );

  const handleSponsorChange = useCallback(
    (value: string) => {
      updateFilterState({ sponsor: value });
    },
    [updateFilterState]
  );

  const handleNctIDChange = useCallback(
    (value: string) => {
      updateFilterState({ nctID: value });
    },
    [updateFilterState]
  );

  const handleOrganizationChange = useCallback(
    (option: any) => {
      updateFilterState({ organizationId: option?.value || undefined });
    },
    [updateFilterState]
  );

  const handleSiteGroupsChange = useCallback(
    (selectedOptions: any) => {
      const values = selectedOptions?.map((option: any) => option.value) || [];
      updateFilterState({ siteGroups: values });
    },
    [updateFilterState]
  );

  // Fetch organizations
  const fetchOrganizations = useCallback(async () => {
    if (organizations.length > 0) return; // Already loaded

    setIsLoadingOrgs(true);
    try {
      const response = await websiteGeneralFilterValues({
        module: "all_org_list",
      });

      const orgsData = response?.organizations || [];
      const orgOptions: SelectOption[] = orgsData.map((org: any) => ({
        value: org.org_id,
        label: org.name,
      }));

      setOrganizations(orgOptions);
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
    } finally {
      setIsLoadingOrgs(false);
    }
  }, [organizations.length]);

  // Fetch site groups
  const fetchSiteGroups = useCallback(async () => {
    if (siteGroups.length > 0) return; // Already loaded

    setIsLoadingSiteGroups(true);
    try {
      const response = await websiteGeneralFilterValues({
        module: "site_curation_dashboard",
      });

      const siteGroupsData = response?.site_tags || [];
      const siteGroupOptions: SelectOption[] = siteGroupsData.map(
        (group: string) => ({
          value: group,
          label: group,
        })
      );

      setSiteGroups(siteGroupOptions);
    } catch (error) {
      console.error("Failed to fetch site groups:", error);
    } finally {
      setIsLoadingSiteGroups(false);
    }
  }, [siteGroups.length]);

  // Load organizations and site groups on mount
  useEffect(() => {
    fetchOrganizations();
    fetchSiteGroups();
  }, [fetchOrganizations, fetchSiteGroups]);

  // Memoized selected organization option
  const selectedOrgOption = useMemo(
    () =>
      organizations.find((org) => org.value === filterState.organizationId) ||
      null,
    [organizations, filterState.organizationId]
  );

  // Memoized selected site groups
  const selectedSiteGroups = useMemo(
    () =>
      siteGroups.filter((group) =>
        filterState.siteGroups?.includes(group.value)
      ),
    [siteGroups, filterState.siteGroups]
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

      if (view === "map") {
        // Update URL with current filter state when switching to map view
        updateUrlWithFilters(filterState, true);
        const currentSearchParams = new URLSearchParams(window.location.search);
        const searchParams = currentSearchParams.toString()
          ? `?${currentSearchParams.toString()}`
          : "";
        router.push(`/s${searchParams}`);
      } else {
        // For list view, just navigate without URL parameters
        router.push(`/l`);
      }
    },
    [router, pathname, setOpenFilterSidebar, filterState]
  );

  const [isFiltersLoading, setIsFiltersLoading] = useState(false);
  useEffect(() => {
    setIsFiltersLoading(
      loadingState.isLoading && loadingState.type === "filter"
    );
  }, [loadingState]);

  const toggleFilters = useCallback(() => {
    if (isFiltersLoading) return;
    setOpenFilterSidebar?.((prev) => !prev);
  }, [isFiltersLoading, setOpenFilterSidebar]);

  const toggleDataLayers = useCallback(() => {
    setIsDataLayersOpen((prev) => !prev);
  }, []);

  const handleCloseNotification = useCallback(() => {
    setShowNotification(false);
  }, []);

  const removeCancerLayers = useCallback(() => {
    if (!map) return;

    cancerTypes.forEach((cancer: any) => {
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
      layers.forEach((l: any) => {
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
    async (option: any) => {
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
          {layers.map((layer: any, index: number) => (
            <div
              key={layer.id}
              className={`transition-all duration-200`}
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
    <div
      id="site-filter-menu"
      className={`relative w-full h-[72px] ${isMapView && "px-2 md:px-10"}`}
    >
      <div className="w-full h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left side - Filters and Map Layers */}
          <div className="flex items-center gap-2">
            {/* Filters Button */}
            {!openFilterSidebar && (
              <div ref={filterDropdownRef} className="relative">
                <button
                  onClick={isFiltersLoading ? undefined : toggleFilters}
                  disabled={isFiltersLoading}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${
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
                    <Icon
                      icon="eos-icons:bubble-loading"
                      color="#3E3E3E"
                      width={window.innerWidth < 768 ? "12" : "16"}
                      height={window.innerWidth < 768 ? "12" : "16"}
                    />
                  ) : (
                    <Icon
                      icon="ci:hamburger-md"
                      color="#3E3E3E"
                      width={window.innerWidth < 768 ? "12" : "16"}
                      height={window.innerWidth < 768 ? "12" : "16"}
                    />
                  )}
                  <span className="text-[10px] md:text-sm font-normal text-[#3E3E3E]">
                    {isFiltersLoading ? "Filtering..." : "Filters"}
                    {activeFilters.hasActive && !isFiltersLoading && (
                      <span
                        className="ml-1 inline-flex items-center justify-center text-xs font-bold text-white bg-blue-500 rounded-full"
                        style={{
                          width: window.innerWidth < 768 ? "14px" : "16px",
                          height: window.innerWidth < 768 ? "14px" : "16px",
                          fontSize: window.innerWidth < 768 ? "10px" : "12px",
                        }}
                      >
                        {activeFilters.count}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            )}

            {/* Organization and Site Groups - only for kitsa orgs */}
            {isKitsa && (
              <>
                <div className="hidden md:block" style={{ minWidth: "150px" }}>
                  <Select
                    value={selectedOrgOption}
                    onChange={handleOrganizationChange}
                    options={organizations}
                    isLoading={isLoadingOrgs}
                    placeholder="Organization"
                    isClearable
                  />
                </div>
                <div className="hidden md:block" style={{ minWidth: "150px" }}>
                  <Autocomplete
                    value={selectedSiteGroups}
                    onChange={handleSiteGroupsChange}
                    options={siteGroups}
                    loading={isLoadingSiteGroups}
                    placeholder="Site Groups"
                    isMulti
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="facility-name-input"
              name="facilityName"
              type="text"
              placeholder="Filter Facility Name"
              value={filterState.facilityName}
              onChange={(e) => handleFacilityNameChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="hidden md:block px-4 py-1.5 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder:text-sm placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-48 min-w-[100px]"
              style={{
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
            />
            <input
              id="condition-input"
              name="condition"
              type="text"
              placeholder="Filter Conditions"
              value={filterState.condition}
              onChange={(e) => handleConditionChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="hidden md:block px-4 py-1.5 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder:text-sm placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-48 min-w-[100px]"
              style={{
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
            />

            <input
              id="sponsor-input"
              name="sponsor"
              type="text"
              placeholder="Filter Sponsors"
              value={filterState.sponsor}
              onChange={(e) => handleSponsorChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="hidden md:block px-4 py-1.5 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder:text-sm placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-48 min-w-[100px]"
              style={{
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
            />

            <input
              id="nct-id-input"
              name="nctID"
              type="text"
              placeholder="Filter NCT ID"
              value={filterState.nctID}
              onChange={(e) => handleNctIDChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="hidden md:block px-4 py-1.5 border border-[#DDDDDD] rounded-full bg-white text-gray-900 placeholder:text-sm placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] w-28 lg:w-36 xl:w-42 min-w-[100px]"
              style={{
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
            />

            <button
              onClick={isFiltersLoading ? undefined : onApply}
              disabled={isFiltersLoading}
              className={`hidden md:block py-3 px-2 rounded-full text-[#1677FF] font-inter font-medium text-[14px] leading-[1] text-center transition-colors duration-200 ease-in-out hover:text-blue-700 hover:font-semibold focus:outline-none ${
                isFiltersLoading ? "cursor-wait" : ""
              }`}
              style={{
                letterSpacing: 0,
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
              type="button"
            >
              {isFiltersLoading ? "Applying..." : "Apply"}
            </button>

            <button
              onClick={() => {
                onReset?.();
              }}
              className="hidden md:block py-3 pl-2 rounded-full text-gray-700 font-inter font-medium text-[14px] leading-[1] text-center transition-colors duration-200 ease-in-out hover:text-gray-900 hover:font-semibold focus:outline-none"
              style={{
                letterSpacing: 0,
                height: window.innerWidth < 768 ? "32px" : "40px",
              }}
              type="button"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="absolute z-10 left-0 right-0">
        {/* Closable Notification Bar */}
        {isMapView &&
          loadingState?.message === "No Results found" &&
          showNotification && (
            <div
              className="bg-[#FFF1F2] flex items-center justify-between"
              style={{
                padding: window.innerWidth < 768 ? "6px 8px" : "8px 16px", // Less padding on mobile
              }}
            >
              <div className="flex items-center justify-center flex-1">
                <span
                  className="text-gray-700"
                  style={{
                    fontSize: window.innerWidth < 768 ? "12px" : "14px",
                  }}
                >
                  No results found.
                </span>
              </div>
              <button
                onClick={handleCloseNotification}
                className="ml-2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                style={{
                  padding: window.innerWidth < 768 ? "2px" : "4px",
                }}
                aria-label="Close notification"
                type="button"
              >
                <Icon
                  icon="mdi:close"
                  width={window.innerWidth < 768 ? "14" : "16"}
                  height={window.innerWidth < 768 ? "14" : "16"}
                />
              </button>
            </div>
          )}

        {/* Map Layers Dropdown */}
        {isMapView && (
          <div className="w-full mt-4 flex items-center justify-between px-2 md:px-10">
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
                  className="text-[10px] md:text-sm font-normal text-[#3E3E3E]"
                  style={{
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  <span className="md:hidden">Layers</span>
                  <span className="hidden md:inline">Map Layers</span>
                </span>
                <Icon
                  icon="mingcute:down-line"
                  color="#3E3E3E"
                  width={window.innerWidth < 768 ? "12" : "16"}
                  height={window.innerWidth < 768 ? "12" : "16"}
                />
              </button>

              {dropdownPanel}
            </div>

            {/* Right side - Search Bar and Map/List Toggle */}
            <div className="flex items-center gap-0 md:gap-2">
              {/* Map/List Toggle */}
              <div
                className="flex bg-white rounded-full overflow-hidden z-20"
                style={{
                  height: window.innerWidth < 768 ? "32px" : "40px", // Smaller on mobile
                  width: window.innerWidth < 768 ? "85px" : "133px", // Narrower on mobile
                  border: "1px solid #DDDDDD",
                  padding: window.innerWidth < 768 ? "2px 1px" : "4px 2px", // Less padding on mobile
                }}
              >
                <button
                  id="map-view-button"
                  name="mapView"
                  className="flex-1 flex items-center justify-center rounded-full transition-colors text-[10px] md:text-sm font-normal"
                  style={{
                    color: isMapView ? "#0E82FF" : "#3E3E3E",
                  }}
                  onClick={() => handleToggleView("map")}
                  disabled={isMapView}
                  title={
                    isMapView ? "Already in map view" : "Switch to map view"
                  }
                >
                  Map
                </button>
                <div
                  style={{
                    width: "1px",
                    height: window.innerWidth < 768 ? "18px" : "24px", // Shorter divider on mobile
                    backgroundColor: "#DDDDDD",
                    alignSelf: "center",
                  }}
                />
                <button
                  id="list-view-button"
                  name="listView"
                  className="flex-1 flex items-center justify-center rounded-full transition-colors text-[10px] md:text-sm font-normal"
                  style={{
                    color: isMapView ? "#3E3E3E" : "#0E82FF",
                  }}
                  onClick={handleListViewToggle}
                  disabled={!isMapView}
                  title={
                    isMapView ? "Switch to list view" : "Already in list view"
                  }
                >
                  List
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading indicator */}
      {isLayerLoading && <LoadingIndicator />}
    </div>
  );
};

export default FilterMenu;
