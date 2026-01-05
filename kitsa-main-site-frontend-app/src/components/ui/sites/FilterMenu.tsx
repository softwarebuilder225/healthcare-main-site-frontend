"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { createPortal } from "react-dom";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "react-select";
import { SelectOption, FilterMenuProps } from "@/types/sites/site-finder";
import { updateUrlWithFilters } from "@/utils/urlFilters";
import CustomSelect from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";
import { websiteGeneralFilterValues } from "@/app/api/common";

export interface L3Level {
  l3_id?: string | null;
  l3_name?: string | null;
  l3_v_value?: string | null;
  l3_v_label?: string | null;
}

export interface L2Level {
  layer_id?: number;
  l2_id?: string | null;
  l2_name?: string | null;
  l2_v_value?: string | null;
  l2_v_label?: string | null;
  l3_levels?: L3Level[] | null;
}

export interface L1Level {
  layer_id?: number;
  l1_id?: string | null;
  l1_name?: string | null;
  l1_v_value?: string | null;
  l1_v_label?: string | null;
  l2_levels?: L2Level[] | null;
}

export interface LayerInfo {
  layer_table_name: string;
  name: string;
  is_public: boolean;
  l1_levels?: L1Level[] | null;
}

export interface LayersHierarchyData {
  layers: LayerInfo[];
  total_count: number;
}

export interface LayersHierarchyResponse {
  status: string;
  message: string;
  data: LayersHierarchyData | null;
}

