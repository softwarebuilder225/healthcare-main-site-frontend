import { Feature } from "@/types/sites/site-finder";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MutableRefObject } from "react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import {
  Heart,
  X,
  MapPin,
  Users,
  ChevronLeft,
  ChevronRight,
  UserSearch,
  HeartHandshake,
  ReceiptText,
} from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

import { showSuccessToast } from "@/components/ui/Toast";

// Utility function to render lucide-react icons to HTML strings
const renderIcon = (IconComponent: any, props: any = {}) => {
  const iconProps = {
    size: 16,
    strokeWidth: 2,
    ...props,
  };

  const iconElement = createElement(IconComponent, iconProps);
  return renderToStaticMarkup(iconElement);
};

// Consolidated global state management using closures
const createMapState = () => {
  let isPinned = false;
  let pinnedFeatureId: string | number | null = null;
  let popup: mapboxgl.Popup | null = null;
  let currentHighlightedId: string | number | undefined = undefined;
  let isHighlightFromList: boolean = false; // Track if highlight is from list panel
  let highlightedSiteId: string | number | undefined = undefined; // Store highlighted site ID for property-based highlighting
  let originalScrollZoomHandler: ((e: WheelEvent) => void) | null = null;
  let currentAbortController: AbortController | null = null;
  let currentMapInstance: mapboxgl.Map | null = null;
  let pendingTileRequests = new Set<string>();

  // Favorites cache
  const favorites = new Map<string, boolean>();

  const resetPinned = () => {
    isPinned = false;
    pinnedFeatureId = null;
    if (typeof window !== "undefined" && window._mapboxInstance) {
      enableMapZoom(window._mapboxInstance);
    }
  };

  const disableMapZoom = (map: mapboxgl.Map) => {
    if (!map) return;

    if (!originalScrollZoomHandler) {
      const mapAny = map as any;
      originalScrollZoomHandler = mapAny._onScrollZoom;
      mapAny._onScrollZoom = () => { };
    }

    [
      "dragRotate",
      "dragPan",
      "doubleClickZoom",
      "touchZoomRotate",
      "scrollZoom",
    ].forEach((handler) => {
      (map as any)[handler].disable();
    });

    map.getContainer().classList.add("zoom-disabled");
  };

  const enableMapZoom = (map: mapboxgl.Map) => {
    if (!map) return;

    if (originalScrollZoomHandler) {
      const mapAny = map as any;
      mapAny._onScrollZoom = originalScrollZoomHandler;
      originalScrollZoomHandler = null;
    }

    [
      "dragRotate",
      "dragPan",
      "doubleClickZoom",
      "touchZoomRotate",
      "scrollZoom",
    ].forEach((handler) => {
      (map as any)[handler].enable();
    });

    map.getContainer().classList.remove("zoom-disabled");
  };

  // Request cancellation methods
  const cancelAllRequests = () => {
    if (currentAbortController) {
      currentAbortController.abort();
      currentAbortController = null;
    }
    pendingTileRequests.clear();
  };

  const createNewAbortController = () => {
    cancelAllRequests();
    currentAbortController = new AbortController();
    return currentAbortController;
  };

  const cancelTileRequests = () => {
    if (currentMapInstance) {
      try {
        // Force remove all sources and layers to cancel pending requests
        const style = currentMapInstance.getStyle();
        if (style?.sources) {
          Object.keys(style.sources).forEach((sourceId) => {
            try {
              if (
                sourceId.includes("base_layer") ||
                sourceId.includes("tile")
              ) {
                // Remove layers using this source first
                if (style.layers) {
                  style.layers.forEach((layer) => {
                    if (
                      layer.source === sourceId &&
                      currentMapInstance?.getLayer(layer.id)
                    ) {
                      currentMapInstance.removeLayer(layer.id);
                    }
                  });
                }
                // Then remove the source
                if (currentMapInstance?.getSource(sourceId)) {
                  currentMapInstance.removeSource(sourceId);
                }
              }
            } catch (error) {
              console.warn(`Error removing source ${sourceId}:`, error);
            }
          });
        }
      } catch (error) {
        console.warn("Error canceling tile requests:", error);
      }
    }
    cancelAllRequests();
  };

  const setMapInstance = (map: mapboxgl.Map | null) => {
    currentMapInstance = map;
  };

  const setFavorite = (siteId: string, isFavorite: boolean) => {
    favorites.set(siteId, isFavorite);
    saveFavoritesToStorage();
  };

  const isFavorite = (siteId: string): boolean | undefined => {
    return favorites.get(siteId);
  };

  const getAllFavorites = (): Record<string, boolean> => {
    const result: Record<string, boolean> = {};
    favorites.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  };

  const saveFavoritesToStorage = () => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        "client-favorites-cache",
        JSON.stringify(getAllFavorites())
      );
    } catch (e) {
      console.warn("Error saving favorites to localStorage:", e);
    }
  };

  const initFavorites = () => {
    if (typeof window === "undefined") return;
    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        Object.entries(parsed).forEach(([key, value]) => {
          favorites.set(key, value === true);
        });
      }
    } catch (e) {
      console.warn("Error loading favorites from localStorage:", e);
    }
  };

  return {
    // Getters
    getIsPinned: () => isPinned,
    getPinnedFeatureId: () => pinnedFeatureId,
    getPopup: () => popup,
    getCurrentHighlightedId: () => currentHighlightedId,
    getIsHighlightFromList: () => isHighlightFromList,
    getHighlightedSiteId: () => highlightedSiteId,
    getCurrentAbortController: () => currentAbortController,

    // Setters
    setIsPinned: (value: boolean) => {
      isPinned = value;
    },
    setPinnedFeatureId: (value: string | number | null) => {
      pinnedFeatureId = value;
    },
    setPopup: (value: mapboxgl.Popup | null) => {
      popup = value;
    },
    setCurrentHighlightedId: (value: string | number | undefined) => {
      currentHighlightedId = value;
    },
    setIsHighlightFromList: (value: boolean) => {
      isHighlightFromList = value;
    },
    setHighlightedSiteId: (value: string | number | undefined) => {
      highlightedSiteId = value;
    },
    setMapInstance,

    // Methods
    resetPinned,
    disableMapZoom,
    enableMapZoom,
    setFavorite,
    isFavorite,
    getAllFavorites,
    initFavorites,

    // Request cancellation methods
    cancelAllRequests,
    createNewAbortController,
    cancelTileRequests,
  };
};

