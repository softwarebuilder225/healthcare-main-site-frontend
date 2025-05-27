"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { ChevronDown, Filter, Search } from "lucide-react";
import { createPortal } from "react-dom";
import { getGeocoder, MAP_READY_EVENT } from "@/app/(site)/sites/Mapbox/service";
import { addGeocoderStyles } from "@/app/(site)/sites/Mapbox/geoCoderStyle";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import Select from "react-select";

// Define interface for select options
interface SelectOption {
  value: string;
  label: string;
}

// Define Layer interface 
interface Layer {
  id: string;
  name: string;
}

interface FilterMenuProps {
  // Map-related props
  mapLoaded?: boolean;
  map?: any;
  layers?: Layer[];
  selectedLayer?: string | null;
  onToggleLayer?: (layerId: string | null) => void;
  cancerTypes?: string[];
  selectedCancerType?: string;
  setSelectedCancerType?: (type: string) => void;
  layerControls?: any;
  filterMetadata?: any;
  isFiltersLoading?: boolean;
}

const CANCER_TYPES = [
  "Breast", "Bladder", "Brain", "Cervix", "Childhood", "Colon",
  "Esophagus", "Kidney", "Leukemia", "Liver", "Lung", "Skin",
  "Oral", "Ovary", "Pancreas", "Prostate", "Stomach", "Thyroid", "Uterus",
];

