import { Feature } from "@/types/sitefinder";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MutableRefObject } from "react";
import { createRoot } from "react-dom/client";
import { toast } from "react-toastify";
import SiteCardDetailModal from "./SiteCardDetailModal";
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

// Type helper to convert GeoJSON Feature to app Feature
function convertToAppFeature(feature: GeoJSON.Feature): Feature {
  return feature as unknown as Feature;
}

// Global modal state to manage modal outside of React components
const modalState = {
  isOpen: false,
  facilityId: null as string | number | null,
  facilityName: null as string | null,
  facilityData: null as any,
  modalRoot: null as HTMLDivElement | null,
  root: null as any, // For React 18 createRoot

  // Initialize modal container
  init: () => {
    if (typeof window === "undefined") return;

    // Check if modal root already exists
    if (!modalState.modalRoot) {
      const modalRootElement = document.createElement("div");
      modalRootElement.id = "facility-modal-root";
      document.body.appendChild(modalRootElement);
      modalState.modalRoot = modalRootElement;
    }
  },

  // Open modal with facility data
  openModal: (id: string | number, name: string, data: any = {}) => {
    modalState.facilityId = id;
    modalState.facilityName = name;
    modalState.facilityData = data;
    modalState.isOpen = true;
    modalState.renderModal();
  },

  // Close modal
  closeModal: () => {
    // // Remove ID from URL when modal closes
    // const url = new URL(window.location.href);
    // url.searchParams.delete("id");
    // window.history.replaceState({}, "", url.toString());

    modalState.isOpen = false;
    modalState.renderModal();
  },

  // Render modal with current state
  renderModal: () => {
    if (typeof window === "undefined" || !modalState.modalRoot) return;

    // Use createRoot API for React 18
    if (!modalState.root) {
      // Create root only once and store it
      modalState.root = createRoot(modalState.modalRoot);
    }

    modalState.root.render(
      <SiteCardDetailModal
        isOpen={modalState.isOpen}
        onClose={() => modalState.closeModal()}
        facilityId={modalState.facilityId || undefined}
        facilityName={modalState.facilityName || undefined}
      />
    );
  },
};

// Global state to track popup status
const popupState = {
  isPinned: false,
  pinnedFeatureId: null as string | number | null,
  popup: null as mapboxgl.Popup | null,
  
  // Add this property to track the original zoom handler
  originalScrollZoomHandler: null as ((e: WheelEvent) => void) | null,

  // Reset pinned state
  resetPinned: () => {
    popupState.isPinned = false;
    popupState.pinnedFeatureId = null;
    
    // Re-enable zoom if we have a map reference
    if (typeof window !== 'undefined' && window._mapboxInstance) {
      popupState.enableMapZoom(window._mapboxInstance);
    }
  },
  
  // New method to disable map zoom
  disableMapZoom: (map: mapboxgl.Map) => {
    if (!map) return;
    
    // Store the original handler if we haven't already
    if (!popupState.originalScrollZoomHandler) {
      // Access the private _onScrollZoom property using type assertion
      const mapAny = map as any;
      popupState.originalScrollZoomHandler = mapAny._onScrollZoom;
      
      // Replace with a no-op function that does nothing
      mapAny._onScrollZoom = () => {};
    }
    
    // Disable drag rotate, drag pan, double click zoom, touch zoom rotate
    map.dragRotate.disable();
    map.dragPan.disable();
    map.doubleClickZoom.disable();
    map.touchZoomRotate.disable();
    map.scrollZoom.disable();
    
    // Add a class to the map container to indicate zoom is disabled
    map.getContainer().classList.add('zoom-disabled');
  },
  
  // New method to re-enable map zoom
  enableMapZoom: (map: mapboxgl.Map) => {
    if (!map) return;
    
    // Restore the original scroll zoom handler
    if (popupState.originalScrollZoomHandler) {
      const mapAny = map as any;
      mapAny._onScrollZoom = popupState.originalScrollZoomHandler;
      popupState.originalScrollZoomHandler = null;
    }
    
    // Re-enable all map interactions
    map.dragRotate.enable();
    map.dragPan.enable();
    map.doubleClickZoom.enable();
    map.touchZoomRotate.enable();
    map.scrollZoom.enable();
    
    // Remove the disabled class
    map.getContainer().classList.remove('zoom-disabled');
  }
};