// Create global state instance
const mapState = createMapState();

// Utility functions for safe data encoding/decoding
const encodeDataForAttribute = (data: any): string => {
  try {
    return btoa(JSON.stringify(data));
  } catch (error) {
    console.warn("Error encoding data:", error);
    return "";
  }
};

const decodeDataFromAttribute = (encodedData: string): any => {
  try {
    return encodedData ? JSON.parse(atob(encodedData)) : {};
  } catch (error) {
    console.warn("Error decoding data:", error);
    return {};
  }
};

// Event delegation handler for popup interactions
const handlePopupClick = (event: Event) => {
  const target = event.target as HTMLElement;

  // Check for specific button clicks FIRST (before general popup content)
  // Handle favorite button clicks
  const favoriteButton = target.closest(".favorite-button");
  if (favoriteButton) {
    event.stopPropagation();
    event.preventDefault();
    const facilityId = favoriteButton.getAttribute("data-facility-id");
    if (facilityId) {
      window.toggleFacilityFavorite(facilityId, event);
    }
    return;
  }

  // Handle close button clicks
  const closeButton = target.closest(".close-popup-button");
  if (closeButton) {
    event.stopPropagation();
    event.preventDefault();
    window.closePopup(event);
    return;
  }

  // Handle facility modal opening (only if no specific button was clicked)
  const facilityPopup = target.closest(".facility-popup-content");
  if (facilityPopup) {
    const facilityId = facilityPopup.getAttribute("data-profile-id");
    const facilityName = facilityPopup.getAttribute("data-facility-name");
    const encodedFeatureProps =
      facilityPopup.getAttribute("data-feature-props");

    if (facilityId && facilityName) {
      const parsedProps = decodeDataFromAttribute(encodedFeatureProps || "");
      window.openFacilityModal(facilityId, facilityName, parsedProps);
    }
    return;
  }
};

// Setup popup event listeners
const setupPopupEventListeners = () => {
  // Remove existing listener if it exists
  document.removeEventListener("click", handlePopupClick);

  // Add event delegation for popup clicks
  document.addEventListener("click", handlePopupClick);
};

// Utility functions
const convertToAppFeature = (feature: GeoJSON.Feature): Feature => {
  return feature as unknown as Feature;
};

const extractCoordinates = (
  feature: Feature,
  fallback: mapboxgl.LngLat
): [number, number] => {
  if (
    feature.geometry?.type === "Point" &&
    Array.isArray(feature.geometry.coordinates)
  ) {
    return feature.geometry.coordinates.slice() as [number, number];
  }
  return [fallback.lng, fallback.lat];
};

const safeSetFeatureState = (
  map: mapboxgl.Map,
  featureId: string | number,
  sourceLayer: string,
  state: Record<string, any>
) => {
  try {
    map.setFeatureState(
      {
        source: "base_layer",
        id: featureId,
        sourceLayer,
      },
      state
    );
  } catch (err) {
    console.error("Error setting feature state:", err, {
      featureId,
      sourceLayer,
      state,
    });
  }
};

const removeAllPopups = () => {
  document
    .querySelectorAll(".mapboxgl-popup")
    .forEach((popup) => popup.remove());
};

