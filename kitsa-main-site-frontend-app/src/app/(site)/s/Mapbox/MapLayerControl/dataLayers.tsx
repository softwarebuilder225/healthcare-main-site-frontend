"use client";

import {
  Layer,
  Feature,
  LegendControlOptions,
} from "@/types/sites/site-finder";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import LegendControl from "mapboxgl-legend";
import "mapboxgl-legend/dist/style.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import {
  X,
  MapPin,
  Info,
} from "lucide-react";

// Function to build URLs
const buildLayerUrl = (layerId: string): string => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;
  const url = `${backendUrl?.replace(/\/+$/, "")}/layers/map/${layerId}.geojson`;
  return url;
};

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

// Function to remove all existing popups
const removeAllPopups = () => {
  document
    .querySelectorAll(".mapboxgl-popup")
    .forEach((popup) => popup.remove());
};

// Popup content creation functions
const createDataLayerPopupHeader = (title: string): string => {
  const closeIcon = renderIcon(X, { size: 16, color: "#ffffff" });

  return `
    <div class="relative w-full h-auto overflow-hidden rounded-t-xl bg-blue-500">
      <div class="absolute top-2 right-2 flex gap-2 items-center h-6">
        <button class="bg-white bg-opacity-20 border-0 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-all hover:bg-opacity-30 close-data-popup-button">
          ${closeIcon}
        </button>
      </div>
      <div class="px-4 py-3 text-white">
        <h2 class="text-base font-semibold pr-8">${title}</h2>
      </div>
    </div>
  `;
};

const createDataLayerInfoSection = (fields: Record<string, any>): string => {
  const fieldRows = Object.entries(fields || {})
    .filter(([key, value]) => key && !key.startsWith('_') && key !== 'geometry' && value != null)
    .map(([key, value]) => {
      const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

      let displayValue = value;
      if (typeof value === 'number') {
        displayValue = value.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        });
      }

      return `
        <div class="flex justify-between items-start py-1 border-b border-gray-100 last:border-b-0">
          <span class="text-xs text-gray-600 font-normal pr-4">${displayKey}</span>
          <span class="text-xs text-gray-900 font-medium text-right">${displayValue}</span>
        </div>
      `;
    })
    .join("");

  return `
    <div class="px-4 py-3">
      <div class="space-y-0">
        ${fieldRows}
      </div>
    </div>
  `;
};

const createDataLayerPopupContent = (
  title: string,
  fields: Record<string, any>
): string => {
  // Safely encode feature properties using base64
  const encodedProps = encodeDataForAttribute(fields);

  // Store data in data attributes
  return `
    <div class="flex flex-col rounded-xl overflow-hidden bg-white shadow-lg border border-gray-200 data-layer-popup-content" 
         data-layer-title="${title}" 
         data-layer-props="${encodedProps}">

      ${createDataLayerPopupHeader(title)}
      ${createDataLayerInfoSection(fields)}
    </div>
  `;
};

// Event delegation handler for data layer popup interactions
const handleDataLayerPopupClick = (event: Event) => {
  const target = event.target as HTMLElement;

  // Handle close button clicks
  const closeButton = target.closest(".close-data-popup-button");
  if (closeButton) {
    event.stopPropagation();
    event.preventDefault();
    window.closeDataLayerPopup?.(event);
    return;
  }

  // Handle popup content clicks (could be used for opening detailed view)
  const popupContent = target.closest(".data-layer-popup-content");
  if (popupContent) {
    const layerTitle = popupContent.getAttribute("data-layer-title");
    const encodedProps = popupContent.getAttribute("data-layer-props");

    if (layerTitle && encodedProps) {
      const parsedProps = decodeDataFromAttribute(encodedProps);
      // Could open a detailed view here if needed
      console.log("Data layer popup clicked:", layerTitle, parsedProps);
    }
    return;
  }
};

// Setup popup event listeners for data layers
const setupDataLayerPopupEventListeners = () => {
  // Remove existing listener if it exists
  document.removeEventListener("click", handleDataLayerPopupClick);

  // Add event delegation for popup clicks
  document.addEventListener("click", handleDataLayerPopupClick);
};

// Initialize global functions for data layer popups
if (typeof window !== "undefined") {
  // Setup popup event listeners
  setupDataLayerPopupEventListeners();

  // Global function to close data layer popup
  window.closeDataLayerPopup = (event: Event) => {
    event?.stopPropagation();
    removeAllPopups();
    return false;
  };

  // Add popup styles for data layers
  const addDataLayerPopupStyles = () => {
    const styleId = "data-layer-popup-styles";
    if (document.getElementById(styleId)) return;

    const styleElement = document.createElement("style");
    styleElement.id = styleId;
    styleElement.textContent = `
      .data-layer-popup { 
        max-width: 320px !important; 
        z-index: 999 !important; 
        pointer-events: auto !important; 
      }
      .data-layer-popup .mapboxgl-popup-content { 
        padding: 0 !important; 
        border-radius: 12px !important; 
        overflow: hidden !important; 
        box-shadow: 0 10px 25px rgba(0,0,0,0.15) !important; 
        pointer-events: auto !important;
        border: 1px solid #e5e7eb !important;
      }
      .data-layer-popup .mapboxgl-popup-tip { 
        border-width: 8px !important; 
        z-index: 999 !important; 
      }
      .data-layer-popup .mapboxgl-popup-anchor-top .mapboxgl-popup-tip, 
      .data-layer-popup .mapboxgl-popup-anchor-top-left .mapboxgl-popup-tip, 
      .data-layer-popup .mapboxgl-popup-anchor-top-right .mapboxgl-popup-tip { 
        border-bottom-color: #e5e7eb !important; 
      }
      .data-layer-popup .mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip, 
      .data-layer-popup .mapboxgl-popup-anchor-bottom-left .mapboxgl-popup-tip, 
      .data-layer-popup .mapboxgl-popup-anchor-bottom-right .mapboxgl-popup-tip { 
        border-top-color: #e5e7eb !important; 
      }
      .data-layer-popup .mapboxgl-popup-anchor-left .mapboxgl-popup-tip { 
        border-right-color: #e5e7eb !important; 
      }
      .data-layer-popup .mapboxgl-popup-anchor-right .mapboxgl-popup-tip { 
        border-left-color: #e5e7eb !important; 
      }
      .data-layer-popup-content {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      }
      .data-layer-popup-content .close-data-popup-button:hover {
        background-color: rgba(255, 255, 255, 0.3) !important;
        transform: scale(1.05) !important;
      }
    `;
    document.head.appendChild(styleElement);
  };

  addDataLayerPopupStyles();
}

// Type declarations for global window functions
declare global {
  interface Window {
    closeDataLayerPopup?: (event: Event) => boolean;
  }
}