if (typeof window !== 'undefined') {
  // Listen for localStorage changes
  window.addEventListener('storage', (event) => {
    if (event.key === 'client-favorites-cache') {
      // Reload the cache from localStorage when it changes
      clientFavoritesCache.init();
    }
  });
  
  // Create a custom event system for in-page updates
  window.addEventListener('favorite-status-changed', (event) => {
    // @ts-ignore - Custom event with detail
    const { siteId, isFavorite } = event.detail || {};
    if (siteId !== undefined && isFavorite !== undefined) {
      clientFavoritesCache.setFavorite(siteId, isFavorite);
    }
  });
}


// Add this near the top of the file with other global state objects
const clientFavoritesCache = {
  // Map of site IDs to favorite status
  favorites: new Map<string | number, boolean>(),

  // Set a site's favorite status
  setFavorite: (siteId: string, isFavorite: boolean) => {
    clientFavoritesCache.favorites.set(String(siteId), isFavorite);

    // Store in localStorage for persistence between page refreshes (optional)
    try {
      const currentCache = clientFavoritesCache.getAllFavorites();
      localStorage.setItem(
        "client-favorites-cache",
        JSON.stringify(currentCache)
      );

    } catch (e) {
      console.warn("Error saving favorites to localStorage:", e);
    }
  },

  // Get a site's favorite status
  isFavorite: (siteId: string): boolean | undefined => {
    return clientFavoritesCache.favorites.get(siteId);
  },

  // Get all favorites as an object
  getAllFavorites: () => {
    const result: Record<string, boolean> = {};
    clientFavoritesCache.favorites.forEach((value, key) => {
      result[String(key)] = value;
    });
    return result;
  },

  // Initialize from localStorage
  init: () => {
    if (typeof window === "undefined") return;

    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        Object.entries(parsed).forEach(([key, value]) => {
          clientFavoritesCache.favorites.set(key, value === true);
        });
      }
    } catch (e) {
      console.warn("Error loading favorites from localStorage:", e);
    }
  },
};

// Initialize the cache when the module loads
if (typeof window !== "undefined") {
  clientFavoritesCache.init();
}