// Popup content creation functions
const createPopupHeader = (
  name: string,
  siteId: string,
  userId?: string | number,
  heartFill?: string
): string => {
  // Determine if the heart should be filled based on the heartFill parameter
  const isFilled = heartFill?.includes('fill="#ed8936"');

  // Main heart icon
  const heartIcon = renderIcon(Heart, {
    size: 16,
    // outlined when not filled, solid when filled
    fill: isFilled ? "#9CA3AF" : "none",
    color: "#9CA3AF",
  });

  const closeIcon = renderIcon(X, {
    size: 16,
    color: "#9CA3AF",
  });

  // Leading document icon in a blue rounded square (like your screenshot)
  const docIcon = renderIcon(ReceiptText, {
    size: 16,
    color: "#3b82f6",
  });

  return `
    <div class="flex items-center justify-between mx-3 mt-3 mb-3">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-2xl bg-blue-100 flex items-center justify-center">
          ${docIcon}
        </div>
      </div>
      <div class="flex items-center gap-2 h-6">
        <button
          class="bg-white border-0 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-all hover:bg-gray-50 hover:scale-105 favorite-button"
          data-facility-id="${siteId}"
          data-user-id="${userId || 0}"
        >
          ${heartIcon}
        </button>
        <button
          class="bg-white border-0 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-all hover:bg-gray-50 hover:scale-105 close-popup-button"
        >
          ${closeIcon}
        </button>
      </div>
    </div>
    <h2 class="text-sm font-bold text-secondary mx-3 mb-3">${name}</h2>
  `;
};

const createAddressSection = (address: string): string => {
  const mapPinIcon = renderIcon(MapPin, {
    size: 14,
    color: "#6b7280", // gray-500 color
  });

  return `
    <div class="flex items-center text-[10px] text-gray-600 gap-2 mx-3 mb-3">
      <div class="flex-shrink-0">${mapPinIcon}</div>
      <span>${address}</span>
    </div>
  `;
};

const createStatsSection = (
  recruiting: string,
  sponsors: string,
  conditions: string,
  trials: string
): string => {
  // Generate lucide-react icons for each stat item
  const userSearchIcon = renderIcon(UserSearch, { size: 16, color: "#4299e1" });
  const heartHandshakeIcon = renderIcon(HeartHandshake, {
    size: 16,
    color: "#4299e1",
  });
  const receiptTextIcon = renderIcon(ReceiptText, {
    size: 16,
    color: "#4299e1",
  });
  const usersIcon = renderIcon(Users, { size: 16, color: "#4299e1" });

  const statItems = [
    { icon: userSearchIcon, label: "Recruiting", value: recruiting },
    {
      icon: heartHandshakeIcon,
      label: "Sponsors",
      value: sponsors,
    },
    { icon: receiptTextIcon, label: "Conditions", value: conditions },
    { icon: usersIcon, label: "Total Trials", value: trials },
  ];

  const statRows = statItems
    .map(
      (item, index) => `
    <div class="flex items-center pb-1.5 ${index === statItems.length - 1 ? 'border-b border-secondary-50' : ''}">
      <div class="w-6 flex items-center justify-center mr-3">
        ${item.icon}
      </div>
      <div class="flex-1 text-xs font-medium text-gray-600">${item.label}</div>
      <div class="text-xs font-medium text-gray-600 text-right">${item.value}</div>
    </div>
  `
    )
    .join("");

  return `
    <div class="flex flex-col gap-2 px-2">
      ${statRows}
    </div>
  `;
};

const createNavigationSection = (
  currentIndex: number,
  totalCount: number
): string => {
  const chevronLeftIcon = renderIcon(ChevronLeft, { size: 12 });
  const chevronRightIcon = renderIcon(ChevronRight, { size: 12 });

  return `
    <div class="mt-4 border-t border-gray-200 pt-3 px-4 pb-4">
      <div class="text-xs text-gray-500 mb-2">Facility ${currentIndex + 1
    } of ${totalCount} at this location</div>
      <div class="flex justify-between">
        <button class="bg-gray-100 border-0 rounded px-3 py-1 text-xs text-gray-600 cursor-pointer transition-colors hover:bg-gray-200 flex items-center gap-1" 
                data-action="prev" onclick="event.stopPropagation()">
          ${chevronLeftIcon}
          Previous
        </button>
        <button class="bg-gray-100 border-0 rounded px-3 py-1 text-xs text-gray-600 cursor-pointer transition-colors hover:bg-gray-200 flex items-center gap-1" 
                data-action="next" onclick="event.stopPropagation()">
          Next
          ${chevronRightIcon}
        </button>
      </div>
    </div>
  `;
};