const FilterMenu = ({
  mapLoaded = false,
  map,
  layers = [],
  selectedLayer,
  onToggleLayer,
  cancerTypes = CANCER_TYPES,
  selectedCancerType = CANCER_TYPES[0],
  setSelectedCancerType,
  layerControls,
  filterMetadata,
  isFiltersLoading = false
}: FilterMenuProps) => {
  // State to track filter panel visibility
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);

  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // State to track active layers (can be null for none selected)
  const [activeMapLayer, setActiveMapLayer] = useState<string | null>("2015-2019-acs-counties");
  const [currentView, setCurrentView] = useState<'map' | 'list'>('map'); // Track current view
  const [isMounted, setIsMounted] = useState(false);
  const [geocoderInitialized, setGeocoderInitialized] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [containerKey, setContainerKey] = useState(0); // Force re-render when needed

  // Store geocoder instance to properly clean it up
  const geocoderRef = useRef<any>(null);
  const initializationAttemptRef = useRef(false);
  const portalContainerRef = useRef<HTMLDivElement | null>(null);

  // Filter states from ControlPanel
  const [isLayerLoading, setIsLayerLoading] = useState(false);
  const [locationValue, setLocationValue] = useState("");
  const [condition, setCondition] = useState("");
  const [sponsor, setSponsor] = useState("");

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

  // Add global styles for geocoder
  useEffect(() => {
    addGeocoderStyles();
  }, []);

  // Listen for map ready event
  useEffect(() => {
    const handleMapReady = () => {
      setMapReady(true);
      // Reset initialization state to trigger re-initialization
      setGeocoderInitialized(false);
      initializationAttemptRef.current = false;
    };

    window.addEventListener(MAP_READY_EVENT, handleMapReady);

    return () => {
      window.removeEventListener(MAP_READY_EVENT, handleMapReady);
    };
  }, []);

  // Handle toggle between map and list views
  const handleToggleView = (view: 'map' | 'list') => {
    setCurrentView(view); // Update local state
    window.dispatchEvent(new CustomEvent('toggle-map-list-view', {
      detail: { view }
    }));
  };

  // Handle filter toggle
  const toggleFilters = () => {
    // Don't toggle if loading
    if (isFiltersLoading) return;

    setIsFiltersOpen(!isFiltersOpen);
    setIsDataLayersOpen(false); // Close other dropdown
  };

  // Handle data layers toggle
  const toggleDataLayers = () => {
    setIsDataLayersOpen(!isDataLayersOpen);
    setIsFiltersOpen(false); // Close other dropdown
  };

  // Update the handleLayerSelection function to support toggle behavior
  const handleLayerSelection = (layerId: string) => {
    let newActiveLayer: string | null;

    if (activeMapLayer === layerId) {
      // If clicking the same layer, unselect it
      newActiveLayer = null;
    } else {
      // If clicking a different layer, select it
      newActiveLayer = layerId;
    }

    setActiveMapLayer(newActiveLayer);

    // Dispatch the toggle-layer event with the new state
    window.dispatchEvent(new CustomEvent('toggle-layer', {
      detail: {
        layerId: layerId,
        isActive: newActiveLayer === layerId
      }
    }));
  };

  // ControlPanel layer toggle functionality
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
          `Error change cancer layer visibility: ${error instanceof Error ? error.message : "Unknown error"}`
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

  // Update condition and sponsor from filter metadata when it changes
  useEffect(() => {
    if (filterMetadata) {
      // Update condition if it exists in applied filters
      if (filterMetadata?.conditions && filterMetadata?.conditions?.length > 0) {
        setCondition(filterMetadata.conditions[0]);
      }

      // Update sponsor if it exists in applied filters
      if (filterMetadata?.sponsors && filterMetadata?.sponsors.length > 0) {
        setSponsor(filterMetadata.sponsors[0]);
      }
    }
  }, [filterMetadata]);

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

  // Helper function to check if there are active filters
  const hasActiveFilters = () => {
    return condition.trim() !== "" || sponsor.trim() !== "" || locationValue.trim() !== "";
  };

  // Helper function to get the number of active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (condition.trim() !== "") count++;
    if (sponsor.trim() !== "") count++;
    if (locationValue.trim() !== "") count++;
    return count;
  };

  // Simplified cleanup function
  const cleanupGeocoder = useCallback(() => {
    try {
      if (geocoderRef.current) {
        // Remove event listeners
        try {
          geocoderRef.current.off('result');
          geocoderRef.current.off('clear');
          geocoderRef.current.off('error');
        } catch (e) {
          // Ignore cleanup errors
        }
        geocoderRef.current = null;
      }

      // Clean up the container
      if (searchContainerRef.current) {
        while (searchContainerRef.current.firstChild) {
          searchContainerRef.current.removeChild(searchContainerRef.current.firstChild);
        }
      }

      // Clean up portal container
      if (portalContainerRef.current && portalContainerRef.current.parentNode) {
        portalContainerRef.current.parentNode.removeChild(portalContainerRef.current);
        portalContainerRef.current = null;
      }

      // Force container recreation by incrementing key
      setContainerKey(prev => prev + 1);
      setGeocoderInitialized(false);
      initializationAttemptRef.current = false;
    } catch (error) {
      console.warn('Geocoder cleanup warning:', error);
    }
  }, []);

  // Enhanced Geocoder initialization function with portal for suggestions
  const initializeGeocoder = useCallback(() => {
    // Prevent multiple simultaneous initialization attempts
    if (initializationAttemptRef.current || geocoderInitialized || !searchContainerRef.current) {
      return;
    }

    initializationAttemptRef.current = true;

    const geocoder = getGeocoder();
    const mapInstance = (window as any)._mapboxInstance;

    if (!geocoder || !mapInstance) {
      initializationAttemptRef.current = false;
      if (!geocoder) console.warn("Geocoder not available yet");
      if (!mapInstance) console.warn("Map instance not available yet");
      return;
    }

    try {
      // Clean up any existing geocoder
      if (geocoderRef.current) {
        cleanupGeocoder();
        // Wait a bit before reinitializing
        setTimeout(() => initializeGeocoder(), 100);
        return;
      }

      // Create a new container element to avoid React conflicts
      const container = searchContainerRef.current;
      if (!container) {
        initializationAttemptRef.current = false;
        return;
      }

      // Create the geocoder element
      const geocoderElement = geocoder.onAdd(mapInstance);
      if (!geocoderElement) {
        throw new Error('Failed to create geocoder element');
      }

      // Append to container
      container.appendChild(geocoderElement);

      // Store reference for cleanup
      geocoderRef.current = geocoder;

      // Style the geocoder
      const geocoderContainer = container.querySelector(".mapboxgl-ctrl-geocoder") as HTMLElement;

      if (geocoderContainer) {
        // Apply basic styles
        Object.assign(geocoderContainer.style, {
          width: "100%",
          height: "40px",
          border: "1px solid #DDDDDD",
          borderRadius: "20px",
          backgroundColor: "white",
          boxShadow: "none",
          fontFamily: "inherit",
          fontSize: "14px",
          fontWeight: "400",
          position: "relative"
        });

        // Style the input field
        const inputElement = geocoderContainer.querySelector(".mapboxgl-ctrl-geocoder--input") as HTMLInputElement;

        if (inputElement) {
          inputElement.placeholder = "Search by Location";
          Object.assign(inputElement.style, {
            height: "100%",
            paddingLeft: "16px",
            paddingRight: "48px",
            border: "none",
            borderRadius: "20px",
            fontSize: "14px",
            fontWeight: "400",
            color: "#8FA0C1",
            backgroundColor: "transparent",
            outline: "none"
          });

          // Add focus event listeners
          const handleFocus = () => {
            if (geocoderContainer) {
              geocoderContainer.style.outline = "1px solid #4B679F";
              geocoderContainer.style.outlineOffset = "0px";
            }
          };

          const handleBlur = () => {
            if (geocoderContainer) {
              geocoderContainer.style.outline = "none";
            }
          };

          inputElement.addEventListener('focus', handleFocus);
          inputElement.addEventListener('blur', handleBlur);
        }

        // Hide default icons
        const iconElement = geocoderContainer.querySelector(".mapboxgl-ctrl-geocoder--icon") as HTMLElement;
        if (iconElement) {
          iconElement.style.display = "none";
        }

        const pinElement = geocoderContainer.querySelector(".mapboxgl-ctrl-geocoder--pin-right") as HTMLElement;
        if (pinElement) {
          pinElement.style.display = "none";
        }

        // Handle suggestions with portal - SIMPLIFIED APPROACH
        const handleSuggestionsPortal = () => {
          const suggestionsElement = geocoderContainer.querySelector(".suggestions") as HTMLElement;

          if (suggestionsElement && !suggestionsElement.hasAttribute('data-portaled')) {
            // Mark as portaled to avoid re-processing
            suggestionsElement.setAttribute('data-portaled', 'true');

            // Create portal container if it doesn't exist
            if (!portalContainerRef.current) {
              portalContainerRef.current = document.createElement('div');
              portalContainerRef.current.className = 'geocoder-suggestions-portal';
              document.body.appendChild(portalContainerRef.current);
            }

            // Get input position for portal positioning
            if (inputElement) {
              const inputRect = inputElement.getBoundingClientRect();

              // Style the suggestions for the portal
              Object.assign(suggestionsElement.style, {
                position: 'fixed',
                top: `${135}px`,
                left: `${inputRect.left}px`,
                width: `${inputRect.width}px`,
                zIndex: "1000",
                borderRadius: "16px",
                border: "1px solid #E5E7EB",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                backgroundColor: "white"
              });

              // Add hover styles to suggestion items
              const suggestionItems = suggestionsElement.querySelectorAll('li');
              suggestionItems.forEach((item: any) => {
                Object.assign(item.style, {
                  padding: "8px 12px",
                  cursor: "pointer",
                  borderRadius: "4px",
                  transition: "background-color 0.2s ease"
                });

                // Add hover event listeners
                item.addEventListener('mouseenter', () => {
                  item.style.backgroundColor = "#f3f4f6";
                });

                item.addEventListener('mouseleave', () => {
                  item.style.backgroundColor = "transparent";
                });
              });

              // Move suggestions to portal
              portalContainerRef.current.appendChild(suggestionsElement);

              // Update position on window resize
              const updatePosition = () => {
                if (inputElement && suggestionsElement) {
                  const updatedRect = inputElement.getBoundingClientRect();
                  Object.assign(suggestionsElement.style, {
                    top: `${updatedRect.bottom + 4}px`,
                    left: `${updatedRect.left}px`,
                    width: `${updatedRect.width}px`,
                  });
                }
              };

              window.addEventListener('resize', updatePosition);
              window.addEventListener('scroll', updatePosition);
            }
          }
        };

        // Monitor for suggestions appearing
        const observer = new MutationObserver(() => {
          handleSuggestionsPortal();
        });

        observer.observe(geocoderContainer, {
          childList: true,
          subtree: true
        });

        // Also check immediately in case suggestions are already there
        setTimeout(handleSuggestionsPortal, 0);
      }

      // Add event listeners
      geocoder.on("result", (e: any) => {
        if (mapInstance && e.result && e.result.center) {
          mapInstance.flyTo({
            center: e.result.center,
            zoom: 12,
            padding: { top: 50, bottom: 50, left: 50, right: 50 }
          });
        }
      });

      geocoder.on("clear", () => {
        console.log("Geocoder cleared");
      });

      geocoder.on("error", (error: any) => {
        console.error("Geocoder error:", error);
      });

      setGeocoderInitialized(true);
      console.log("Geocoder initialized successfully in FilterMenu");

    } catch (error) {
      console.error("Error initializing geocoder:", error);
      cleanupGeocoder();
    } finally {
      initializationAttemptRef.current = false;
    }
  }, [geocoderInitialized, cleanupGeocoder]);

  // Ref for search container
  const searchContainerRefCallback = useCallback((node: HTMLDivElement | null) => {
    if (searchContainerRef.current !== node) {
      searchContainerRef.current = node;
      if (node && mapReady && !geocoderInitialized) {
        // Delay initialization to ensure React has finished rendering
        setTimeout(initializeGeocoder, 100);
      }
    }
  }, [mapReady, geocoderInitialized, initializeGeocoder]);

  // Set up client-side rendering
  useEffect(() => {
    setIsMounted(true);
    return () => {
      setIsMounted(false);
      cleanupGeocoder();
    };
  }, [cleanupGeocoder]);

  // Initialize geocoder when conditions are met
  useEffect(() => {
    if (isMounted && mapReady && !geocoderInitialized && searchContainerRef.current) {
      const timeoutId = setTimeout(initializeGeocoder, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [isMounted, mapReady, geocoderInitialized, initializeGeocoder]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupGeocoder();
    };
  }, [cleanupGeocoder]);

  // Listen for layer changes from outside
  useEffect(() => {
    const handleLayerChange = (event: any) => {
      if (event.detail?.layerId !== undefined) {
        if (event.detail?.isActive === false) {
          setActiveMapLayer(null);
        } else {
          setActiveMapLayer(event.detail.layerId);
        }
      }
    };

    const handleLayerLoaded = (event: any) => {
      if (event.detail?.layerId) {
        setActiveMapLayer(event.detail.layerId);
        console.log(`Layer ${event.detail.layerId} loaded successfully`);
      }
    };

    const handleLayerToggled = (event: any) => {
      if (event.detail?.layerId) {
        if (event.detail?.visible === false) {
          setActiveMapLayer(null);
        } else {
          setActiveMapLayer(event.detail.layerId);
        }
      }
    };

    // Listen for external view changes to keep local state in sync
    const handleExternalViewChange = (event: any) => {
      if (event.detail?.view) {
        setCurrentView(event.detail.view);
      }
    };

    window.addEventListener('layer-changed', handleLayerChange);
    window.addEventListener('layer-loaded', handleLayerLoaded);
    window.addEventListener('layer-toggled', handleLayerToggled);
    window.addEventListener('external-view-change', handleExternalViewChange);

    return () => {
      window.removeEventListener('layer-changed', handleLayerChange);
      window.removeEventListener('layer-loaded', handleLayerLoaded);
      window.removeEventListener('layer-toggled', handleLayerToggled);
      window.removeEventListener('external-view-change', handleExternalViewChange);
    };
  }, []);

  // Set up click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dataLayersDropdownRef.current &&
        !dataLayersDropdownRef.current.contains(event.target as Node)
      ) {
        const dropdownPanel = document.querySelector('.map-layers-dropdown-panel');
        if (dropdownPanel && !dropdownPanel.contains(event.target as Node)) {
          setIsDataLayersOpen(false);
        }
      }

      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFiltersOpen(false);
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
      className="w-full md:h-[72px] h-[64px]"
      style={{
        backgroundColor: "#FAFAFA",
      }}
    >
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left side - Filters and Map Layers */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Filters Button with Enhanced Functionality */}
            <div ref={filterDropdownRef} className="relative">
              <button
                onClick={isFiltersLoading ? undefined : toggleFilters}
                disabled={isFiltersLoading}
                className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${isFiltersLoading ? "opacity-80 cursor-wait" : ""
                  } ${hasActiveFilters() ? "border-blue-500" : "border-gray-300"}`}
                style={{
                  height: "40px",
                  paddingLeft: "12px",
                  paddingRight: "12px",
                  border: `1px solid ${hasActiveFilters() ? "#4B679F" : "#DDDDDD"}`,
                  gap: "8px"
                }}
              >
                {isFiltersLoading ? (
                  <svg
                    className="animate-spin h-4 w-4 text-blue-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <Filter size={16} color={hasActiveFilters() ? "#4B679F" : "#4B679F"} />
                )}
                <span style={{
                  fontWeight: 400,
                  fontSize: "14px",
                  color: "#4B679F"
                }}>
                  {isFiltersLoading ? "Filtering..." : "Filters"}
                  {hasActiveFilters() && !isFiltersLoading && (
                    <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-blue-500 rounded-full">
                      {getActiveFiltersCount()}
                    </span>
                  )}
                </span>
              </button>

              {/* Enhanced Filters Panel */}
              {isFiltersOpen && isMounted && createPortal(
                <div
                  className="fixed bg-white"
                  style={{
                    width: "256px",
                    top: filterDropdownRef.current ?
                      filterDropdownRef.current.getBoundingClientRect().bottom + 8 : 0,
                    left: filterDropdownRef.current ?
                      filterDropdownRef.current.getBoundingClientRect().left : 0,
                    borderRadius: "16px",
                    boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
                    border: "1px solid #DDDDDD",
                    padding: "12px",
                    fontFamily: "Inter, sans-serif",
                    overflow: "hidden",
                    zIndex: 1000
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-700 px-2">
                      Search Filters
                    </h4>
                    {hasActiveFilters() && (
                      <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded-full">
                        {getActiveFiltersCount()} active
                      </span>
                    )}
                  </div>

                  {/* Condition Input */}
                  <div className="mb-3">
                    <label className="block text-xs text-gray-600 mb-1 px-2">
                      Medical Condition
                    </label>
                    <input
                      type="text"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      placeholder="e.g. Breast Cancer, Diabetes"
                      className="w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>

                  {/* Sponsor Input */}
                  <div className="mb-4">
                    <label className="block text-xs text-gray-600 mb-1 px-2">
                      Sponsor
                    </label>
                    <input
                      type="text"
                      value={sponsor}
                      onChange={(e) => setSponsor(e.target.value)}
                      placeholder="e.g. Pfizer, NIH"
                      className="w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>

                  {/* Filter Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={clearFilter}
                      className="py-2 px-4 rounded-[10px] text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 transition-colors duration-300"
                      disabled={isFiltersLoading}
                      style={{
                        width: '110px',
                        height: '38px'
                      }}
                    >
                      Clear Filter
                    </button>
                    <button
                      onClick={applyFilter}
                      disabled={isFiltersLoading}
                      className="py-2 px-4 border border-transparent rounded-[10px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-300"
                      style={{
                        width: '110px',
                        height: '38px'
                      }}
                    >
                      <div className="flex items-center justify-center gap-2 w-full">
                        {isFiltersLoading && (
                          <svg className="animate-spin h-4 w-4 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        )}
                        <span className="truncate">{isFiltersLoading ? "Applying..." : "Apply Filter"}</span>
                      </div>
                    </button>
                  </div>
                </div>,
                document.body
              )}
            </div>

            {/* Enhanced Map Layers Dropdown */}
            <div ref={dataLayersDropdownRef} className="relative">
              <button
                onClick={toggleDataLayers}
                className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${!mapLoaded || isLayerLoading ? "opacity-75 cursor-wait" : ""
                  } ${selectedLayer ? "border-blue-500" : "border-gray-300"}`}
                style={{
                  height: "40px",
                  paddingLeft: "12px",
                  paddingRight: "12px",
                  border: `1px solid ${selectedLayer ? "#4B679F" : "#DDDDDD"}`,
                  gap: "8px"
                }}
                disabled={!mapLoaded || isLayerLoading}
              >
                <span style={{
                  fontWeight: 400,
                  fontSize: "14px",
                  color: "#4B679F"
                }}>
                  Map Layers
                </span>
                <ChevronDown size={16} color="#4B679F" />
              </button>

              {/* Enhanced Map Layers Panel */}
              {isDataLayersOpen && isMounted && createPortal(
                <div
                  className="fixed bg-white map-layers-dropdown-panel"
                  style={{
                    width: "280px",
                    top: dataLayersDropdownRef.current ?
                      dataLayersDropdownRef.current.getBoundingClientRect().bottom + 8 : 0,
                    left: dataLayersDropdownRef.current ?
                      dataLayersDropdownRef.current.getBoundingClientRect().left : 0,
                    borderRadius: "16px",
                    boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
                    border: "1px solid #DDDDDD",
                    padding: "16px 8px",
                    fontFamily: "Inter, sans-serif",
                    overflow: "hidden",
                    zIndex: 1000
                  }}
                >
                  {/* Map Layers Section */}
                  <div className="space-y-0">
                    {layers.map((layer, index) => (
                      <div
                        key={index}
                        className={`transition-all duration-200 ${selectedLayer === layer.id ? "bg-blue-50" : ""
                          }`}
                        style={{
                          borderBottom: index < layers.length - 1 ? "1px solid #DDDDDD" : "none",
                          paddingBottom: "2px",
                          margin: "2px 0"
                        }}
                      >
                        <button
                          onClick={() => handleLayerToggle(layer)}
                          className={`flex items-center w-full text-left transition-colors duration-200 ${isLayerLoading ? "opacity-60 cursor-wait" : ""
                            } ${selectedLayer === layer.id ? "" : "hover:bg-gray-50"}`}
                          disabled={isLayerLoading}
                          style={{
                            height: "auto",
                            padding: "12px 8px",
                            // Remove borderRadius from the button as well
                            borderRadius: "8px",
                            width: "100%"
                          }}
                        >
                          <div className="flex items-start gap-2 w-full">
                            <div className="flex items-center justify-center relative">
                              <div
                                className={`flex items-center justify-center transition-colors ${selectedLayer === layer.id
                                    ? "border-blue-500 bg-white"
                                    : "border-gray-300"
                                  }`}
                                style={{
                                  width: "18px",
                                  height: "18px",
                                  borderRadius: "50%",
                                  border: selectedLayer === layer.id ? "2px solid #133882" : "2px solid #D1D5DB",
                                  flexShrink: 0
                                }}
                              >
                                {selectedLayer === layer.id && (
                                  <div className="rounded-full bg-[#133882]" style={{ width: "8px", height: "8px" }}></div>
                                )}
                              </div>
                            </div>
                            <span
                              className={`${selectedLayer === layer.id ? "text-[#133882]" : "text-gray-700"}`}
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 400,
                                fontSize: "14px",
                                lineHeight: "18px"
                              }}
                            >
                              {layer.name}
                            </span>
                          </div>
                        </button>

                        {/* Cancer type select remains unchanged */}
                        {selectedLayer === layer.id &&
                          selectedLayer === "2016-2020-county-cancer-profile" && (
                            <div className="pb-2 mx-8">
                              <label className="block text-xs font-medium text-gray-600 mb-2">
                                Cancer Type
                              </label>
                              <Select
                                value={selectedCancerOption}
                                onChange={handleChangeCancerType}
                                options={cancerTypeOptions}
                                placeholder="Select cancer type"
                                styles={selectStyles}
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
                </div>,
                document.body
              )}
            </div>
          </div>

          {/* Right side - Search Bar and Map/List Toggle */}
          <div className="flex items-center gap-4">
            {/* Enhanced Search Bar - Using Geocoder with portal for suggestions */}
            <div className="hidden md:block relative" style={{ width: "244px" }}>
              <div
                key={containerKey} // Force re-render when needed
                ref={searchContainerRefCallback}
                className="geocoder-search-container relative"
                style={{ width: "100%", height: "40px" }}
              >
                {/* Fallback input while geocoder loads */}
                {!geocoderInitialized && (
                  <>
                    <input
                      type="text"
                      placeholder="Search by Location"
                      className="w-full bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      style={{
                        height: "40px",
                        paddingLeft: "16px",
                        paddingRight: "48px",
                        border: "1px solid #DDDDDD",
                        fontWeight: 400,
                        fontSize: "14px",
                        color: "#8FA0C1"
                      }}
                      disabled
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                      <Search size={16} color="#8FA0C1" />
                    </div>
                  </>
                )}
              </div>

              {/* Custom search icon overlay for geocoder */}
              {geocoderInitialized && (
                <div
                  className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none"
                  style={{ zIndex: 10 }}
                >
                  <Search size={16} color="#8FA0C1" />
                </div>
              )}
            </div>

            {/* Map/List Toggle */}
            <div
              className="flex bg-white rounded-full overflow-hidden"
              style={{
                height: "40px",
                width: "133px",
                border: "1px solid #DDDDDD",
                padding: "4px 2px"
              }}
            >
              <button
                className="flex-1 flex items-center justify-center rounded-full transition-colors"
                style={{
                  height: "100%",
                  fontWeight: 500,
                  fontSize: "14px",
                  color: currentView === 'map' ? "#0E82FF" : "#4B679F",
                  backgroundColor: currentView === 'map' ? "rgba(14, 130, 255, 0.08)" : "transparent"
                }}
                onClick={() => handleToggleView('map')}
              >
                Map
              </button>
              <div
                style={{
                  width: "1px",
                  height: "24px",
                  backgroundColor: "#DDDDDD",
                  alignSelf: "center"
                }}
              ></div>
              <button
                className="flex-1 flex items-center justify-center rounded-full transition-colors hover:bg-gray-50"
                style={{
                  height: "100%",
                  fontWeight: 500,
                  fontSize: "14px",
                  color: currentView === 'list' ? "#0E82FF" : "#4B679F",
                  backgroundColor: currentView === 'list' ? "rgba(14, 130, 255, 0.08)" : "transparent"
                }}
                onClick={() => handleToggleView('list')}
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
            <span className="text-sm font-medium text-gray-700">Loading layer...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterMenu;