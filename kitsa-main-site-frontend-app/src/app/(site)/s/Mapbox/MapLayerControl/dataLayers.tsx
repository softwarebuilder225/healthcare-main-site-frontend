"use client";

import {
  Layer,
  Feature,
  ValuePropertyMap,
  LegendControlOptions,
} from "@/types/sites/site-finder";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import LegendControl from "mapboxgl-legend";
import "mapboxgl-legend/dist/style.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";

// Import shared scaling utilities
import {
  COLORS,
  FIXED_BREAKS,
} from "./scaling";

// Property name mapping for vector tiles - using actual column names from your data
const VALUE_PROPERTIES: ValuePropertyMap = {
  "888": "claims", // Layer 888 uses "claims" property (matches CSV data)
  "889": "claims", // Layer 889 uses "claims" property (matches CSV data)
  // Add more layer_id mappings as needed based on your database columns
  // Available columns: claims, patients, fips_id, state_abbr, county_name_short, etc.
};

const dataLayers = (
  map: MutableRefObject<mapboxgl.Map | null>,
  layers: Layer[],
  setMapLoaded: Dispatch<SetStateAction<boolean>>,
  popupRef: MutableRefObject<mapboxgl.Popup | null>,
  setLayerName: Dispatch<SetStateAction<string | undefined>>,
  setData: Dispatch<SetStateAction<Record<string, any>>>,
  setLayerFullData: Dispatch<SetStateAction<Record<string, any>>>,
  handleOpenDrawer: () => void,
) => {
  const loadedSources = new Set<string>();
  let currentLegendControl: any = null;
  let isLoadingLayer = false;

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

    // Check if base_layer exists
    if (map.current.getLayer("base_layer")) {
      try {
        // Move facilities layer to the top
        map.current.moveLayer("base_layer");
      } catch (error) {
        console.warn("Error moving base_layer to top:", error);
      }
    }
  };

  const updateLegend = (layerId: string, layerName?: string): void => {
    // Remove previous legend if exists
    removeLegend();

    if (!map.current) return;

    // Create legend items based on the breaks and colors
    const legendItems = [
      {
        type: "gradient",
        colors: COLORS,
        title: layerName || `Layer ${layerId}`,
      },
    ];

    // Create and add the new legend control
    currentLegendControl = new LegendControl({
      legends: legendItems,
      layers: [layerId],
      highlight: true,
      showNullValues: false,
    } as LegendControlOptions);

    map.current.addControl(currentLegendControl, "bottom-right");
  };

  const popup = new mapboxgl.Popup({
    closeButton: true,
    closeOnClick: false,
  });

  const createPopup = (
    feature: Feature,
    lngLat: mapboxgl.LngLatLike,
    layer: Layer
  ): void => {
    if (!map.current) return;

    // Build popup content from feature properties
    let popupContent = '<div style="color: #000000; max-width: 300px;">';

    // Add title if available
    const titleFields = ['name', 'NAME', 'county', 'COUNTY', 'state', 'STATE'];
    const title = titleFields.find(field => feature.properties[field])
      ? feature.properties[titleFields.find(field => feature.properties[field])!]
      : 'Data Layer Feature';

    popupContent += `<strong style="font-size: 16px; margin-bottom: 8px; display: block;">${title}</strong>`;

    // Add all properties to popup (excluding geometry and internal properties)
    Object.entries(feature.properties).forEach(([key, value]) => {
      if (!key.startsWith('_') && key !== 'geometry' && value != null) {
        // Format the key for display (convert snake_case to Title Case)
        const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        // Format the value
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

    const newPopup = popup
      .setLngLat(lngLat)
      .setHTML(popupContent)
      .addTo(map.current);

    popupRef.current = newPopup;

    newPopup.on("close", () => {
      popupRef.current = null;
    });

    setLayerName(layer.name);
    setData(feature.properties);
    setLayerFullData(feature.properties);
    handleOpenDrawer();
  };

  const setupClickHandler = (layer: Layer, layerId: string, sourceLayer: string): void => {
    if (!map.current) return;

    map.current.on("click", layerId, (e) => {
      // Check if click hit a facility point first
      if (map.current) {
        // First check if we hit a cluster - BUT ONLY IF THESE LAYERS EXIST
        const clusterFeatures: mapboxgl.MapboxGeoJSONFeature[] = [];

        // Safely check if cluster layers exist before querying them
        try {
          if (map.current.getLayer("base_layer_clusters")) {
            const clusterResults = map.current.queryRenderedFeatures(e.point, {
              layers: ["base_layer_clusters"],
            });
            clusterFeatures.push(...clusterResults);
          }

          if (map.current.getLayer("base_layer_cluster_count")) {
            const countResults = map.current.queryRenderedFeatures(e.point, {
              layers: ["base_layer_cluster_count"],
            });
            clusterFeatures.push(...countResults);
          }
        } catch (error) {
          console.warn("Error querying cluster layers:", error);
        }

        // Check for facility features
        let facilityFeatures: mapboxgl.MapboxGeoJSONFeature[] = [];
        try {
          if (map.current.getLayer("base_layer")) {
            facilityFeatures = map.current.queryRenderedFeatures(e.point, {
              layers: ["base_layer"],
            });
          }
        } catch (error) {
          console.warn("Error querying facility layer:", error);
        }

        // If we clicked on a facility or cluster, don't show popup for data layer
        if (clusterFeatures.length > 0 || facilityFeatures.length > 0) {
          return;
        }
      }

      removeExistingPopup();

      if (e.features && e.features.length > 0) {
        createPopup(e.features[0] as Feature, e.lngLat, layer);
      }
    });
  };

  const setupCursorHandlers = (layerId: string): void => {
    if (!map.current) return;

    map.current.on("mouseenter", layerId, (e) => {
      if (map.current) {
        // Check if mouse is over a facility first
        try {
          const facilityFeatures = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });

          // Only change cursor if not over a facility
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
        // Only reset cursor if not over another interactive element
        const canvas = map.current.getCanvas();
        if (canvas.style.cursor === "pointer") {
          canvas.style.cursor = "";
        }
      }
    });
  };

  // Simplified function to build vector tile URL - no parameters needed
  const buildVectorTileUrl = (layerId: string): string => {
    if (typeof window === "undefined") {
      return `/api/site/layers/${layerId}.pbf`;
    }
    return `${window.location.origin}/api/site/layers/${layerId}.pbf`;
  };

  const addVectorTileLayerToMap = (
    layerId: string,
    layer: Layer,
    tileUrl: string,
    sourceLayer: string,
    propertyName?: string
  ): void => {
    if (!map.current) return;

    console.log(`Adding vector tile layer ${layerId} with URL: ${tileUrl}`);

    // Add the vector tile source
    map.current.addSource(layerId, {
      type: 'vector',
      tiles: [tileUrl],
      minzoom: 0,
      maxzoom: 14
    });

    // Determine the style based on property name and data
    // Start with a simple solid color for debugging, then add data-driven styling
    let fillColor: any = COLORS[2]; // Default orange color
    
    if (propertyName && propertyName !== 'value') {
      // Use data-driven styling for known properties like 'claims'
      fillColor = [
        'case',
        ['!=', ['get', propertyName], null],
        [
          'interpolate',
          ['linear'],
          ['get', propertyName],
          0, COLORS[0],     // 0 claims = lightest color
          1, COLORS[1],     // 1 claim
          5, COLORS[2],     // 5 claims
          10, COLORS[3],    // 10 claims
          25, COLORS[4],    // 25 claims  
          50, COLORS[5],    // 50 claims
          100, COLORS[6],   // 100 claims
          200, COLORS[7]    // 200+ claims = darkest color
        ],
        COLORS[2] // Fallback color if property is null/missing
      ];
    }

    console.log(`Adding layer ${layerId} with:`, {
      sourceLayer,
      propertyName,
      fillColor: typeof fillColor === 'string' ? fillColor : 'data-driven-interpolation',
      tileUrl
    });

    // Add fill layer
    map.current.addLayer({
      id: layerId,
      type: "fill",
      source: layerId,
      'source-layer': sourceLayer,
      paint: {
        'fill-color': fillColor,
        'fill-opacity': 0.7
      },
      metadata: {
        name: propertyName || 'value',
        sourceLayer: sourceLayer,
        originalProperty: propertyName,
      },
    });

    // Add outline layer
    map.current.addLayer({
      id: `${layerId}-outline`,
      type: "line",
      source: layerId,
      'source-layer': sourceLayer,
      paint: {
        'line-color': '#ffffff',
        'line-width': 1,
        'line-opacity': 0.8
      },
    });

    // Ensure facility layer stays on top
    ensureFacilityLayerOnTop();
  };

  // Initialize map handlers on load
  if (map.current) {
    map.current.on("load", () => {
      setMapLoaded(true);
    });
  }

  // API for controlling layers - simplified to work with unique layer_id
  return {
    loadLayer: async (layerId: string): Promise<void> => {
      console.log('Loading vector tile layer:', layerId);

      if (!map.current || isLoadingLayer) return;

      isLoadingLayer = true;

      try {
        // Find the layer configuration (if available)
        const layer = layers.find((l: any) => l.id === layerId) || {
          id: layerId,
          name: `Layer ${layerId}`,
          type: 'fill' as const
        };

        // First, hide all existing layers
        loadedSources.forEach((existingLayerId) => {
          if (map.current?.getLayer(existingLayerId)) {
            map.current.setLayoutProperty(
              existingLayerId,
              "visibility",
              "none"
            );
          }
          if (map.current?.getLayer(`${existingLayerId}-outline`)) {
            map.current.setLayoutProperty(
              `${existingLayerId}-outline`,
              "visibility",
              "none"
            );
          }
        });

        // Check if we already have this layer loaded
        if (loadedSources.has(layerId)) {
          // Just update visibility
          if (map.current.getLayer(layerId)) {
            map.current.setLayoutProperty(layerId, "visibility", "visible");
          }
          if (map.current.getLayer(`${layerId}-outline`)) {
            map.current.setLayoutProperty(
              `${layerId}-outline`,
              "visibility",
              "visible"
            );
          }

          // Update legend
          updateLegend(layerId, layer.name);

          // Ensure facility layer is on top
          ensureFacilityLayerOnTop();

          isLoadingLayer = false;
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

        // Build the vector tile URL - simplified, no parameters needed
        const tileUrl = buildVectorTileUrl(layerId);

        // The source layer name should match what the backend creates
        // Backend uses str(layer_id) as the layer name in mapbox_vector_tile.encode()
        const sourceLayer = layerId;

        // Get the property name for styling
        const propertyValue = VALUE_PROPERTIES[layerId] || 'value';
        const propertyName = typeof propertyValue === 'function' ? propertyValue() : propertyValue;

        // Add the vector tile layer to map
        addVectorTileLayerToMap(
          layerId,
          layer,
          tileUrl,
          sourceLayer,
          propertyName
        );

        // Update legend
        updateLegend(layerId, layer.name);

        // Track this source as loaded
        loadedSources.add(layerId);

        // Set up event handlers
        setupClickHandler(layer, layerId, sourceLayer);
        setupCursorHandlers(layerId);
        setupCursorHandlers(`${layerId}-outline`);

        // Ensure facility layer stays on top
        ensureFacilityLayerOnTop();

        console.log(`Successfully loaded vector tile layer: ${layerId}`);

      } catch (error) {
        console.error("Error loading vector tile layer:", error);
      } finally {
        isLoadingLayer = false;
      }
    },

    removeLegend,
    ensureFacilityLayerOnTop,
  };
};

export default dataLayers;