const createPopupContent = (
  feature: Feature,
  userId?: string | number,
  isMultiPoint = false,
  currentIndex = 0,
  totalCount = 1
): string => {
  const props = feature.properties || {};

  // Extract basic info
  const name = props.n || "Unknown Facility";
  const address = [props.c, props.s, props.z].filter(Boolean).join(", ");
  const siteId = props.i || "unknown";
  const profileId = props.p || siteId;

  // Get favorite status
  let isFavorite = mapState.isFavorite(String(siteId));
  if (isFavorite === undefined && props.f && props.f !== "Unknown") {
    isFavorite = true;
    mapState.setFavorite(String(siteId), true);
  }

  // Parse statistics
  const stats = (props.x || "0,0,0,0").split(",");
  const [currentlyRecruiting, sponsorRelationships, conditions, totalTrials] =
    stats.map((s: any) => s || "0");

  const heartFill =
    isFavorite === true
      ? 'fill="#ed8936" stroke="#ed8936"'
      : 'fill="none" stroke="currentColor"';

  // Safely encode feature properties using base64
  const encodedProps = encodeDataForAttribute(props);

  // Store data in data attributes instead of inline handlers
  return `
    <div class="flex flex-col cursor-pointer rounded-2xl overflow-hidden bg-white border border-blue-200 transition-colors hover:bg-gray-50 facility-popup-content" 
         data-facility-id="${siteId}" 
         data-facility-name="${name}" 
         data-profile-id="${profileId}"
         data-feature-props="${encodedProps}">

      ${createPopupHeader(name, siteId, userId, heartFill)}
      ${createAddressSection(address)}
      ${createStatsSection(
    currentlyRecruiting,
    sponsorRelationships,
    conditions,
    totalTrials
  )}
      ${isMultiPoint ? createNavigationSection(currentIndex, totalCount) : ""}
    </div>
  `;
};

// Event handler functions
const createEventHandlers = (
  map: mapboxgl.Map,
  popup: mapboxgl.Popup,
  sourceLayer: string,
  selectedFeatureRef: MutableRefObject<Feature | null>,
  setSelectedFeature: (feature: Feature | null) => void,
  userId?: string | number
) => {
  const clearPreviousSelection = () => {
    if (selectedFeatureRef.current?.id !== undefined) {
      safeSetFeatureState(map, selectedFeatureRef.current.id, sourceLayer, {
        selected: false,
      });
    }
  };

  const selectFeature = (feature: Feature) => {
    if (feature.properties?.i !== undefined) {
      safeSetFeatureState(map, feature.properties.i, sourceLayer, {
        selected: true,
      });
    }
    setSelectedFeature(feature);
  };

  const showPinnedPopup = (feature: Feature, lngLat: mapboxgl.LngLat) => {
    mapState.setIsPinned(true);
    mapState.setPinnedFeatureId(feature.properties?.i);
    // Don't disable map zoom - allow map interactions even when popup is open
    // mapState.disableMapZoom(map);

    const coordinates = extractCoordinates(feature, lngLat);
    const content = createPopupContent(feature, userId);

    if (popup.isOpen()) popup.remove();
    popup.setLngLat(coordinates).setHTML(content).addTo(map);

    // Explicitly ensure map handlers are enabled after popup is added
    setTimeout(() => {
      mapState.enableMapZoom(map);
    }, 0);
  };

  const showHoverPopup = (feature: Feature, lngLat: mapboxgl.LngLat) => {
    if (mapState.getIsPinned()) return;

    const coordinates = extractCoordinates(feature, lngLat);
    const content = createPopupContent(feature, userId);

    if (popup.isOpen()) popup.remove();
    popup.setLngLat(coordinates).setHTML(content).addTo(map);
  };

  const setHighlight = (feature: Feature) => {
    const featureId = feature.properties?.i;
    if (featureId === undefined) return;

    // Clear the flag since this highlight is from map hover, not list panel
    mapState.setIsHighlightFromList(false);

    const currentHighlighted = mapState.getCurrentHighlightedId();
    if (currentHighlighted !== undefined && currentHighlighted !== featureId) {
      safeSetFeatureState(map, currentHighlighted, sourceLayer, {
        highlight: false,
      });
    }

    safeSetFeatureState(map, featureId, sourceLayer, { highlight: true });
    mapState.setCurrentHighlightedId(featureId);
  };

  const clearHighlight = (feature: Feature) => {
    // Don't clear highlight if it was set from the list panel
    if (mapState.getIsHighlightFromList()) {
      return;
    }

    const featureId = feature.properties?.i;
    if (featureId !== undefined) {
      safeSetFeatureState(map, featureId, sourceLayer, { highlight: false });
      if (mapState.getCurrentHighlightedId() === featureId) {
        mapState.setCurrentHighlightedId(undefined);
      }
    }
  };

  const isClickOutsidePopup = (point: { x: number; y: number }): boolean => {
    const popupElement = document.querySelector(".facility-popup");
    if (!popupElement) return true;

    const rect = popupElement.getBoundingClientRect();
    return (
      point.x < rect.left ||
      point.x > rect.right ||
      point.y < rect.top ||
      point.y > rect.bottom
    );
  };

  const closePinnedPopup = () => {
    mapState.resetPinned();
    popup.remove();
    clearSelection();
  };

  const clearSelection = () => {
    if (selectedFeatureRef.current?.id !== undefined) {
      safeSetFeatureState(map, selectedFeatureRef.current.id, sourceLayer, {
        selected: false,
      });
      setSelectedFeature(null);
    }
  };

  const handleFeatureClick = (
    e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }
  ) => {
    if (!e.features?.length) return;

    e.originalEvent?.stopPropagation();
    const feature = convertToAppFeature(e.features[0]);

    clearPreviousSelection();
    selectFeature(feature);
    showPinnedPopup(feature, e.lngLat);
  };

  const handleMapClick = (e: mapboxgl.MapMouseEvent) => {
    if (!map.getLayer("base_layer")) return;

    const features = map.queryRenderedFeatures(e.point, {
      layers: ["base_layer"],
    });

    if (features.length === 0 && mapState.getIsPinned()) {
      if (isClickOutsidePopup(e.point)) {
        closePinnedPopup();
      }
    } else if (features.length === 0 && selectedFeatureRef.current?.id) {
      clearSelection();
    }
  };

  const handleFeatureMouseEnter = (
    e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }
  ) => {
    if (!e.features?.length) return;

    const feature = convertToAppFeature(e.features[0]);
    setHighlight(feature);
    map.getCanvas().style.cursor = "pointer";

    if (
      !mapState.getIsPinned() ||
      feature.properties?.i === mapState.getPinnedFeatureId()
    ) {
      showHoverPopup(feature, e.lngLat);
    }
  };

  const handleFeatureMouseLeave = (
    e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }
  ) => {
    if (!e.features?.length) return;

    if (!mapState.getIsPinned()) {
      popup.remove();
    }

    clearHighlight(convertToAppFeature(e.features[0]));
    map.getCanvas().style.cursor = "";
  };

  const handleMouseMove = (e: mapboxgl.MapMouseEvent) => {
    if (!map.getLayer("base_layer") || mapState.getIsPinned()) return;

    const features = map.queryRenderedFeatures(e.point, {
      layers: ["base_layer"],
    });
    if (features.length === 0) {
      popup.remove();
    }
  };

  const setupEventListeners = () => {
    map.on("click", "base_layer", handleFeatureClick);
    map.on("click", handleMapClick);
    map.on("mouseenter", "base_layer", handleFeatureMouseEnter);
    map.on("mouseleave", "base_layer", handleFeatureMouseLeave);
    map.on("mousemove", handleMouseMove);
  };

  return { setupEventListeners };
};

