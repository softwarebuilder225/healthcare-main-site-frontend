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

// Function to build URLs
const buildLayerUrl = (layerId: string): string => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;
  const url = `${backendUrl?.replace(/\/+$/, "")}/layers/map/${layerId}.geojson`;
  return url;
};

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

    console.log("Creating popup with info:", popupInfo);

    let popupContent = '<div style="color: #000000; max-width: 300px;">';

    popupContent += `<strong style="font-size: 16px; margin-bottom: 8px; display: block;">${popupInfo["title"]}</strong>`;

    // Add all properties to popup
    Object.entries(popupInfo["fields"] || {}).forEach(([key, value]) => {
      if (key && !key.startsWith('_') && key !== 'geometry' && value != null) {
        const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        let displayValue = value;
        if (typeof value === 'number') {
          displayValue = value.toLocaleString('en-US', {
            maximumFractionDigits: 2,
          });
        }

        popupContent += `
          <div style="margin: 4px 0; border-bottom: 1px solid #eee; padding-bottom: 2px;">
            <span style="font-weight: 500; color: #555;">${displayKey}:</span> 
            <span style="color: #000;">${displayValue}</span>
          </div>
        `;
      }
    });

    popupContent += '</div>';

    // Create a NEW popup instance with proper settings
    const newPopup = new mapboxgl.Popup({
      closeButton: true,
      closeOnClick: true, // Fixed: Allow closing by clicking outside
      className: 'high-z-popup',
      maxWidth: '320px', // Optional: set max width
    })
      .setLngLat(lngLat)
      .setHTML(popupContent)
      .addTo(map.current);

    // Handle z-index more carefully
    const popupElement = newPopup.getElement();
    if (popupElement) {
      // Set z-index on the popup element
      popupElement.style.zIndex = '10000';

      // Ensure the close button is clickable
      const closeButton = popupElement.querySelector('.mapboxgl-popup-close-button');
      if (closeButton) {
        (closeButton as HTMLElement).style.pointerEvents = 'auto';
        (closeButton as HTMLElement).style.zIndex = '10001'; // Higher than popup
      }

      // Ensure popup content is interactive but allow click-through for close functionality
      const popupContent = popupElement.querySelector('.mapboxgl-popup-content');
      if (popupContent) {
        (popupContent as HTMLElement).style.pointerEvents = 'auto';
      }
    }

    // Store the new popup in the ref
    popupRef.current = newPopup;

    // Set up the close event handler
    newPopup.on("close", () => {
      console.log("Popup close event triggered");
      if (popupRef.current === newPopup) {
        popupRef.current = null;
      }
    });

    // Additional event listeners for debugging
    newPopup.on("open", () => {
      console.log("Popup opened");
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