// Initialize modal container and other global state
if (typeof window !== "undefined") {
  modalState.init();

  // Make global functions available
  window.openFacilityModal = (
    facilityId: string | number,
    facilityName: string,
    facilityData: any = {}
  ) => {
    // Validate the facility ID before opening the modal
    if (!facilityId) {
      console.error("Cannot open facility modal: Missing facility ID");
      toast.error("Unable to display site details. Missing site ID.");
      return;
    }

    // Extract the Profile ID from the feature properties if available using key 'p'
    const profileId = facilityData.p || facilityId;

    // Store Profile ID in the facility data for the modal
    const enhancedFacilityData = {
      ...facilityData,
      profile_id: profileId,
    };

    if (window?._router) {
      // Parse the current URL
      const url = new URL(window.location.href);
      
      // Get the base path without query parameters
      const basePath = url.pathname.endsWith('/') 
        ? url.pathname.slice(0, -1) 
        : url.pathname;
      
      // Construct the new pathname with the profileId
      const newPathname = `${basePath}/${profileId}`;
      
      // Keep the existing search parameters
      const searchParams = url.search;
      
      // Navigate to the new URL while preserving query parameters
      window?._router.push(`${newPathname}${searchParams}`);
      
      console.log(`Navigating to: ${newPathname}${searchParams}`);
    }
  };

  window.toggleFacilityFavorite = async (
    facilityId: string,
    event: Event
  ) => {
    if (event) {
      event.stopPropagation();
    }

    // Find all relevant heart icons for this facility
    const heartButtons = document.querySelectorAll(
      `.favorite-button[data-facility-id="${facilityId}"]`
    );

    // Check current favorite state from client cache FIRST, then fall back to UI
    let isFavorite = clientFavoritesCache.isFavorite(facilityId);

    // If not found in cache, check the UI
    if (isFavorite === undefined) {
      const firstSvg = heartButtons[0]?.querySelector("svg");
      isFavorite =
        firstSvg && firstSvg.getAttribute("fill") !== "none" ? true : undefined;
    }

    // Show loading state
    heartButtons.forEach((button) => {
      button.classList.add("opacity-50");
    });

    try {
      const user = localStorage.getItem("user-data");
      const token = localStorage.getItem("auth-token");

      // Use the global auth token set by initBaseLayer
      if (!token) {
        throw new Error("Authentication required");
      }

      // Then try to parse it to an integer, or use the original value as a fallback
      let siteId: string = String(facilityId);

      // Call API to toggle favorite status
      const response = await fetch("/api/user/saved-sites", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
          site_id: siteId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite status");
      }

      // Toggle the favorite status in the client cache
      const newFavoriteState = !isFavorite;
      clientFavoritesCache.setFavorite(siteId, newFavoriteState);

      const event = new CustomEvent('favorite-status-changed', {
        detail: { siteId, isFavorite: newFavoriteState }
      });
      window.dispatchEvent(event);

      // Update all heart icons for this facility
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
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error(
        String(error) || "An error occurred while toggling favorite status"
      );
    } finally {
      // Remove loading state
      heartButtons.forEach((button) => {
        button.classList.remove("opacity-50");
      });
    }

    return false;
  };

  window.closePopup = (event: Event) => {
    if (event) {
      event.stopPropagation();
    }

    // Reset pinned state to allow future hover popups
    popupState.resetPinned();

    // Find and remove any open popups
    const popups = document.querySelectorAll(".mapboxgl-popup");
    popups.forEach((popup) => {
      popup.remove();
    });

    return false;
  };
}