// Layer management functions
const createLayerManager = (
  map: mapboxgl.Map,
  tileEndpoint: string,
  sourceLayer: string,
  authToken?: string,
  forceRefresh = false
) => {
  const removeExistingLayers = () => {
    if (map.getSource("base_layer")) {
      ["base_layer", "base_layer-outline", "base_layer-highlight"].forEach((layerId) => {
        if (map.getLayer(layerId)) {
          map.removeLayer(layerId);
        }
      });
      map.removeSource("base_layer");
    }
  };

  const addVectorSource = () => {
    let tileUrl = tileEndpoint;

    if (authToken) {
      tileUrl += tileUrl.includes("?")
        ? `&auth=${encodeURIComponent(authToken)}`
        : `?auth=${encodeURIComponent(authToken)}`;
    }

    if (forceRefresh) {
      tileUrl += tileUrl.includes("?")
        ? "&forceRefresh=true"
        : "?forceRefresh=true";
    }

    const currentZoom = Math.floor(map.getZoom());
    const maxSourceZoom = Math.min(Math.max(currentZoom + 1, 5), 14);

    map.addSource("base_layer", {
      type: "vector",
      tiles: [tileUrl],
      minzoom: 3,
      maxzoom: maxSourceZoom,
      tileSize: 512,
    });
  };

  const addCircleLayer = () => {
    // Base layer for all markers
    map.addLayer({
      id: "base_layer",
      source: "base_layer",
      "source-layer": sourceLayer,
      type: "circle",
      layout: { visibility: "visible" },
      paint: {
        "circle-color": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          "#f00",
          "#4264fb", // Default light blue
        ],
        "circle-radius": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          6,
          5,
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 0.9,
      },
    });

    // Separate layer for highlighted marker (rendered on top)
    map.addLayer({
      id: "base_layer-highlight",
      source: "base_layer",
      "source-layer": sourceLayer,
      type: "circle",
      layout: { visibility: "none" }, // Hidden by default
      paint: {
        "circle-color": "#dc2626", // Dark red for hover highlight
        "circle-radius": 12,
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 1,
      },
      filter: ["==", ["get", "i"], ""], // Empty filter by default (shows nothing)
    });
  };

  const moveLayersToTop = () => {
    try {
      const layers = map.getStyle()?.layers?.map((layer) => layer.id) || [];
      ["base_layer", "base_layer-outline", "base_layer-highlight"]
        .filter((id) => layers.includes(id))
        .forEach((layerId) => {
          try {
            map.moveLayer(layerId);
          } catch (err) {
            console.warn(`Error moving layer ${layerId} to top:`, err);
          }
        });
    } catch (error) {
      console.warn("Error moving facility layers to top:", error);
    }
  };

  const addLayers = () => {
    removeExistingLayers();
    addVectorSource();
    addCircleLayer();
    moveLayersToTop();
  };

  return { addLayers, moveLayersToTop, removeExistingLayers };
};

