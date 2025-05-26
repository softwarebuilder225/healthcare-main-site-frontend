"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { ChevronDown, Filter, Search } from "lucide-react";
import { createPortal } from "react-dom";
import { getGeocoder, MAP_READY_EVENT } from "@/app/(site)/sites/Mapbox/service";
import { addGeocoderStyles } from "@/app/(site)/sites/Mapbox/geoCoderStyle";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const FilterMenu = () => {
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

              // Also style any dynamically added suggestion items
              const itemObserver = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                  if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node: any) => {
                      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'LI') {
                        Object.assign(node.style, {
                          padding: "8px 12px",
                          cursor: "pointer",
                          borderRadius: "4px",
                          transition: "background-color 0.2s ease"
                        });

                        node.addEventListener('mouseenter', () => {
                          node.style.backgroundColor = "#f3f4f6";
                        });

                        node.addEventListener('mouseleave', () => {
                          node.style.backgroundColor = "transparent";
                        });
                      }
                    });
                  }
                });
              });

              itemObserver.observe(suggestionsElement, { 
                childList: true, 
                subtree: true 
              });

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

              // Clean up event listeners when suggestions are removed
              const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                  if (mutation.type === 'childList') {
                    // If suggestions element is removed from DOM, clean up
                    if (!document.contains(suggestionsElement)) {
                      window.removeEventListener('resize', updatePosition);
                      window.removeEventListener('scroll', updatePosition);
                      observer.disconnect();
                    }
                  }
                });
              });

              observer.observe(document.body, { childList: true, subtree: true });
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

  const layerOptions = [
    { id: "2015-2019-acs-counties", label: "US States Provinces" },
    { id: "2016-2020-county-cancer-profile", label: "2016 - 2020 county cancer profile" },
    { id: "world-bank-indicators", label: "2023 World bank indicators" },
    { id: "cbsa-demographic", label: "2015 - 2019 US CBSA Level Demographic" },
    { id: "nvss-mortality-2021", label: "2021 NVSS Mortality" },
    { id: "nvss-mortality-2022", label: "2022 NVSS Mortality" }
  ];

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
            {/* Filters Button */}
            <button
              onClick={toggleFilters}
              className="flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors"
              style={{
                height: "40px",
                paddingLeft: "12px",
                paddingRight: "12px",
                border: "1px solid #DDDDDD",
                gap: "8px"
              }}
            >
              <Filter size={16} color="#4B679F" />
              <span style={{ 
                fontWeight: 400, 
                fontSize: "14px", 
                color: "#4B679F" 
              }}>
                Filters
              </span>
            </button>

            {/* Map Layers Dropdown */}
            <div ref={dataLayersDropdownRef} className="relative">
              <button
                onClick={toggleDataLayers}
                className="flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors"
                style={{
                  height: "40px",
                  paddingLeft: "12px",
                  paddingRight: "12px",
                  border: `1px solid ${activeMapLayer ? "#4B679F" : "#DDDDDD"}`,
                  gap: "8px"
                }}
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

              {/* Map Layers Panel */}
              {isDataLayersOpen && isMounted && createPortal(
                <div 
                  className="fixed bg-white map-layers-dropdown-panel"
                  style={{
                    width: "207px",
                    top: dataLayersDropdownRef.current ? 
                      dataLayersDropdownRef.current.getBoundingClientRect().bottom + 8 : 0,
                    left: dataLayersDropdownRef.current ? 
                      dataLayersDropdownRef.current.getBoundingClientRect().left : 0,
                    borderRadius: "16px",
                    boxShadow: "0px 1px 2px 0px #0000000F, 0px 1px 3px 0px #0000001A",
                    border: "1px solid #DDDDDD",
                    padding: "16px 8px",
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                    fontSize: "14px",
                    lineHeight: "18px",
                    letterSpacing: "0%",
                    overflow: "hidden",
                    zIndex: 1000
                  }}
                >
                  <div className="flex flex-col h-full" style={{ gap: "12px" }}>
                    {layerOptions.map((layer, index) => (
                      <div key={layer.id}>
                        <label 
                          className="flex items-center cursor-pointer w-full"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleLayerSelection(layer.id);
                          }}
                        >
                          <div className="flex items-center w-full">
                            <div 
                              className="flex items-center justify-center mr-3"
                              style={{
                                width: "16px",
                                height: "16px",
                                borderRadius: "50%",
                                border: `2px solid ${activeMapLayer === layer.id ? "#4B679F" : "#CCCCCC"}`,
                                backgroundColor: activeMapLayer === layer.id ? "#4B679F" : "transparent",
                                flexShrink: 0,
                                transition: "all 0.2s ease"
                              }}
                            >
                              {activeMapLayer === layer.id && (
                                <div 
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    backgroundColor: "white"
                                  }}
                                />
                              )}
                            </div>
                            <span 
                              style={{ 
                                color: activeMapLayer === layer.id ? "#4B679F" : "#666666",
                                fontFamily: "Inter, sans-serif",
                                fontWeight: activeMapLayer === layer.id ? 500 : 400,
                                fontSize: "14px",
                                lineHeight: "18px",
                                letterSpacing: "0%",
                                transition: "all 0.2s ease"
                              }}
                            >
                              {layer.label}
                            </span>
                          </div>
                        </label>
                        
                        {index < layerOptions.length - 1 && (
                          <div 
                            className="w-full"
                            style={{
                              height: "1px",
                              backgroundColor: "#EEEEEE",
                              marginTop: "12px"
                            }}
                          />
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
    </div>
  );
};

export default FilterMenu;