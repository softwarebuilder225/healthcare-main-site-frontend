"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { createPortal } from "react-dom";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "react-select";
import {
  SelectOption,
  FilterMenuProps,
} from "@/types/sites/site-finder";
import { LayerInfo } from "@/app/api/layers";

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
  width: "350px", // Increased width for 3-level hierarchical content
  borderRadius: "16px",
  boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
  border: "1px solid #DDDDDD",
  padding: "16px 8px",
  fontFamily: "Inter, sans-serif",
  overflow: "hidden" as const,
  zIndex: 1000,
  maxHeight: "450px", // Increased max height for 3 levels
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

// LayerButton for 3-level hierarchical structure
const HierarchicalLayerButton = ({
  layer,
  isSelected,
  isLoading,
  onToggle,
  selectedL1,
  selectedL2,
  selectedL3,
  onL1Change,
  onL2Change,
  onL3Change,
}: {
  layer: LayerInfo;
  isSelected: boolean;
  isLoading: boolean;
  onToggle: (layer: LayerInfo) => void;
  selectedL1?: string;
  selectedL2?: string;
  selectedL3?: string;
  onL1Change?: (l1Value: string, layer?: LayerInfo) => void;
  onL2Change?: (l2Value: string, layer?: LayerInfo) => void;
  onL3Change?: (l3Value: string, layer?: LayerInfo) => void;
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
      .filter(l1 => l1.l1_v_value && l1.l1_v_label)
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
    const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
    if (!l1Level || !l1Level.l2_levels || !Array.isArray(l1Level.l2_levels)) return [];

    return l1Level.l2_levels
      .filter(l2 => l2.l2_v_value && l2.l2_v_label)
      .map((l2) => ({
        value: l2.l2_v_value!,
        label: l2.l2_v_label!,
      }));
  }, [layer.l1_levels, selectedL1]);

  // Generate L3 options based on selected L1 and L2
  const l3Options = useMemo((): SelectOption[] => {
    if (!selectedL1 || !selectedL2 || !layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return [];
    }
    const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
    if (!l1Level || !l1Level.l2_levels || !Array.isArray(l1Level.l2_levels)) return [];

    const l2Level = l1Level.l2_levels.find(l2 => l2.l2_v_value === selectedL2);
    if (!l2Level || !l2Level.l3_levels || !Array.isArray(l2Level.l3_levels)) return [];

    return l2Level.l3_levels
      .filter(l3 => l3.l3_v_value && l3.l3_v_label)
      .map((l3) => ({
        value: l3.l3_v_value!,
        label: l3.l3_v_label!,
      }));
  }, [layer.l1_levels, selectedL1, selectedL2]);

  // Get dynamic level names from the data structure
  const l1LevelName = useMemo(() => {
    if (!layer.l1_levels || !Array.isArray(layer.l1_levels) || layer.l1_levels.length === 0) {
      return "Level 1";
    }
    // For the first level, we can take the l1_name from any item since they should be the same concept
    // But we might want to show a more generic name if they differ
    const firstL1 = layer.l1_levels[0];
    return firstL1.l1_name || "Level 1";
  }, [layer.l1_levels]);

  const l2LevelName = useMemo(() => {
    if (!selectedL1 || !layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return "Level 2";
    }
    const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
    if (!l1Level || !l1Level.l2_levels || !Array.isArray(l1Level.l2_levels) || l1Level.l2_levels.length === 0) {
      return "Level 2";
    }
    const firstL2 = l1Level.l2_levels[0];
    return firstL2.l2_name || "Level 2";
  }, [layer.l1_levels, selectedL1]);

  const l3LevelName = useMemo(() => {
    if (!selectedL1 || !selectedL2 || !layer.l1_levels || !Array.isArray(layer.l1_levels)) {
      return "Level 3";
    }
    const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
    if (!l1Level || !l1Level.l2_levels || !Array.isArray(l1Level.l2_levels)) return "Level 3";

    const l2Level = l1Level.l2_levels.find(l2 => l2.l2_v_value === selectedL2);
    if (!l2Level || !l2Level.l3_levels || !Array.isArray(l2Level.l3_levels) || l2Level.l3_levels.length === 0) {
      return "Level 3";
    }
    const firstL3 = l2Level.l3_levels[0];
    return firstL3.l3_name || "Level 3";
  }, [layer.l1_levels, selectedL1, selectedL2]);

  const selectedL1Option = useMemo(
    () => l1Options.find((option) => option.value === selectedL1) || null,
    [l1Options, selectedL1]
  );

  const selectedL2Option = useMemo(
    () => l2Options.find((option) => option.value === selectedL2) || null,
    [l2Options, selectedL2]
  );

  const selectedL3Option = useMemo(
    () => l3Options.find((option) => option.value === selectedL3) || null,
    [l3Options, selectedL3]
  );

  return (
    <div className="w-full">
      <button
        onClick={() => {
          onToggle(layer);
          setIsExpanded(!isExpanded);
        }}
        className={`flex items-center w-full text-left transition-colors duration-200 ${isLoading ? "opacity-60 cursor-wait" : ""
          }`}
        disabled={isLoading}
        style={{
          height: "auto",
          padding: "0px 8px",
          borderRadius: "8px",
          width: "100%",
        }}
      >
        <div className="flex items-center gap-2 w-full">
          <Icon
            icon={isSelected ? "mdi:checkbox-marked" : "mdi:checkbox-blank-outline"}
            color={isSelected ? "#1677ff" : "#3E3E3E"}
            width="16"
            height="16"
          />
          <div className="flex-1">
            <span
              className={`text-xs md:text-sm font-normal leading-[18px] ${isSelected ? "text-[#1677ff]" : "text-gray-700"
                }`}
            >
              {layer.name}
            </span>
          </div>
          {isSelected && layer.l1_levels && Array.isArray(layer.l1_levels) && layer.l1_levels.length > 0 && (
            <Icon
              icon={isExpanded ? "mingcute:up-line" : "mingcute:down-line"}
              color="#3E3E3E"
              width="14"
              height="14"
            />
          )}
        </div>
      </button>

      {/* 3-Level Hierarchical Selection Panel */}
      {isSelected && isExpanded && layer.l1_levels && Array.isArray(layer.l1_levels) && layer.l1_levels.length > 0 && (
        <div className="ml-6 mr-3 mt-2 space-y-3 pb-2">
          {/* L1 Selection with dynamic name */}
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

          {/* L2 Selection with dynamic name */}
          {selectedL1 && l2Options.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Select {l2LevelName}
              </label>
              <Select<SelectOption, false>
                value={selectedL2Option}
                onChange={(option) => onL2Change?.(option?.value || "", layer)}
                options={l2Options}
                styles={SELECT_STYLES}
                isDisabled={isLoading}
                placeholder={`Select ${l2LevelName.toLowerCase()}...`}
                menuPortalTarget={document.body}
                isSearchable={true}
                maxMenuHeight={200}
              />
              {selectedL2 && (
                <div className="text-xs text-gray-600 mt-1">
                  {l2Options.find(opt => opt.value === selectedL2)?.label}
                </div>
              )}
            </div>
          )}

          {/* L3 Selection with dynamic name */}
          {selectedL1 && selectedL2 && l3Options.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Select {l3LevelName}
              </label>
              <Select<SelectOption, false>
                value={selectedL3Option}
                onChange={(option) => onL3Change?.(option?.value || "", layer)}
                options={l3Options}
                styles={SELECT_STYLES}
                isDisabled={isLoading}
                placeholder={`Select ${l3LevelName.toLowerCase()}...`}
                menuPortalTarget={document.body}
                isSearchable={true}
                maxMenuHeight={200}
              />
              {selectedL3 && (
                <div className="text-xs text-gray-600 mt-1">
                  {l3Options.find(opt => opt.value === selectedL3)?.label}
                </div>
              )}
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
  selectedLayer,
  onToggleLayer,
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

  // State for 3-level hierarchical layer selections (tracking both ID and value)
  const [selectedL1, setSelectedL1] = useState<string>("");
  const [selectedL1Id, setSelectedL1Id] = useState<string>("");
  const [selectedL2, setSelectedL2] = useState<string>("");
  const [selectedL2Id, setSelectedL2Id] = useState<string>("");
  const [selectedL3, setSelectedL3] = useState<string>("");
  const [selectedL3Id, setSelectedL3Id] = useState<string>("");

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Function to get the complete LayerMapRequest data for backend API
  const getLayerMapRequestData = useCallback(() => {
    if (!selectedLayer) return null;

    const requestData: any = {
      layer_id: selectedLayer,
    };

    if (selectedL1 && selectedL1Id) {
      requestData.l1_id = selectedL1Id;
      requestData.l1_v_value = selectedL1;
    }

    if (selectedL2 && selectedL2Id) {
      requestData.l2_id = selectedL2Id;
      requestData.l2_v_value = selectedL2;
    }

    if (selectedL3 && selectedL3Id) {
      requestData.l3_id = selectedL3Id;
      requestData.l3_v_value = selectedL3;
    }

    return requestData;
  }, [selectedLayer, selectedL1, selectedL1Id, selectedL2, selectedL2Id, selectedL3, selectedL3Id]);

  // Effect to notify parent component when LayerMapRequest data changes
  useEffect(() => {
    const requestData = getLayerMapRequestData();
    console.log('Layer Map Request Data:', requestData);
  }, [selectedLayer, selectedL1, selectedL1Id, selectedL2, selectedL2Id, selectedL3, selectedL3Id, getLayerMapRequestData]);

  // Helper function to check if a layer is hierarchical
  const isHierarchicalLayer = (layer: any): layer is LayerInfo => {
    return 'layer_table_name' in layer && 'l1_levels' in layer;
  };

  // Reset notification visibility when loading state changes
  useEffect(() => {
    if (loadingState?.message === "No Results found") {
      setShowNotification(true);
    }
  }, [loadingState?.message]);

  // Memoized calculations
  const activeFilters = useMemo(() => {
    const filters = [
      filterState.condition,
      filterState.sponsor,
      filterState.facilityName,
      filterState.nctID,
      filterState.locationValue,
    ].filter((filter) => filter.trim() !== "");

    return {
      count: filters.length,
      hasActive: filters.length > 0,
    };
  }, [
    filterState.condition,
    filterState.sponsor,
    filterState.facilityName,
    filterState.nctID,
    filterState.locationValue,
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
  const mapLayerButtonStyles = useMemo(
    () => ({
      height: window.innerWidth < 768 ? "32px" : "40px",
      paddingLeft: window.innerWidth < 768 ? "8px" : "14px",
      paddingRight: window.innerWidth < 768 ? "8px" : "14px",
      border: `1px solid ${selectedLayer ? "#3E3E3E" : "#DDDDDD"}`,
      gap: window.innerWidth < 768 ? "4px" : "8px",
    }),
    [selectedLayer]
  );

  // Filter change handlers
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

  // layer toggle handler for 3-level hierarchical layers
  const handleHierarchicalLayerToggle = useCallback(
    async (layer: LayerInfo) => {
      console.log('*****************', layer)
      if (!map || !layerControls) return;

      setIsLayerLoading(true);

      // Hide all layers first
      layers.forEach((l: any) => {
        const lId = isHierarchicalLayer(l) ? l.layer_table_name : l.id;
        const lOutlineId = `${lId}-outline`;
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

      try {
        if (selectedLayer === layer.layer_table_name) {
          onToggleLayer?.(null);
          layerControls.removeLegend();
          setSelectedL1("");
          setSelectedL2("");
          setSelectedL3("");
          setSelectedL1Id("");
          setSelectedL2Id("");
          setSelectedL3Id("");
        } else {
          onToggleLayer?.(layer.layer_table_name);

          // Load layer with 3-level hierarchical parameters if available
          const layerParams = {
            l1: selectedL1,
            l2: selectedL2,
            l3: selectedL3,
          };

          await layerControls.loadLayer(layer.layer_table_name, layerParams);
        }
      } finally {
        setIsLayerLoading(false);
      }
    },
    [
      map,
      layerControls,
      layers,
      selectedLayer,
      onToggleLayer,
      selectedL1,
      selectedL2,
      selectedL3,
    ]
  );

  // Handler for L1 selection in 3-level hierarchical layers
  const handleL1Change = useCallback(
    async (l1Value: string, layer?: LayerInfo) => {
      setSelectedL1(l1Value);
      setSelectedL2(""); // Reset L2 when L1 changes
      setSelectedL3(""); // Reset L3 when L1 changes
      setSelectedL2Id(""); // Reset L2 ID
      setSelectedL3Id(""); // Reset L3 ID

      // Find and set the L1 ID - handle different l1_id values
      if (layer && layer.l1_levels) {
        const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === l1Value);
        if (l1Level && l1Level.l1_id) {
          setSelectedL1Id(l1Level.l1_id);
        }
      }

      // Reload layer with new L1 if layer is currently selected
      if (selectedLayer && map && layerControls) {
        setIsLayerLoading(true);
        try {
          const layerParams = {
            l1: l1Value,
            l2: "",
            l3: "",
          };
          await layerControls.loadLayer(selectedLayer, layerParams);
        } finally {
          setIsLayerLoading(false);
        }
      }
    },
    [selectedLayer, map, layerControls]
  );

  // Handler for L2 selection in 3-level hierarchical layers
  const handleL2Change = useCallback(
    async (l2Value: string, layer?: LayerInfo) => {
      setSelectedL2(l2Value);
      setSelectedL3(""); // Reset L3 when L2 changes
      setSelectedL3Id(""); // Reset L3 ID

      // Find and set the L2 ID - handle different l2_id values per l1 level
      if (layer && layer.l1_levels && selectedL1) {
        const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
        if (l1Level && l1Level.l2_levels) {
          const l2Level = l1Level.l2_levels.find(l2 => l2.l2_v_value === l2Value);
          if (l2Level && l2Level.l2_id) {
            setSelectedL2Id(l2Level.l2_id);
          }
        }
      }

      // Reload layer with new L2 if layer is currently selected
      if (selectedLayer && map && layerControls && selectedL1) {
        setIsLayerLoading(true);
        try {
          const layerParams = {
            l1: selectedL1,
            l2: l2Value,
            l3: "",
          };
          await layerControls.loadLayer(selectedLayer, layerParams);
        } finally {
          setIsLayerLoading(false);
        }
      }
    },
    [selectedLayer, map, layerControls, selectedL1]
  );

  // Handler for L3 selection in 3-level hierarchical layers
  const handleL3Change = useCallback(
    async (l3Value: string, layer?: LayerInfo) => {
      setSelectedL3(l3Value);

      // Find and set the L3 ID - handle different l3_id values per l2 level
      if (layer && layer.l1_levels && selectedL1 && selectedL2) {
        const l1Level = layer.l1_levels.find(l1 => l1.l1_v_value === selectedL1);
        if (l1Level && l1Level.l2_levels) {
          const l2Level = l1Level.l2_levels.find(l2 => l2.l2_v_value === selectedL2);
          if (l2Level && l2Level.l3_levels) {
            const l3Level = l2Level.l3_levels.find(l3 => l3.l3_v_value === l3Value);
            if (l3Level && l3Level.l3_id) {
              setSelectedL3Id(l3Level.l3_id);
            }
          }
        }
      }

      // Reload layer with new L3 if layer is currently selected
      if (selectedLayer && map && layerControls && selectedL1 && selectedL2) {
        setIsLayerLoading(true);
        try {
          const layerParams = {
            l1: selectedL1,
            l2: selectedL2,
            l3: l3Value,
          };
          await layerControls.loadLayer(selectedLayer, layerParams);
        } finally {
          setIsLayerLoading(false);
        }
      }
    },
    [selectedLayer, map, layerControls, selectedL1, selectedL2]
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

  // Memoized dropdown panel with support for 3-level hierarchical layers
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
              key={isHierarchicalLayer(layer) ? layer.layer_table_name : layer.id}
              className="transition-all duration-200"
              style={{
                borderBottom:
                  index < layers.length - 1 ? "1px solid #DDDDDD" : "none",
                paddingBottom: "2px",
                margin: "2px 0",
              }}
            >
              {isHierarchicalLayer(layer) && (
                <HierarchicalLayerButton
                  layer={layer}
                  isSelected={selectedLayer === layer.layer_table_name}
                  isLoading={isLayerLoading}
                  onToggle={handleHierarchicalLayerToggle}
                  selectedL1={selectedL1}
                  selectedL2={selectedL2}
                  selectedL3={selectedL3}
                  onL1Change={handleL1Change}
                  onL2Change={handleL2Change}
                  onL3Change={handleL3Change}
                />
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
    handleHierarchicalLayerToggle,
    selectedL1,
    selectedL2,
    selectedL3,
    handleL1Change,
    handleL2Change,
    handleL3Change,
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
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${isFiltersLoading ? "opacity-80 cursor-wait" : ""
                    } ${activeFilters.hasActive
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
          </div>

          <div className="flex items-center gap-2">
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
              className={`hidden md:block py-3 px-2 rounded-full text-[#1677FF] font-inter font-medium text-[14px] leading-[1] text-center transition-colors duration-200 ease-in-out hover:text-blue-700 hover:font-semibold focus:outline-none ${isFiltersLoading ? "cursor-wait" : ""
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
                className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${!mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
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
                    height={window.innerWidth < 768 ? "12" : "16"}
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