// Initialize global functions
if (typeof window !== "undefined") {
  mapState.initFavorites();

  // Setup popup event listeners
  setupPopupEventListeners();

  // Event listeners for storage and favorite changes
  window.addEventListener("storage", (event) => {
    if (event.key === "client-favorites-cache") {
      mapState.initFavorites();
    }
  });

  window.addEventListener("favorite-status-changed", (event) => {
    const { siteId, isFavorite } = (event as CustomEvent).detail || {};
    if (siteId !== undefined && isFavorite !== undefined) {
      mapState.setFavorite(siteId, isFavorite);
    }
  });

  // Listen for view toggle to cancel requests
  window.addEventListener("toggle-map-to-list", () => {
    mapState.cancelTileRequests();
  });

  // Global functions
  window.openFacilityModal = (
    facilityId: string | number,
    facilityName: string,
    facilityData: any = {}
  ) => {
    if (!facilityId) {
      console.error("Unable to display site details. Missing site ID.");
      return;
    }

    const profileId = facilityData.p || facilityId;
    const url = new URL(window.location.href);
    const basePath = url.pathname.endsWith("/")
      ? url.pathname.slice(0, -1)
      : url.pathname;
    const newPathname = `${basePath}/${profileId}`;
    const newUrl = `${newPathname}${url.search}`;
    window.open(newUrl, "_blank");
  };

  window.toggleFacilityFavorite = async (facilityId: string, event: Event) => {
    event?.stopPropagation();

    const heartButtons = document.querySelectorAll(
      `.favorite-button[data-facility-id="${facilityId}"]`
    );
    let isFavorite = mapState.isFavorite(facilityId);

    if (isFavorite === undefined) {
      const firstSvg = heartButtons[0]?.querySelector("svg");
      const fillValue = firstSvg?.getAttribute("fill");
      isFavorite = fillValue !== null && fillValue !== "none";
    }

    heartButtons.forEach((button) => button.classList.add("opacity-50"));

    try {
      const user = localStorage.getItem("user-data");

      if (!user) throw new Error("Please log in to save favourites");

      const response = await updateSavedSite({
        user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
        site_id: parseInt(facilityId),
      });

      if (response.status !== "success") {
        throw new Error(
          response?.message || "Failed to update favorite status"
        );
      }

      const newFavoriteState = !isFavorite;
      mapState.setFavorite(facilityId, newFavoriteState);

      window.dispatchEvent(
        new CustomEvent("favorite-status-changed", {
          detail: { siteId: facilityId, isFavorite: newFavoriteState },
        })
      );

      heartButtons.forEach((button) => {
        const svg = button.querySelector("svg");
        if (svg) {
          if (newFavoriteState) {
            svg.setAttribute("fill", "#ed8936");
            svg.setAttribute("stroke", "#ed8936");
          } else {
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
          }
        }
      });

      showSuccessToast(
        newFavoriteState
          ? "Site saved successfully"
          : "Site removed from saved sites"
      );
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
    } finally {
      heartButtons.forEach((button) => button.classList.remove("opacity-50"));
    }

    return false;
  };

  window.closePopup = (event: Event) => {
    event?.stopPropagation();
    mapState.resetPinned();
    removeAllPopups();
    return false;
  };

  // Global function to cancel map requests
  window.cancelMapRequests = () => {
    mapState.cancelTileRequests();
  };

  // Add popup styles
  const addPopupStyles = () => {
    const styleId = "facility-popup-styles";
    if (document.getElementById(styleId)) return;

    const styleElement = document.createElement("style");
    styleElement.id = styleId;
    styleElement.textContent = `
      .facility-popup { width: 220px !important; min-width: 220px !important; max-width: 220px !important; z-index: 999 !important; pointer-events: none !important; }
      .facility-popup .mapboxgl-popup-content { padding: 0 !important; border-radius: 16px !important; overflow: hidden !important; pointer-events: auto !important; box-shadow: none; background: transparent; }
      .facility-popup .mapboxgl-popup-tip { border-width: 10px !important; z-index: 999 !important; pointer-events: none !important; }
      .mapboxgl-popup { z-index: 999 !important; pointer-events: none !important; }
      .mapboxgl-popup-anchor-top .mapboxgl-popup-tip, .mapboxgl-popup-anchor-top-left .mapboxgl-popup-tip, .mapboxgl-popup-anchor-top-right .mapboxgl-popup-tip { border-bottom-color: white !important; }
      .mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip, .mapboxgl-popup-anchor-bottom-left .mapboxgl-popup-tip, .mapboxgl-popup-anchor-bottom-right .mapboxgl-popup-tip { border-top-color: white !important; }
      .mapboxgl-popup-anchor-left .mapboxgl-popup-tip { border-right-color: white !important; }
      .mapboxgl-popup-anchor-right .mapboxgl-popup-tip { border-left-color: white !important; }
      .zoom-disabled, .zoom-disabled .mapboxgl-canvas { cursor: default !important; }
    `;
    document.head.appendChild(styleElement);
  };

  addPopupStyles();
}

