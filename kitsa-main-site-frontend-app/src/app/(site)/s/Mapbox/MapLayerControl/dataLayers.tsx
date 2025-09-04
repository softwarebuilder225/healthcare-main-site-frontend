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

// Import shared scaling utilities
import {
  COLORS,
} from "./scaling";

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

  // Function to detect numeric properties that could be used for styling
  const detectNumericProperties = (features: any[]): string[] => {
    if (!features || features.length === 0) return [];

    const numericProps: string[] = [];
    const sampleFeature = features[0];

    if (!sampleFeature?.properties) return [];

    Object.entries(sampleFeature.properties).forEach(([key, value]) => {
      // Skip geometry and ID fields
      if (key === 'geometry' || key.toLowerCase().includes('id') || key.startsWith('_')) {
        return;
      }

      // Check if this property has numeric values across multiple features
      const numericValues = features
        .slice(0, Math.min(10, features.length)) // Sample first 10 features
        .map(f => f.properties?.[key])
        .filter(v => v !== null && v !== undefined && !isNaN(Number(v)));

      // If at least 50% of sampled features have numeric values for this property
      const numericRatio = numericValues.length / Math.min(10, features.length);
      if (numericRatio >= 0.5) {
        numericProps.push(key);
      }
    });

    console.log(`Detected numeric properties for styling:`, numericProps);
    return numericProps;
  };

  // Function to get property range for styling
  const getPropertyRange = (features: any[], propertyName: string): { min: number; max: number } => {
    const values = features
      .map(f => f.properties?.[propertyName])
      .filter(v => v !== null && v !== undefined && !isNaN(Number(v)))
      .map(v => Number(v));

    if (values.length === 0) {
      return { min: 0, max: 1 };
    }

    return {
      min: Math.min(...values),
      max: Math.max(...values)
    };
  };

  const updateLegend = (layerId: string, layerName?: string, propertyName?: string): void => {
    removeLegend();

    if (!map.current) return;

    const legendTitle = propertyName
      ? `${layerName || `Layer ${layerId}`} (${propertyName})`
      : layerName || `Layer ${layerId}`;

    const legendItems = [
      {
        type: "gradient",
        colors: COLORS,
        title: legendTitle,
      },
    ];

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

    let popupContent = '<div style="color: #000000; max-width: 300px;">';

    // Add title
    const titleFields = ['name', 'NAME', 'county', 'COUNTY', 'state', 'STATE', 'title'];
    const title = titleFields.find(field => feature.properties[field])
      ? feature.properties[titleFields.find(field => feature.properties[field])!]
      : 'Layer Feature';

    popupContent += `<strong style="font-size: 16px; margin-bottom: 8px; display: block;">${title}</strong>`;

    // Add all properties to popup
    Object.entries(feature.properties).forEach(([key, value]) => {
      if (!key.startsWith('_') && key !== 'geometry' && value != null) {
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

      // Query all features at the click point across all visible layers
      const allFeatures = map.current.queryRenderedFeatures(e.point);
      console.log('All features at click point:', allFeatures);

      // Check for facility features first
      const facilityFeatures: mapboxgl.MapboxGeoJSONFeature[] = [];

      try {
        if (map.current.getLayer("base_layer")) {
          const baseResults = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });
          facilityFeatures.push(...baseResults);
        }
      } catch (error) {
        console.warn("Error querying facility layers:", error);
      }

      // Check if we have GeoJSON layer features
      const dataLayerFeatures = e.features || [];
      console.log('Data layer features:', dataLayerFeatures);

      // Priority: Facilities > Clusters > Data layers
      if (facilityFeatures.length > 0) {
        console.log('Facility click detected, skipping data layer popup');
        return;
      }

      // Handle data layer click
      if (dataLayerFeatures.length > 0) {
        console.log('Creating popup for data layer feature:', dataLayerFeatures[0]);
        removeExistingPopup();
        createPopup(dataLayerFeatures[0] as Feature, e.lngLat, layer);
      } else {
        console.log('No data layer features found at click point');
      }
    });

    // Add click handler to the map itself for debugging
    map.current.on("click", (e) => {
      console.log('Map click at:', e.lngLat);
      const features = map.current?.queryRenderedFeatures(e.point);
      console.log('All rendered features at click:', features);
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

  // Function to build URLs - prefer direct GeoJSON from backend
  const buildLayerUrl = (layerId: string): string => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL;
    const url = `${backendUrl?.replace(/\/+$/, "")}/layers/map/${layerId}.geojson`;
    return url;
  };

  // Function to fetch and add GeoJSON layer to map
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

      // Detect numeric properties for styling
      const numericProperties = detectNumericProperties(geoJsonData.features);
      console.log("******************************** numericProperties: ", numericProperties)
      const stylingProperty = numericProperties[0]; // Use first numeric property found

      console.log(`Using property "${stylingProperty}" for layer ${layerId} styling`);

      // Add the GeoJSON source
      map.current.addSource(layerId, {
        type: 'geojson',
        data: geoJsonData
      });

      // Determine styling
      let fillColor: any = COLORS[2]; // Default color

      if (stylingProperty && numericProperties.length > 0) {
        const { min, max } = getPropertyRange(geoJsonData.features, stylingProperty);

        // Create interpolation based on actual data range
        fillColor = [
          'case',
          ['!=', ['get', stylingProperty], null],
          [
            'interpolate',
            ['linear'],
            ['get', stylingProperty],
            min, COLORS[0],
            min + (max - min) * 0.2, COLORS[1],
            min + (max - min) * 0.4, COLORS[2],
            min + (max - min) * 0.6, COLORS[3],
            min + (max - min) * 0.8, COLORS[4],
            max, COLORS[5]
          ],
          COLORS[2] // Fallback color
        ];

        console.log(`Applied data-driven styling for ${stylingProperty} with range: ${min}-${max}`);
      }

      // Add fill layer BEFORE outline layer to ensure proper layering
      map.current.addLayer({
        id: layerId,
        type: "fill",
        source: layerId,
        paint: {
          'fill-color': fillColor,
          'fill-opacity': 0.6 // Slightly reduced opacity for better interaction
        },
        metadata: {
          name: stylingProperty || 'value',
          originalProperty: stylingProperty,
        },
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

      // Update legend with detected property
      updateLegend(layerId, layer.name, stylingProperty);

      // IMPORTANT: Move facility layer to top AFTER adding our layers
      // But ensure our data layer is clickable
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

        // Always use direct GeoJSON to avoid MVT conversion issues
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