export interface GetLayersListData {
  active_org_id?: number | null;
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
  width: "350px",
  borderRadius: "16px",
  boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
  border: "1px solid #DDDDDD",
  padding: "8px 8px",
  fontFamily: "Inter, sans-serif",
  overflow: "hidden" as const,
  zIndex: 1000,
  maxHeight: "450px",
  overflowY: "auto" as const,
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

// Updated LayerButton for simplified 2-level structure
const HierarchicalLayerButton = ({
  layer,
  isSelected,
  isLoading,
  onToggle,
  selectedL1,
  selectedL2,
  onL1Change,
  onL2Change,
}: {
  layer: LayerInfo;
  isSelected: boolean;
  isLoading: boolean;
  onToggle: (layerId: number | null) => void;
  selectedL1?: string;
  selectedL2?: string;
  onL1Change?: (l1Value: string, layer?: LayerInfo) => void;
  onL2Change?: (l2Value: string, layerId: number, layer?: LayerInfo) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(isSelected);

  useEffect(() => {
    setIsExpanded(isSelected);
  }, [isSelected]);

  // Generate L1 options
  const l1Options = useMemo((): SelectOption[] => {
    if (!layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return [];
    }
    return layer.l1_levels
      .filter((l1) => l1.l1_v_value && l1.l1_v_label)
      .map((l1) => ({
        value: l1.l1_v_value!,
        label: l1.l1_v_label!,
      }));
  }, [layer.l1_levels]);

  // Generate L2 options based on selected L1
  const l2Options = useMemo((): SelectOption[] => {
    if (!selectedL1 || !layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return [];
    }
    const l1Level = layer.l1_levels.find((l1) => l1.l1_v_value === selectedL1);
    if (!l1Level || !l1Level.l2_levels || !Array.isArray(l1Level.l2_levels))
      return [];

    return l1Level.l2_levels
      .filter((l2) => l2.l2_v_value && l2.l2_v_label && l2.layer_id)
      .map((l2) => ({
        value: l2.l2_v_value!,
        label: l2.l2_v_label!,
        layerId: l2.layer_id!, // Store the layer_id for this specific combination
      }));
  }, [layer.l1_levels, selectedL1]);

  // Get dynamic level names
  const l1LevelName = useMemo(() => {
    if (
      !layer.l1_levels ||
      !Array.isArray(layer.l1_levels) ||
      layer.l1_levels.length === 0
    ) {
      return "Level 1";
    }
    const firstL1 = layer.l1_levels[0];
    return firstL1.l1_name || "Level 1";
  }, [layer.l1_levels]);

  const l2LevelName = useMemo(() => {
    if (!selectedL1 || !layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return "Level 2";
    }
    const l1Level = layer.l1_levels.find((l1) => l1.l1_v_value === selectedL1);
    if (
      !l1Level ||
      !l1Level.l2_levels ||
      !Array.isArray(l1Level.l2_levels) ||
      l1Level.l2_levels.length === 0
    ) {
      return "Level 2";
    }
    const firstL2 = l1Level.l2_levels[0];
    return firstL2.l2_name || "Level 2";
  }, [layer.l1_levels, selectedL1]);

  const selectedL1Option = useMemo(
    () => l1Options.find((option) => option.value === selectedL1) || null,
    [l1Options, selectedL1]
  );

  const selectedL2Option = useMemo(
    () => l2Options.find((option) => option.value === selectedL2) || null,
    [l2Options, selectedL2]
  );

  return (
    <div className="w-full">
      <button
        onClick={() => {
          if (isSelected) {
            onToggle(null);
          }
          setIsExpanded(!isExpanded);
        }}
        className={`flex items-center w-full text-left transition-colors duration-200 ${
          isLoading ? "opacity-60 cursor-wait" : ""
        }`}
        disabled={isLoading}
        style={{
          height: "40px",
          padding: "0px 8px",
          borderRadius: "8px",
          width: "100%",
        }}
      >
        <div className="flex items-center gap-2 w-full">
          {/* Changed to radio button icons for exclusive selection */}
          <Icon
            icon={isSelected ? "mdi:radiobox-marked" : "mdi:radiobox-blank"}
            color={isSelected ? "#1677ff" : "#3E3E3E"}
            width="16"
            height="16"
          />
          <div className="flex-1 flex items-center gap-2">
            <span
              className={`text-xs md:text-sm font-normal leading-[18px] ${
                isSelected ? "text-[#1677ff]" : "text-gray-700"
              }`}
            >
              {layer.name}
            </span>
            {/* Public/Private Status Badge */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                layer.is_public
                  ? "bg-green-100 text-green-800 border border-green-200"
                  : "bg-amber-100 text-amber-800 border border-amber-200"
              }`}
              title={layer.is_public ? "Public layer" : "Private layer"}
            >
              <Icon
                icon={layer.is_public ? "mdi:earth" : "mdi:lock"}
                width="10"
                height="10"
                className="mr-1"
              />
              {layer.is_public ? "Public" : "Private"}
            </span>
          </div>
          {layer.l1_levels &&
            Array.isArray(layer.l1_levels) &&
            layer.l1_levels.length > 0 && (
              <Icon
                icon={isExpanded ? "mingcute:up-line" : "mingcute:down-line"}
                color="#3E3E3E"
                width="14"
                height="14"
              />
            )}
        </div>
      </button>

      {/* 2-Level Hierarchical Selection Panel */}
      {isExpanded &&
        layer.l1_levels &&
        Array.isArray(layer.l1_levels) &&
        layer.l1_levels.length > 0 && (
          <div className="ml-6 mr-3 mt-2 space-y-3 pb-2">
            {/* L1 Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Select {l1LevelName}
              </label>
              <Select<SelectOption, false>
                value={selectedL1Option}
                onChange={(option) => onL1Change?.(option?.value || "", layer)}
                options={l1Options}
                styles={SELECT_STYLES}
                isDisabled={isLoading}
                placeholder={`Select ${l1LevelName.toLowerCase()}...`}
                menuPortalTarget={document.body}
              />
            </div>

            {/* L2 Selection */}
            {selectedL1 &&
              l2Options.length > 0 &&
              !layer.l1_levels?.find((l1) => l1.l1_v_value === selectedL1)
                ?.layer_id && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Select {l2LevelName}
                  </label>
                  <Select<SelectOption, false>
                    value={selectedL2Option}
                    onChange={(option: any) => {
                      if (option && option.layerId) {
                        onL2Change?.(option.value, option.layerId, layer);
                      } else {
                        console.warn(
                          "Invalid option or missing layerId:",
                          option
                        ); // Debug log
                      }
                    }}
                    options={l2Options}
                    styles={SELECT_STYLES}
                    isDisabled={isLoading}
                    placeholder={`Select ${l2LevelName.toLowerCase()}...`}
                    menuPortalTarget={document.body}
                    isSearchable={true}
                    maxMenuHeight={200}
                  />
                </div>
              )}
          </div>
        )}
    </div>
  );
};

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
  layersLoading,
  filterState,
  updateFilterState,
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

  // Organization and Site Groups state
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [siteGroups, setSiteGroups] = useState<SelectOption[]>([]);
  const [isLoadingSiteGroups, setIsLoadingSiteGroups] = useState(false);
  const [isKitsa, setIsKitsa] = useState(false);

  // Changed: Use Map to store independent state for each layer
  const [layerStates, setLayerStates] = useState<
    Map<
      string,
      {
        selectedL1: string;
        selectedL2: string;
        currentLayerId: number | null;
      }
    >
  >(new Map());

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Helper function to check if a layer is hierarchical
  const isHierarchicalLayer = (layer: any): layer is LayerInfo => {
    return "layer_table_name" in layer && "l1_levels" in layer;
  };

  // Add event listeners for layer loading events
  useEffect(() => {
    const handleLayerLoadingStart = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log("Layer loading started:", customEvent.detail);
      setIsLayerLoading(true);
    };

    const handleLayerLoadingEnd = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log("Layer loading ended:", customEvent.detail);
      setIsLayerLoading(false);
    };

    // Add event listeners
    window.addEventListener("layer-loading-start", handleLayerLoadingStart);
    window.addEventListener("layer-loading-end", handleLayerLoadingEnd);

    // Cleanup function to remove event listeners
    return () => {
      window.removeEventListener(
        "layer-loading-start",
        handleLayerLoadingStart
      );
      window.removeEventListener("layer-loading-end", handleLayerLoadingEnd);
    };
  }, []);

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
      height: window.innerWidth < 768 ? "32px" : "40px",
      paddingLeft: window.innerWidth < 768 ? "8px" : "12px",
      paddingRight: window.innerWidth < 768 ? "8px" : "12px",
      gap: window.innerWidth < 768 ? "4px" : "8px",
    }),
    [activeFilters.hasActive]
  );

  // Updated Map Layer button styles with mobile optimization
  const mapLayerButtonStyles = useMemo(() => {
    // Check if any layer is currently selected
    const hasActiveLayer = Array.from(layerStates.values()).some(
      (state) => state.currentLayerId !== null
    );

    return {
      height: window.innerWidth < 768 ? "32px" : "40px",
      paddingLeft: window.innerWidth < 768 ? "8px" : "14px",
      paddingRight: window.innerWidth < 768 ? "8px" : "14px",
      border: `1px solid ${hasActiveLayer ? "#3E3E3E" : "#DDDDDD"}`,
      gap: window.innerWidth < 768 ? "4px" : "8px",
    };
  }, [layerStates]);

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

      // Update the filter state with the organization options
      // This ensures FilterChips can find the organization by value
      if (typeof window !== "undefined") {
        const storedFilters = localStorage.getItem("list-view-table-filters");
        if (storedFilters) {
          try {
            const filters = JSON.parse(storedFilters);
            const updatedFilters = filters.map((filter: any) => {
              if (filter.key === "organizationId") {
                return {
                  ...filter,
                  options: orgOptions,
                };
              }
              return filter;
            });
            localStorage.setItem(
              "list-view-table-filters",
              JSON.stringify(updatedFilters)
            );
          } catch (error) {
            console.error(
              "Error updating filters with organization options:",
              error
            );
          }
        }
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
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
        (group: any) => ({
          value: group,
          label: group,
        })
      );
      setSiteGroups(siteGroupOptions);

      // Update the filter state with the site group options
      // This ensures FilterChips can find the site groups by value
      if (typeof window !== "undefined") {
        const storedFilters = localStorage.getItem("list-view-table-filters");
        if (storedFilters) {
          try {
            const filters = JSON.parse(storedFilters);
            const updatedFilters = filters.map((filter: any) => {
              if (filter.key === "siteGroups") {
                return {
                  ...filter,
                  options: siteGroupOptions,
                };
              }
              return filter;
            });
            localStorage.setItem(
              "list-view-table-filters",
              JSON.stringify(updatedFilters)
            );
          } catch (error) {
            console.error(
              "Error updating filters with site group options:",
              error
            );
          }
        }
      }
    } catch (error) {
      console.error("Error fetching site groups:", error);
    } finally {
      setIsLoadingSiteGroups(false);
    }
  }, [siteGroups.length]);

  // Memoized selected options
  const selectedOrgOption = useMemo(() => {
    return (
      organizations.find((org) => org.value === filterState.organizationId) ||
      null
    );
  }, [organizations, filterState.organizationId]);

  const selectedSiteGroups = useMemo(() => {
    return siteGroups.filter((group) =>
      filterState.siteGroups?.includes(group.value)
    );
  }, [siteGroups, filterState.siteGroups]);

  // Fetch organizations and site groups on mount
  useEffect(() => {
    fetchOrganizations();
    fetchSiteGroups();
  }, [fetchOrganizations, fetchSiteGroups]);

  // OPTIMIZED: Immediate view toggle with request cancellation
  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      // Check if we're already in the target view
      const targetPrefix = view === "map" ? "/s" : "/l";
      if (pathname?.startsWith(targetPrefix)) {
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

  const handleToggleLayer = useCallback(
    (layers: any[], layerId: string | null) => {
      window.dispatchEvent(
        new CustomEvent("layer-toggle", {
          detail: { layers, layerId, isActive: layerId !== null },
        })
      );
    },
    []
  );

  // Helper function to get layer state
  const getLayerState = useCallback(
    (layerKey: string) => {
      return (
        layerStates.get(layerKey) || {
          selectedL1: "",
          selectedL2: "",
          currentLayerId: null,
        }
      );
    },
    [layerStates]
  );

  // Helper function to update layer state
  const updateLayerState = useCallback(
    (
      layerKey: string,
      updates: Partial<{
        selectedL1: string;
        selectedL2: string;
        currentLayerId: number | null;
      }>
    ) => {
      setLayerStates((prev) => {
        const newMap = new Map(prev);
        const currentState = newMap.get(layerKey) || {
          selectedL1: "",
          selectedL2: "",
          currentLayerId: null,
        };
        newMap.set(layerKey, { ...currentState, ...updates });
        return newMap;
      });
    },
    []
  );

  // Helper function to clear all layers except the specified one
  const clearAllLayersExcept = useCallback(
    (keepLayerKey: string) => {
      setLayerStates((prev) => {
        const newMap = new Map();
        // Keep only the specified layer's state, clear all others
        prev.forEach((state, key) => {
          if (key === keepLayerKey) {
            newMap.set(key, state);
          } else {
            // Clear other layers and remove them from the map if they were active
            if (state.currentLayerId !== null && layerControls) {
              const layerIdStr = state.currentLayerId.toString();
              layerControls.removeLayer(layerIdStr);
            }
            // Set cleared state
            newMap.set(key, {
              selectedL1: "",
              selectedL2: "",
              currentLayerId: null,
            });
          }
        });
        return newMap;
      });
    },
    [layerControls]
  );

  // Handler for L1 selection - now takes layerKey parameter
  const handleL1Change = useCallback(
    async (l1Value: string, layer?: LayerInfo) => {
      if (!layer) return;
      const layerKey = layer.layer_table_name;

      // Clear all other layers first (exclusive selection)
      clearAllLayersExcept(layerKey);

      // Find the selected L1 level
      const selectedL1Level = layer.l1_levels?.find(
        (l1) => l1.l1_v_value === l1Value
      );

      // Check if this L1 level has a layer_id
      if (selectedL1Level?.layer_id) {
        // L1 has layer_id, load the layer immediately
        updateLayerState(layerKey, {
          selectedL1: l1Value,
          selectedL2: "", // No L2 needed
          currentLayerId: selectedL1Level.layer_id,
        });

        // Load the layer
        if (map && layerControls) {
          try {
            const layerIdStr = selectedL1Level.layer_id.toString();
            handleToggleLayer(layers, layerIdStr);
          } catch (error) {
            console.error("Error loading L1 layer:", error);
          }
        }
      } else {
        // L1 doesn't have layer_id, just update state and wait for L2 selection
        updateLayerState(layerKey, {
          selectedL1: l1Value,
          selectedL2: "", // Reset L2 when L1 changes
          currentLayerId: null, // Reset current layer ID
        });
      }
    },
    [
      updateLayerState,
      clearAllLayersExcept,
      map,
      layerControls,
      handleToggleLayer,
      layers,
    ]
  );

  // Handler for L2 selection - now takes layerKey parameter
  const handleL2Change = useCallback(
    async (l2Value: string, layerId: number, layer?: LayerInfo) => {
      if (!layer) return;
      const layerKey = layer.layer_table_name;

      // Clear all other layers first (exclusive selection)
      clearAllLayersExcept(layerKey);

      updateLayerState(layerKey, {
        selectedL2: l2Value,
        currentLayerId: layerId,
      });

      // Load the specific layer using the layer_id
      if (map && layerControls) {
        try {
          // Convert layerId to string for consistency
          const layerIdStr = layerId.toString();

          // Only call onToggleLayer - this prevents the duplicate loading issue
          handleToggleLayer(layers, layerIdStr);
        } catch (error) {
          console.error("Error loading layer:", error);
        }
      } else {
        console.warn("Missing dependencies:", {
          map: !!map,
          layerControls: !!layerControls,
        });
      }
    },
    [
      map,
      layerControls,
      updateLayerState,
      clearAllLayersExcept,
      handleToggleLayer,
      layers,
    ]
  );

  // Layer toggle handler for hierarchical layers - now takes layerKey parameter
  const handleHierarchicalLayerToggle = useCallback(
    (layerId: number | null, layerKey: string) => {
      const currentState = getLayerState(layerKey);

      if (layerId === null) {
        // Deselect layer - remove it from the map
        if (currentState.currentLayerId !== null && layerControls) {
          const layerIdStr = currentState.currentLayerId.toString();
          layerControls.removeLayer(layerIdStr);
        }
        handleToggleLayer(layers, null);
        layerControls?.removeLegend();

        updateLayerState(layerKey, {
          selectedL1: "",
          selectedL2: "",
          currentLayerId: null,
        });
      } else {
        // When selecting a new layer, clear all other layers first
        clearAllLayersExcept(layerKey);
      }
    },
    [
      layerControls,
      layers,
      getLayerState,
      updateLayerState,
      handleToggleLayer,
      clearAllLayersExcept,
    ]
  );

  // Cancel requests immediately and navigate without waiting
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

  // Memoized dropdown panel with support for 2-level hierarchical layers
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
          {layers.map((layer: any, index: number) => {
            if (!isHierarchicalLayer(layer)) return null;

            const layerKey = layer.layer_table_name;
            const layerState = getLayerState(layerKey);

            return (
              <div
                key={layerKey}
                className="transition-all duration-200"
                style={{
                  borderBottom:
                    index < layers.length - 1 ? "1px solid #DDDDDD" : "none",
                  paddingBottom: "2px",
                  margin: "2px 0",
                }}
              >
                <HierarchicalLayerButton
                  layer={layer}
                  isSelected={layerState.currentLayerId !== null}
                  isLoading={isLayerLoading}
                  onToggle={(layerId) =>
                    handleHierarchicalLayerToggle(layerId, layerKey)
                  }
                  selectedL1={layerState.selectedL1}
                  selectedL2={layerState.selectedL2}
                  onL1Change={handleL1Change}
                  onL2Change={handleL2Change}
                />
              </div>
            );
          })}
          {layers.length === 0 && (
            <div className="py-4 px-4 text-center">
              <p className="text-sm text-gray-500">No layers available</p>
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  }, [
    isDataLayersOpen,
    dropdownPosition,
    layers,
    isLayerLoading,
    handleHierarchicalLayerToggle,
    handleL1Change,
    handleL2Change,
    getLayerState,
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
                  <CustomSelect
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
                padding: window.innerWidth < 768 ? "6px 8px" : "8px 16px",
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
                }`}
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
                {layersLoading ? (
                  <Icon
                    icon="eos-icons:bubble-loading"
                    color="#3E3E3E"
                    width={window.innerWidth < 768 ? "12" : "16"}
                    height={window.innerWidth < 768 ? "12" : "16"}
                  />
                ) : (
                  <Icon
                    icon="mingcute:down-line"
                    color="#3E3E3E"
                    width={window.innerWidth < 768 ? "12" : "16"}
                  />
                )}
              </button>

              {dropdownPanel}
            </div>

            {/* Right side - Search Bar and Map/List Toggle */}
            <div className="flex items-center gap-0 md:gap-2">
              {/* Map/List Toggle */}
              <div
                className="flex bg-white rounded-full overflow-hidden z-20"
                style={{
                  height: window.innerWidth < 768 ? "32px" : "40px",
                  width: window.innerWidth < 768 ? "85px" : "133px",
                  border: "1px solid #DDDDDD",
                  padding: window.innerWidth < 768 ? "2px 1px" : "4px 2px",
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
                    height: window.innerWidth < 768 ? "18px" : "24px",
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