// Type declarations
declare global {
  interface Window {
    _router: AppRouterInstance;
    _mapboxInstance: mapboxgl.Map;
    openFacilityModal: (
      facilityId: string | number,
      facilityName: string,
      facilityData?: any
    ) => void;
    toggleFacilityFavorite: (
      facilityId: string,
      event: Event
    ) => Promise<boolean>;
    closePopup: (event: Event) => boolean;
    cancelMapRequests: () => void;
    updateUrlWithMapPosition?: (position: {
      x: number;
      y: number;
      z: number;
    }) => void;
    highlightMapMarker?: (siteId: number | string) => void;
    clearMapMarkerHighlight?: () => void;
    showSitePopup?: (siteId: number | string, siteData?: any) => void;
  }
}

// Main initialization function
const initBaseLayer = async (
  map: MutableRefObject<mapboxgl.Map | null>,
  _router: AppRouterInstance,
  selectedFeatureRef: MutableRefObject<Feature | null>,
  setSelectedFeature: (feature: Feature | null) => void,
  tileEndpoint: string,
  sourceLayerName: string,
  userId?: string | number,
  authToken?: string | null,
  forceRefresh: boolean = false
): Promise<void> => {
  if (!map.current) return;

  window._router = _router;
  window._mapboxInstance = map.current;

  // Set map instance for request cancellation
  mapState.setMapInstance(map.current);

  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 5,
    className: "facility-popup",
    focusAfterOpen: false,
  });

  mapState.setPopup(popup);

  const layerManager = createLayerManager(
    map.current,
    tileEndpoint,
    sourceLayerName,
    authToken || undefined,
    forceRefresh
  );
  const eventHandlers = createEventHandlers(
    map.current,
    popup,
    sourceLayerName,
    selectedFeatureRef,
    setSelectedFeature,
    userId
  );

  // Expose functions to highlight markers from SiteListPanel
  // Store references in closure to ensure they always refer to the correct map instance
  const mapInstance = map.current;
  const layerName = sourceLayerName;
  const currentSelectedFeatureRef = selectedFeatureRef;
  const currentSetSelectedFeature = setSelectedFeature;
  const currentUserId = userId;

  window.highlightMapMarker = function (siteId: number | string) {
    if (!mapInstance) {
      console.warn("[highlightMapMarker] Map instance not available");
      return;
    }

    // Check if base_layer exists
    if (!mapInstance.getLayer("base_layer")) {
      console.warn("[highlightMapMarker] base_layer not found");
      return;
    }

    try {
      // Get current highlighted feature and clear it if different
      const currentHighlighted = mapState.getCurrentHighlightedId();
      if (currentHighlighted !== undefined && currentHighlighted !== siteId) {
        safeSetFeatureState(
          mapInstance,
          currentHighlighted,
          layerName,
          { highlight: false }
        );
      }

      // Store the highlighted site ID and show it in the highlight layer
      mapState.setHighlightedSiteId(siteId);
      mapState.setIsHighlightFromList(true);
      mapState.setCurrentHighlightedId(siteId);

      // Show the highlighted marker in the separate highlight layer (on top)
      try {
        if (mapInstance.getLayer("base_layer-highlight")) {
          // Set filter to show only the highlighted marker
          mapInstance.setFilter("base_layer-highlight", [
            "==",
            ["get", "i"],
            siteId
          ]);
          // Make the layer visible
          mapInstance.setLayoutProperty("base_layer-highlight", "visibility", "visible");
        }
      } catch (e) {
        console.warn("Error showing highlight layer:", e);
      }
    } catch (error) {
      console.warn("Error highlighting map marker:", error, "siteId:", siteId);
    }
  };

  window.clearMapMarkerHighlight = function () {
    if (!mapInstance) return;

    try {
      // Clear the highlighted site ID and hide the highlight layer
      mapState.setHighlightedSiteId(undefined);
      mapState.setIsHighlightFromList(false);
      mapState.setCurrentHighlightedId(undefined);

      // Hide the highlight layer
      try {
        if (mapInstance.getLayer("base_layer-highlight")) {
          mapInstance.setLayoutProperty("base_layer-highlight", "visibility", "none");
          // Reset filter to empty (shows nothing)
          mapInstance.setFilter("base_layer-highlight", ["==", ["get", "i"], ""]);
        }
      } catch (e) {
        console.warn("Error hiding highlight layer:", e);
      }
    } catch (error) {
      console.warn("Error clearing map marker highlight:", error);
    }
  };

  // Function to show/toggle popup for a site from the list panel
  window.showSitePopup = function (siteId: number | string, siteData?: any) {
    if (!mapInstance) {
      console.warn("[showSitePopup] Map instance not available");
      return;
    }

    try {
      const popupInstance = mapState.getPopup();
      if (!popupInstance) {
        console.warn("[showSitePopup] Popup not available");
        return;
      }

      // Check if popup is already open for this site - if so, close it
      const pinnedFeatureId = mapState.getPinnedFeatureId();
      if (popupInstance.isOpen() && pinnedFeatureId !== null && String(pinnedFeatureId) === String(siteId)) {
        // Same site clicked - close the popup
        mapState.resetPinned();
        popupInstance.remove();
        return;
      }

      // Try to find the feature in rendered features first
      let feature: Feature | null = null;
      let coordinates: [number, number] | null = null;

      // Query all rendered features from base_layer
      const renderedFeatures = mapInstance.queryRenderedFeatures({
        layers: ["base_layer"],
      });

      // Find feature with matching site ID
      for (const renderedFeature of renderedFeatures) {
        const props = renderedFeature.properties;
        if (props && props.i !== undefined && String(props.i) === String(siteId)) {
          feature = convertToAppFeature(renderedFeature);
          if (renderedFeature.geometry?.type === "Point" && Array.isArray(renderedFeature.geometry.coordinates)) {
            coordinates = renderedFeature.geometry.coordinates.slice() as [number, number];
          }
          break;
        }
      }

      // If not found in rendered features, try querying source features
      if (!feature) {
        try {
          const source = mapInstance.getSource("base_layer");
          if (source && source.type === "vector") {
            const sourceFeatures = mapInstance.querySourceFeatures("base_layer", {
              sourceLayer: layerName,
              filter: ["==", ["get", "i"], siteId],
            });

            if (sourceFeatures.length > 0) {
              const sourceFeature = sourceFeatures[0];
              feature = convertToAppFeature(sourceFeature);
              if (sourceFeature.geometry?.type === "Point" && Array.isArray(sourceFeature.geometry.coordinates)) {
                coordinates = sourceFeature.geometry.coordinates.slice() as [number, number];
              }
            }
          }
        } catch (e) {
          console.warn("Error querying source features:", e);
        }
      }

      // If still not found and we have site data, create a feature from site data
      if (!feature && siteData) {
        const lng = siteData.longitude;
        const lat = siteData.latitude;
        if (lng !== undefined && lat !== undefined) {
          coordinates = [lng, lat];
          // Create a minimal feature from site data
          feature = {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: coordinates,
            },
            properties: {
              i: siteId,
              p: siteData.profile_id || siteId,
              n: siteData.name || "Unknown Facility",
              c: siteData.city || "",
              s: siteData.state || "",
              z: siteData.zip || "",
              x: [
                siteData.recruiting_trials_count || 0,
                siteData.unique_sponsors_count || 0,
                siteData.unique_conditions_count || 0,
                siteData.total_trials_count || 0,
              ].join(","),
            },
          } as Feature;
        }
      }

      if (!feature || !coordinates) {
        console.warn("[showSitePopup] Could not find feature for siteId:", siteId);
        return;
      }

      // Clear previous selection
      const currentSelected = currentSelectedFeatureRef.current;
      if (currentSelected?.id !== undefined) {
        safeSetFeatureState(mapInstance, currentSelected.id, layerName, {
          selected: false,
        });
      }

      // Select the feature
      if (feature.properties?.i !== undefined) {
        safeSetFeatureState(mapInstance, feature.properties.i, layerName, {
          selected: true,
        });
      }
      currentSetSelectedFeature(feature);

      // Show pinned popup
      const lngLat = new mapboxgl.LngLat(coordinates[0], coordinates[1]);
      mapState.setIsPinned(true);
      mapState.setPinnedFeatureId(feature.properties?.i);
      // Don't disable map zoom when popup is opened from site list - allow map interactions

      const content = createPopupContent(feature, currentUserId);
      if (popupInstance.isOpen()) popupInstance.remove();
      popupInstance.setLngLat(lngLat).setHTML(content).addTo(mapInstance);

      // Explicitly ensure map handlers are enabled after popup is added
      // Use setTimeout to ensure it runs after Mapbox has finished its initialization
      setTimeout(() => {
        mapState.enableMapZoom(mapInstance);
      }, 0);
    } catch (error) {
      console.warn("Error showing site popup:", error, "siteId:", siteId);
    }
  };

  const setupMapLayers = () => {
    if (!map.current) return;

    layerManager.addLayers();
    eventHandlers.setupEventListeners();
  };

  // Handle style loading
  map.current.on("style.load", () => {
    if (!map.current?.getSource("base_layer")) {
      setupMapLayers();
    }
    setTimeout(() => layerManager.moveLayersToTop(), 200);
  });

  // Initial setup if map is already loaded
  try {
    setupMapLayers();
  } catch (e) {
    console.warn("Error adding source/layer:", e);
  }

  // Ensure layers stay on top during renders
  if (map.current) {
    const mapInstance = map.current as any;
    const originalRender = mapInstance._render;
    if (originalRender && typeof originalRender === "function") {
      mapInstance._lastRenderTime = 0;
      mapInstance._render = function () {
        originalRender.apply(this, arguments);
        const now = Date.now();
        if (now - (this._lastRenderTime || 0) > 100) {
          layerManager.moveLayersToTop();
          this._lastRenderTime = now;
        }
      };
    }
  }
};

export default initBaseLayer;