const dataLayers = (
  map: MutableRefObject<mapboxgl.Map | null>,
  setMapLoaded: Dispatch<SetStateAction<boolean>>,
  popupRef: MutableRefObject<mapboxgl.Popup | null>,
  setLayerName: Dispatch<SetStateAction<string | undefined>>,
  setData: Dispatch<SetStateAction<Record<string, any>>>,
  setLayerFullData: Dispatch<SetStateAction<Record<string, any>>>,
  handleOpenDrawer: () => void,
) => {
  const loadedSources = new Set<string>();
  const loadingLayers = new Set<string>(); // Track layers currently being loaded
  let currentLegendControl: any = null;

  const removeExistingPopup = (): void => {
    if (popupRef.current) {
      popupRef.current.remove();
      popupRef.current = null;
    }
  };

  const removeLegend = (): void => {
    if (currentLegendControl && map.current) {
      map.current.removeControl(currentLegendControl);
      currentLegendControl = null;
    }
  };

  // Function to ensure base_layer stays on top
  const ensureFacilityLayerOnTop = (): void => {
    if (!map.current) return;

    if (map.current.getLayer("base_layer")) {
      try {
        map.current.moveLayer("base_layer");
      } catch (error) {
        console.warn("Error moving base_layer to top:", error);
      }
    }
  };

  // Updated legend function to handle choropleth
  const updateLegend = (layerId: string, layerName?: string, choropleth?: any): void => {
    removeLegend();

    if (!map.current) return;

    let legendItems;

    // Create choropleth legend if available
    if (choropleth?.enabled && choropleth.colors && choropleth.breaks) {
      // Create gradient legend for choropleth
      legendItems = [
        {
          type: "gradient",
          colors: choropleth.colors,
          title: layerName,
          min: choropleth.min_value,
          max: choropleth.max_value,
          breaks: choropleth.breaks
        }
      ];
      console.log('Created choropleth legend with gradient');
    } else {
      // Single color legend for default styling
      legendItems = [
        {
          type: "fill",
          color: "#3388ff",
          title: layerName,
        },
      ];
      console.log('Created default single-color legend');
    }

    currentLegendControl = new LegendControl({
      legends: legendItems,
      layers: [layerId],
      highlight: true,
      showNullValues: false,
    } as LegendControlOptions);

    map.current.addControl(currentLegendControl, "bottom-right");
  };

  const createPopup = (
    feature: Feature,
    lngLat: mapboxgl.LngLatLike,
    layer: Layer
  ): void => {
    if (!map.current) return;

    // Remove any existing popup first
    removeExistingPopup();

    const popupInfo = JSON.parse(feature?.properties?.popup) || {};
    const title = popupInfo["title"] || layer.name || "Layer Information";
    const fields = popupInfo["fields"] || {};

    console.log("Creating custom popup with info:", popupInfo);

    // Create custom popup content
    const content = createDataLayerPopupContent(title, fields);

    // Create a NEW popup instance with proper settings
    const newPopup = new mapboxgl.Popup({
      closeButton: false, // We handle our own close button
      closeOnClick: false, // We handle clicks manually
      className: 'data-layer-popup',
      maxWidth: '320px',
      offset: 8,
      focusAfterOpen: false,
    })
      .setLngLat(lngLat)
      .setHTML(content)
      .addTo(map.current);

    // Handle z-index and ensure proper interaction
    const popupElement = newPopup.getElement();
    if (popupElement) {
      // Set z-index on the popup element
      popupElement.style.zIndex = '10000';
      popupElement.style.pointerEvents = 'auto';

      // Ensure popup content is interactive
      const popupContent = popupElement.querySelector('.mapboxgl-popup-content');
      if (popupContent) {
        (popupContent as HTMLElement).style.pointerEvents = 'auto';
      }
    }

    // Store the new popup in the ref
    popupRef.current = newPopup;

    // Set up the close event handler
    newPopup.on("close", () => {
      console.log("Data layer popup close event triggered");
      if (popupRef.current === newPopup) {
        popupRef.current = null;
      }
    });

    // Additional event listeners for debugging
    newPopup.on("open", () => {
      console.log("Data layer popup opened");
    });

    setLayerName(layer.name);
    setData(feature.properties);
    handleOpenDrawer();
  };

  const setupClickHandler = (layer: Layer, layerId: string): void => {
    if (!map.current) return;

    console.log("Setting up click handler for layer ID:", layerId);

    map.current.on("click", layerId, (e) => {
      console.log(`Click detected on layer ${layerId}:`, e);

      if (!map.current) return;

      // Prevent event bubbling
      e.preventDefault();
      e.originalEvent?.stopPropagation();

      try {
        if (map.current.getLayer("base_layer")) {
          const baseResults = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });
          if (baseResults.length > 0) {
            console.log('Facility features found:', baseResults);
            return; // Ignore clicks on facility features
          }
        }
      } catch (error) {
        console.warn("Error querying facility layers:", error);
      }

      // Check if we have GeoJSON layer features
      const dataLayerFeatures = e.features || [];
      console.log('Data layer features:', dataLayerFeatures);

      // Handle data layer click
      if (dataLayerFeatures.length > 0) {
        console.log('Creating popup for data layer feature:', dataLayerFeatures[0]);
        createPopup(dataLayerFeatures[0] as Feature, e.lngLat, layer);
      } else {
        console.log('No data layer features found at click point');
      }
    });
  };

  const setupCursorHandlers = (layerId: string): void => {
    if (!map.current) return;

    map.current.on("mouseenter", layerId, (e) => {
      if (map.current) {
        try {
          const facilityFeatures = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });

          if (facilityFeatures.length === 0) {
            map.current.getCanvas().style.cursor = "pointer";
          }
        } catch (error) {
          // Ignore errors
        }
      }
    });

    map.current.on("mouseleave", layerId, () => {
      if (map.current) {
        const canvas = map.current.getCanvas();
        if (canvas.style.cursor === "pointer") {
          canvas.style.cursor = "";
        }
      }
    });
  };

  // Updated function to fetch and add GeoJSON layer with proper choropleth handling
  const addGeoJsonLayerToMap = async (
    layerId: string,
    layer: Layer,
    geoJsonUrl: string
  ): Promise<void> => {
    if (!map.current) return;

    try {
      // Add authentication headers
      const headers: HeadersInit = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };

      if (typeof window !== 'undefined') {
        const authToken = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }
      }

      // Fetch the GeoJSON data
      const response = await fetch(geoJsonUrl, {
        method: 'GET',
        headers,
        cache: 'no-cache',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch GeoJSON: ${response.status} ${response.statusText}`);
      }

      const geoJsonData = await response.json();
      console.log('Fetched GeoJSON data:', geoJsonData);

      if (!geoJsonData.features || geoJsonData.features.length === 0) {
        console.warn(`No features found for layer ${layerId}`);
        return;
      }

      // Add the GeoJSON source
      map.current.addSource(layerId, {
        type: 'geojson',
        data: geoJsonData
      });

      const choropleth = geoJsonData.metadata?.choropleth;
      let layerStyle: mapboxgl.FillPaint;

      // Check if choropleth is enabled and has all required properties
      if (choropleth?.enabled &&
        choropleth.property_name &&
        choropleth.colors &&
        choropleth.breaks &&
        choropleth.colors.length === 6 &&
        choropleth.breaks.length === 5) {

        console.log('Using choropleth styling:', choropleth);

        // Debug: Check if features have the required property
        if (geoJsonData.features.length > 0) {
          const sampleFeature = geoJsonData.features[0];
          const hasProperty = sampleFeature.properties &&
            sampleFeature.properties.hasOwnProperty(choropleth.property_name);

          console.log(`Sample feature properties:`, sampleFeature.properties);
          console.log(`Looking for property: ${choropleth.property_name}`);
          console.log(`Property exists: ${hasProperty}`);

          if (hasProperty) {
            console.log(`Sample value: ${sampleFeature.properties[choropleth.property_name]}`);
          }
        }

        try {
          // Use choropleth styling with raw property values
          layerStyle = {
            "fill-color": [
              "step",
              ["get", choropleth.property_name],
              choropleth.colors[0], // Default color (< first break)
              choropleth.breaks[0], choropleth.colors[1],
              choropleth.breaks[1], choropleth.colors[2],
              choropleth.breaks[2], choropleth.colors[3],
              choropleth.breaks[3], choropleth.colors[4],
              choropleth.breaks[4], choropleth.colors[5]  // Highest color (>= last break)
            ],
            'fill-opacity': 0.6
          };

          console.log(`Successfully configured choropleth for ${choropleth.property_name}`);
          console.log(`Using breaks:`, choropleth.breaks);

        } catch (error) {
          console.error('Error configuring choropleth styling:', error);
          // Fall back to default styling
          layerStyle = {
            "fill-color": "#3388ff",
            'fill-opacity': 0.6
          };
        }
      } else {
        console.log(`No valid choropleth configuration for layer ${layerId}, using default styling`);
        if (choropleth?.enabled === false) {
          console.log('Choropleth explicitly disabled:', choropleth.message);
        }

        // Use default color styling
        layerStyle = {
          "fill-color": "#3388ff",
          'fill-opacity': 0.6
        };
      }

      let legendTitle = geoJsonData.metadata?.layer_name || layer.name;

      // Add fill layer with the determined styling
      map.current.addLayer({
        id: layerId,
        type: "fill",
        source: layerId,
        paint: layerStyle,
        metadata: {
          name: legendTitle,
          // unit: geoJsonData.metadata?.unit || '',
          // labels: {}
        }
      });

      // Add outline layer on top
      map.current.addLayer({
        id: `${layerId}-outline`,
        type: "line",
        source: layerId,
        paint: {
          'line-color': '#ffffff',
          'line-width': 1.5,
          'line-opacity': 0.9
        },
      });

      // Update legend based on styling type
      updateLegend(layerId, legendTitle, choropleth);

      // IMPORTANT: Move facility layer to top AFTER adding our layers
      ensureFacilityLayerOnTop();

      console.log(`Successfully added layer ${layerId} to map`);

    } catch (error) {
      console.error(`Error loading GeoJSON for layer ${layerId}:`, error);
    }
  };

  // Initialize map handlers on load
  if (map.current) {
    map.current.on("load", () => {
      setMapLoaded(true);
    });
  }

  // API for controlling layers
  return {
    loadLayer: async (layers: any[], layerId: string): Promise<void> => {
      if (!map.current) return;

      console.log("Request to load layer:", layers);

      // Prevent concurrent loading of the same layer
      if (loadingLayers.has(layerId)) {
        console.warn(`Layer ${layerId} is already being loaded, skipping duplicate request`);
        return;
      }

      console.log(`Loading layer: ${layerId}`);
      // Dispatch loading start event
      window.dispatchEvent(new CustomEvent('layer-loading-start', {
        detail: {
          layerId,
          timestamp: Date.now()
        }
      }));

      loadingLayers.add(layerId); // Mark as being loaded

      try {
        // Find the layer configuration in the hierarchical structure
        let layer: any = null;
        let layerName = `Layer ${layerId}`;

        // Search through the hierarchical structure
        for (const l1Item of layers) {
          if (l1Item.l2_levels && Array.isArray(l1Item.l2_levels)) {
            const foundL2 = l1Item.l2_levels.find((l2: any) =>
              l2.layer_id?.toString() === layerId.toString()
            );

            if (foundL2) {
              layer = {
                id: layerId,
                name: foundL2.l2_v_label || foundL2.l2_name || `Layer ${layerId}`,
                type: 'fill' as const,
                l1_info: {
                  id: l1Item.l1_id,
                  name: l1Item.l1_name,
                  value: l1Item.l1_v_value,
                  label: l1Item.l1_v_label
                },
                l2_info: foundL2
              };
              layerName = layer.name;
              break;
            }
          }
        }

        // Fallback if not found in hierarchical structure
        if (!layer) {
          layer = {
            id: layerId,
            name: layerName,
            type: 'fill' as const
          };
        }

        // Hide all existing layers
        loadedSources.forEach((existingLayerId) => {
          if (map.current?.getLayer(existingLayerId)) {
            map.current.setLayoutProperty(existingLayerId, "visibility", "none");
          }
          if (map.current?.getLayer(`${existingLayerId}-outline`)) {
            map.current.setLayoutProperty(`${existingLayerId}-outline`, "visibility", "none");
          }
        });

        // Check if layer already loaded
        if (loadedSources.has(layerId)) {
          if (map.current.getLayer(layerId)) {
            map.current.setLayoutProperty(layerId, "visibility", "visible");
          }
          if (map.current.getLayer(`${layerId}-outline`)) {
            map.current.setLayoutProperty(`${layerId}-outline`, "visibility", "visible");
          }

          // Re-update legend for already loaded layer
          updateLegend(layerId, layer.name);
          ensureFacilityLayerOnTop();

          console.log("Layer already loaded, made visible:", layerId);

          return;
        }

        // Remove existing layer if it exists
        try {
          if (map.current.getLayer(layerId)) {
            map.current.removeLayer(layerId);
          }
          if (map.current.getLayer(`${layerId}-outline`)) {
            map.current.removeLayer(`${layerId}-outline`);
          }
          if (map.current.getSource(layerId)) {
            map.current.removeSource(layerId);
          }
          loadedSources.delete(layerId);
        } catch (error) {
          console.warn(`Error removing existing layer ${layerId}:`, error);
        }

        // Always use direct GeoJSON with choropleth or default styling
        const geoJsonUrl = buildLayerUrl(layerId);
        await addGeoJsonLayerToMap(layerId, layer, geoJsonUrl);

        // Track as loaded
        loadedSources.add(layerId);

        // Set up event handlers
        setupClickHandler(layer, layerId);
        setupCursorHandlers(layerId);
        setupCursorHandlers(`${layerId}-outline`);

        ensureFacilityLayerOnTop();

        console.log(`Successfully loaded layer: ${layerId}`);

      } catch (error) {
        console.error("Error loading layer:", error);
        // Remove from loaded sources if it failed
        loadedSources.delete(layerId);
      } finally {
        // Always remove from loading set when done
        loadingLayers.delete(layerId);

        // Dispatch loading end event
        window.dispatchEvent(new CustomEvent('layer-loading-end', {
          detail: {
            layerId,
            timestamp: Date.now()
          }
        }));
      }
    },

    removeLegend,
    ensureFacilityLayerOnTop,
    removeExistingPopup, // Expose this method for external use

    // Additional utility methods
    getLoadedLayers: () => Array.from(loadedSources),
    removeLayer: (layerId: string) => {
      try {
        if (map.current?.getLayer(layerId)) {
          map.current.removeLayer(layerId);
        }
        if (map.current?.getLayer(`${layerId}-outline`)) {
          map.current.removeLayer(`${layerId}-outline`);
        }
        if (map.current?.getSource(layerId)) {
          map.current.removeSource(layerId);
        }
        loadedSources.delete(layerId);
      } catch (error) {
        console.warn(`Error removing layer ${layerId}:`, error);
      }
    }
  };
};

export default dataLayers;