// Update the createPopupContent function
const createPopupContent = (
  feature: Feature,
  isMultiPoint = false,
  currentIndex = 0,
  totalCount = 1,
  userId?: string | number
): string => {
  // Extract properties (with fallbacks)
  const name = feature.properties?.n || "Unknown Facility";
  const address = [
    feature.properties?.c,
    feature.properties?.s,
    feature.properties?.z,
  ]
    .filter(Boolean)
    .join(", ");
  const siteId = feature.properties.i || "unknown";

  // Use Profile ID (k) if available, otherwise fall back to internal ID (i)
  const profileId = feature.properties.p || siteId;

  // Get all properties to pass to the modal
  const featureProperties = JSON.stringify(feature.properties || {})
    .replace(/"/g, "&quot;")
    .replace(/'/g, "\\'");

  // Check client cache first, then fall back to server data
  let isFavorite = clientFavoritesCache.isFavorite(String(siteId));

  // If not in client cache, use server data
  if (
    isFavorite === undefined &&
    feature.properties.f &&
    feature.properties.f !== "Unknown"
  ) {
    isFavorite = true;
    // Update cache with server data
    clientFavoritesCache.setFavorite(String(siteId), true);
  }

  // Default heart state based on favorite status
  const heartFill =
    isFavorite === true
      ? 'fill="#ed8936" stroke="#ed8936"'
      : 'fill="none" stroke="currentColor"';

  // Default value for feature.properties.x
  const defaultX = "0,0,0,0";

  // Split the string and provide default values if necessary
  const values = (feature.properties.x || defaultX).split(",");

  // Destructure the values with fallback to default if needed
  const currentlyRecruiting = values[0] || "0";
  const sponsorRelationships = values[1] || "0";
  const conditions = values[2] || "0";
  const totalTrials = values[3] || "0";

  // Create HTML content for popup with Tailwind classes
  let content = `
    <div class="flex flex-col cursor-pointer rounded-2xl overflow-hidden bg-white shadow-lg transition-colors hover:bg-gray-50" data-facility-id="${siteId}" data-facility-name="${name}" data-profile-id="${profileId}" onclick="window.openFacilityModal('${profileId}', '${name}', ${featureProperties})">
      <div class="relative w-full h-32 overflow-hidden rounded-t-2xl">
        <img src="/images/FeaturedSites/sites-1.png" alt="${name}" class="w-full h-full object-cover" />
        <div class="absolute top-3 right-3 flex gap-2 items-center h-6">
          <button class="bg-white border-0 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer shadow transition-all hover:bg-gray-50 hover:scale-105 favorite-button" data-facility-id="${siteId}" data-user-id="${
    userId || 0
  }" onclick="window.toggleFacilityFavorite('${siteId}', event)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" ${heartFill} stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <button class="bg-white border-0 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer shadow transition-all hover:bg-gray-50 hover:scale-105" onclick="window.closePopup(event)">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
      <h2 class="text-sm font-bold text-secondary mx-3 mt-2 mb-2">${name}</h2>
      <div class="flex items-center text-[10px] text-gray-600 gap-2 mx-3 mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0 text-gray-500">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <span>${address}</span>
      </div>
      
      <div class="flex flex-col gap-2 px-2 pb-4">
        <div class="flex items-center pb-1.5 border-b border-secondary-50">
          <div class="w-6 flex items-center justify-center mr-3">
            <img
              src="/images/FeaturedSites/recruiting_icon.png"
              alt="Currently Recruiting"
              width="16"
              height="16"
            />
          </div>
          <div class="flex-1 text-xs font-medium text-gray-600">Currently Recruiting</div>
          <div class="text-xs font-medium text-gray-600 text-right">${currentlyRecruiting}</div>
        </div>
        
        <div class="flex items-center pb-1.5 border-b border-secondary-50">
          <div class="w-6 flex items-center justify-center mr-3">
            <img
              src="/images/FeaturedSites/sponsor_relationship_icon.png"
              alt="Sponsor Relationships"
              width="14"
              height="14"
            />
          </div>
          <div class="flex-1 text-xs font-medium text-gray-600">Sponsor Relationships</div>
          <div class="text-xs font-medium text-gray-600 text-right">${sponsorRelationships}</div>
        </div>
        
        <div class="flex items-center pb-1.5 border-b border-secondary-50">
          <div class="w-6 flex items-center justify-center mr-3">
            <img
              src="/images/FeaturedSites/condition_icon.png"
              alt="Conditions"
              width="16"
              height="16"
            />
          </div>
          <div class="flex-1 text-xs font-medium text-gray-600">Conditions</div>
          <div class="text-xs font-medium text-gray-600 text-right">${conditions}</div>
        </div>
        
        <div class="flex items-center">
          <div class="w-6 flex items-center justify-center mr-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4299e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div class="flex-1 text-xs font-medium text-gray-600">Total Trials</div>
          <div class="text-xs font-medium text-gray-600 text-right">${totalTrials}</div>
        </div>
      </div>
  `;

  // Add navigation controls if there are multiple points at this location
  if (isMultiPoint) {
    content += `
      <div class="mt-4 border-t border-gray-200 pt-3 px-4 pb-4">
        <div class="text-xs text-gray-500 mb-2">
          Facility ${currentIndex + 1} of ${totalCount} at this location
        </div>
        <div class="flex justify-between">
          <button class="bg-gray-100 border-0 rounded px-3 py-1 text-xs text-gray-600 cursor-pointer transition-colors hover:bg-gray-200" data-action="prev" onclick="event.stopPropagation()">
            ◀ Previous
          </button>
          <button class="bg-gray-100 border-0 rounded px-3 py-1 text-xs text-gray-600 cursor-pointer transition-colors hover:bg-gray-200" data-action="next" onclick="event.stopPropagation()">
            Next ▶
          </button>
        </div>
      </div>
    `;
  }

  content += `
      </div>
    </div>
  `;

  return content;
};

// Simplified addPopupStyles function using Tailwind-inspired approach
const addPopupStyles = () => {
  const styleId = "facility-popup-styles";
  if (document.getElementById(styleId)) return;

  const styleElement = document.createElement("style");
  styleElement.id = styleId;

  // Add CSS with higher z-index values and improved positioning
  styleElement.textContent = `
    /* Make popup wider and ensure it's above filters */
    .facility-popup {
      max-width: 240px !important;
      z-index: 999 !important;
      pointer-events: none !important; /* Don't intercept events when not interacting with popup */
    }
    
    /* Ensure rounded corners for popup content */
    .facility-popup .mapboxgl-popup-content {
      padding: 0 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
      box-shadow: 0 2px 10px rgba(0,0,0,0.15) !important;
      pointer-events: auto !important; /* Enable events ONLY for the content area */
    }
    
    /* Adjust popup tip (arrow) to be more prominent and at origin point */
    .facility-popup .mapboxgl-popup-tip {
      border-width: 10px !important;
      z-index: 999 !important;
      pointer-events: none !important;
    }
    
    /* Override mapbox default styles for all popup components */
    .mapboxgl-popup {
      z-index: 999 !important;
      pointer-events: none !important;
    }
    
    .mapboxgl-map .mapboxgl-popup {
      z-index: 999 !important;
    }
    
    .mapboxgl-map .mapboxgl-popup-content {
      z-index: 999 !important;
      pointer-events: auto !important;
    }
    
    /* Enable event handling */
    .facility-popup {
      pointer-events: auto !important;
    }

    /* Make sure buttons inside popup capture events */
    .facility-popup .mapboxgl-popup-content * {
      pointer-events: auto !important; /* All elements inside content get events */
    }
    
    /* Make sure buttons inside popup capture events */
    .popup-action-buttons button {
      pointer-events: auto !important;
    }
    
    /* Fix for popup positioning - ensure it originates from the point */
    .mapboxgl-popup-anchor-top .mapboxgl-popup-tip,
    .mapboxgl-popup-anchor-top-left .mapboxgl-popup-tip,
    .mapboxgl-popup-anchor-top-right .mapboxgl-popup-tip {
      border-bottom-color: white !important;
    }
    
    .mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip,
    .mapboxgl-popup-anchor-bottom-left .mapboxgl-popup-tip,
    .mapboxgl-popup-anchor-bottom-right .mapboxgl-popup-tip {
      border-top-color: white !important;
    }
    
    .mapboxgl-popup-anchor-left .mapboxgl-popup-tip {
      border-right-color: white !important;
    }
    
    .mapboxgl-popup-anchor-right .mapboxgl-popup-tip {
      border-left-color: white !important;
    }

    /* Add styles for when zoom is disabled */
    .zoom-disabled {
      cursor: default !important;
    }
    
    .zoom-disabled .mapboxgl-canvas {
      cursor: default !important;
    }
  `;

  document.head.appendChild(styleElement);
};

// Add styles on load
if (typeof window !== "undefined") {
  addPopupStyles();
}

// Type declaration for window object
declare global {
  interface Window {
    _router: AppRouterInstance,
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
  }
}

// Modified initBaseLayer function to support manual tile loading
const initBaseLayer = (
  map: MutableRefObject<mapboxgl.Map | null>,
  _router: AppRouterInstance,
  selectedFeatureRef: MutableRefObject<Feature | null>,
  setSelectedFeature: (feature: Feature | null) => void,
  tileEndpoint: string,
  sourceLayerName: string,
  userId?: string | number,
  authToken?: string | null,
  forceRefresh: boolean = false
): void => {
  if (!map.current) return;

  // Define facility layer IDs for consistent reference
  const facilityLayerIds = ["base_layer", "base_layer-outline"];

  if (!window._router) {
    window._router = _router;
  }

  // Create popup with proper offset and positioning
  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 5,
    className: "facility-popup",
    focusAfterOpen: false,
  });

  // Store popup in global state for access from other functions
  popupState.popup = popup;

  // Track the currently highlighted feature ID
  let currentHighlightedId: string | number | undefined = undefined;

  // Helper function to ensure base_layer stays on top
  const moveBaseLayerToTop = (): void => {
    if (!map.current) return;

    try {
      const style = map.current.getStyle();
      if (!style || !style.layers) return;

      // Get all layer IDs to determine what's already on the map
      const existingLayers = style.layers.map((layer) => layer.id);

      // Filter facility layers to only those that actually exist
      const layersToMove = facilityLayerIds.filter((id) =>
        existingLayers.includes(id)
      );

      if (layersToMove.length === 0) return;

      // Move each layer to the top
      layersToMove.forEach((layerId) => {
        try {
          map.current?.moveLayer(layerId);
        } catch (err) {
          console.warn(`Error moving layer ${layerId} to top:`, err);
        }
      });
    } catch (error) {
      console.warn("Error moving facility layers to top:", error);
    }
  };

  // Helper function to add layers and event listeners
  const addLayersAndListeners = (): void => {
    console.log("Adding base_layer to map");
    if (!map.current) return;

    // Build the tile URL with necessary parameters
    let tileUrl = tileEndpoint;

    // Add auth token if available
    if (authToken) {
      tileUrl = tileUrl.includes("?")
        ? `${tileUrl}&auth=${encodeURIComponent(authToken)}`
        : `${tileUrl}?auth=${encodeURIComponent(authToken)}`;
    }

    // Add forceRefresh parameter if needed to bypass cache
    if (forceRefresh) {
      tileUrl = tileUrl.includes("?")
        ? `${tileUrl}&forceRefresh=true`
        : `${tileUrl}?forceRefresh=true`;
    }

    console.log("Adding base_layer source with endpoint:", tileUrl);

    try {
      // First check if the source already exists and remove it
      if (map.current.getSource("base_layer")) {
        // Remove all layers that use this source
        facilityLayerIds.forEach((layerId) => {
          if (map.current?.getLayer(layerId)) {
            map.current.removeLayer(layerId);
          }
        });

        // Then remove the source
        map.current.removeSource("base_layer");
      }

      // Add a vector tile source with maxzoom set to the current zoom level + 1
      // This is crucial - it prevents the source from automatically loading tiles when zooming further
      const currentZoom = Math.floor(map.current.getZoom());
      const maxSourceZoom = Math.min(Math.max(currentZoom + 1, 5), 14); // Between 5 and 14

      // Add the vector tile source with limited zoom range to control when tiles load
      map.current.addSource("base_layer", {
        type: "vector",
        tiles: [tileUrl],
        minzoom: 3,
        maxzoom: maxSourceZoom, // Only fetch tiles up to current zoom level + 1

        // Critical: Set this to true to use a "manual" reload approach
        // Default behavior loads tiles on move/zoom - this prevents that
        tileSize: 512, // Larger tile size = fewer requests
      });
    } catch (error) {
      console.error("Error adding base_layer source:", error);
      return;
    }

    // Add a layer for the points with visibility initially set to none
    // This prevents immediate loading of tiles until we're ready
    map.current.addLayer({
      id: "base_layer",
      source: "base_layer",
      "source-layer": sourceLayerName,
      type: "circle",
      layout: {
        // Set to visible after source is ready
        visibility: "visible",
      },
      paint: {
        "circle-color": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          "#f00",
          "#4264fb",
        ],
        "circle-radius": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          6,
          ["boolean", ["feature-state", "highlight"], false],
          6,
          5,
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 0.9,
      },
    });

    // Set up interactions for vector tiles points
    map.current.on("click", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      // Stop event propagation
      if (e.originalEvent) {
        e.originalEvent.cancelBubble = true;
        if (e.originalEvent.stopPropagation) {
          e.originalEvent.stopPropagation();
        }
      }

      const feature = convertToAppFeature(e.features[0]);

      // Clear previous selection
      if (selectedFeatureRef.current?.id !== undefined) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: selectedFeatureRef.current.id,
              sourceLayer: sourceLayerName,
            },
            { selected: false }
          );
        } catch (err) {
          console.warn("Error clearing selection:", err);
        }
      }

      // Set new selection
      if (feature.properties?.i !== undefined) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: feature.properties.i,
              sourceLayer: sourceLayerName,
            },
            { selected: true }
          );
        } catch (err) {
          console.warn("Error setting selection:", err);
        }
      }

      // Set the popup as pinned with this feature
      popupState.isPinned = true;
      popupState.pinnedFeatureId = feature.properties?.i;
      
      // Disable map zoom when popup is pinned
      popupState.disableMapZoom(map.current);

      // Extract coordinates from feature
      let coordinates: mapboxgl.LngLat | [number, number];

      // Try to get coordinates from the feature's geometry
      if (
        feature.geometry &&
        feature.geometry.type === "Point" &&
        Array.isArray(feature.geometry.coordinates)
      ) {
        coordinates = feature.geometry.coordinates.slice() as [number, number];
      } else {
        // Fallback to event coordinates
        coordinates = e.lngLat;
      }

      // Create and show popup for the clicked feature with user ID
      const content = createPopupContent(feature, false, 0, 1, userId);

      // Reset any existing popup
      if (popup.isOpen()) popup.remove();

      // Add popup at the exact point location
      popup.setLngLat(coordinates).setHTML(content).addTo(map.current);

      // Update the selected feature in the parent component
      setSelectedFeature(feature);
    });

    // Click outside of features to deselect and close popup
    map.current.on("click", (e) => {
      if (!map.current) return;

      // Check if the base_layer exists before querying
      if (!map.current.getLayer("base_layer")) {
        return; // Exit early if layer doesn't exist
      }

      // Check if the click didn't hit a feature
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });

      // If click is outside features, clear selection and close popup
      if (features.length === 0) {
        // Check if we have a popup open and it's pinned
        if (popupState.isPinned && popup.isOpen()) {
          // Get the popup DOM element
          const popupElement = document.querySelector(".facility-popup");
          if (!popupElement) {
            // If popup element doesn't exist but state says it's open,
            // reset the state (fail-safe)
            popupState.resetPinned();
            return;
          }

          // Get popup element's rect
          const popupRect = popupElement.getBoundingClientRect();

          // Check if click is outside popup
          const isClickOutsidePopup =
            e.point.x < popupRect.left ||
            e.point.x > popupRect.right ||
            e.point.y < popupRect.top ||
            e.point.y > popupRect.bottom;

          // If click is outside popup, close it
          if (isClickOutsidePopup) {
            // Reset pinned state and re-enable zoom
            popupState.resetPinned();

            // Remove popup
            popup.remove();

            // Clear feature state if we have a selected feature
            if (selectedFeatureRef.current?.id !== undefined) {
              try {
                map.current.setFeatureState(
                  {
                    source: "base_layer",
                    id: selectedFeatureRef.current.id,
                    sourceLayer: sourceLayerName,
                  },
                  { selected: false }
                );

                // Clear selected feature in parent component
                setSelectedFeature(null);
              } catch (err) {
                console.warn("Error clearing selection:", err);
              }
            }
          }
        } else if (selectedFeatureRef.current?.id !== undefined) {
          // If no popup is open but we have a selected feature, clear it
          try {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: selectedFeatureRef.current.id,
                sourceLayer: sourceLayerName,
              },
              { selected: false }
            );

            setSelectedFeature(null);
          } catch (err) {
            console.warn("Error clearing selection on map click:", err);
          }
        }
      }
    });

    // Highlight on hover and show popup
    map.current.on("mouseenter", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      const feature = convertToAppFeature(e.features[0]);

      // Set highlight state
      if (feature.properties?.i !== undefined) {
        try {
          // Clear previous highlight if different feature
          if (
            currentHighlightedId !== undefined &&
            currentHighlightedId !== feature.properties.i
          ) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: currentHighlightedId,
                sourceLayer: sourceLayerName,
              },
              { highlight: false }
            );
          }

          // Set highlight state on current feature
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: feature.properties.i,
              sourceLayer: sourceLayerName,
            },
            { highlight: true }
          );

          // Update tracking variable
          currentHighlightedId = feature.properties.i;
        } catch (err) {
          console.warn("Error setting feature state:", err);
        }
      }

      // Change cursor to pointer
      map.current.getCanvas().style.cursor = "pointer";

      // If a popup is pinned, don't show hover popup for other features
      if (
        popupState.isPinned &&
        feature.properties?.i !== popupState.pinnedFeatureId
      ) {
        return;
      }

      // Only show popup if no popup is currently pinned
      if (!popupState.isPinned) {
        // Extract coordinates from the feature
        let coordinates: mapboxgl.LngLat | [number, number];

        // Try to get coordinates from the feature's geometry
        if (
          feature.geometry &&
          feature.geometry.type === "Point" &&
          Array.isArray(feature.geometry.coordinates)
        ) {
          coordinates = feature.geometry.coordinates.slice() as [
            number,
            number
          ];
        } else {
          // Fallback to event coordinates
          coordinates = e.lngLat;
        }

        // Create and show popup with user ID
        const content = createPopupContent(feature, false, 0, 1, userId);

        // Close any existing popup first
        if (popup.isOpen()) popup.remove();

        popup.setLngLat(coordinates).setHTML(content).addTo(map.current);
      }
    });

    // Remove highlight and popup on mouse leave
    map.current.on("mouseleave", "base_layer", (e) => {
      if (!map.current || !e.features) return;

      // Only remove popup if it's not pinned
      if (!popupState.isPinned) {
        popup.remove();
      }

      // Clear highlight state
      const feature = convertToAppFeature(e.features[0]);
      const highlightedFeatureId = feature?.properties?.id;

      if (highlightedFeatureId !== undefined) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: highlightedFeatureId,
              sourceLayer: sourceLayerName,
            },
            { highlight: false }
          );

          // Reset tracking variable if this was the highlighted feature
          if (currentHighlightedId === highlightedFeatureId) {
            currentHighlightedId = undefined;
          }
        } catch (err) {
          console.warn("Error clearing highlight state:", err);
        }
      }

      // Reset cursor
      map.current.getCanvas().style.cursor = "";
    });

    // Modify the mousemove handler to respect pinned state
    map.current.on("mousemove", (e) => {
      if (!map.current) return;

      // Check if the base_layer exists before querying
      if (!map.current.getLayer("base_layer")) {
        return; // Exit early if layer doesn't exist yet
      }

      // If a popup is pinned, don't do anything
      if (popupState.isPinned) {
        return;
      }

      // Check if we're hovering over a facility
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });

      // If not hovering over a feature, ensure popup is closed
      if (features.length === 0) {
        popup.remove();
      }
    });

    // Move layers to top
    moveBaseLayerToTop();
  };

  // Set up style load event
  map.current.on("style.load", () => {
    if (!map.current) return;

    // Check if the source already exists
    if (!map.current.getSource("base_layer")) {
      // Add layers and listeners
      addLayersAndListeners();
    }

    // Always ensure our layers are on top
    setTimeout(() => moveBaseLayerToTop(), 200);
  });

  // For cases where the map style is already loaded
  try {
    // Add layers and listeners (this will handle removing existing ones)
    addLayersAndListeners();
  } catch (e) {
    console.warn("Error adding source/layer:", e);
  }

  // Make the layer stay on top when mapboxgl's internal _render function is called
  if (map.current) {
    // Need to use 'any' here because we're accessing private APIs
    const mapInstance = map.current as any;
    const originalRender = mapInstance._render;
    if (originalRender && typeof originalRender === "function") {
      mapInstance._lastRenderTime = 0;
      mapInstance._render = function () {
        // Call the original render
        originalRender.apply(this, arguments);

        // Apply our logic, but not too frequently
        const now = Date.now();
        if (now - (this._lastRenderTime || 0) > 100) {
          moveBaseLayerToTop();
          this._lastRenderTime = now;
        }
      };
    }
  }
};

export default initBaseLayer;
