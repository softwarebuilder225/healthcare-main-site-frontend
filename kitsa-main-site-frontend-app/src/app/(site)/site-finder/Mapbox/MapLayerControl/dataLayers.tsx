"use client";

import {
  Layer,
  Feature,
  ValuePropertyMap,
  TitlePropertyMap,
  LegendControlOptions,
} from "@/types/sitefinder";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import LegendControl from "mapboxgl-legend";
import "mapboxgl-legend/dist/style.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";

// Import shared scaling utilities
import {
  COLORS,
  FIXED_BREAKS,
  findMinMaxValues,
  determineOptimalScalingMethod,
  applyScaling,
} from "./scaling";

// Cache for loaded GeoJSON data
const dataCache = new Map<string, any>();
// Cache for min/max values
const valueRangeCache = new Map<string, { min: number; max: number }>();

// Property name mapping
const VALUE_PROPERTIES: ValuePropertyMap = {
  "us-states_provinces": "density",
  "2023-world-bank-indicators": "Population",
  "2015-2019-acs-cbsa": "Pop per Square Mile",
  "2015-2019-acs-counties": "Pop per Square Mile",
  "2016-2020-county-cancer-profile": (cancerType = "Breast") =>
    `${cancerType} per 100k`,
  "2021-nvss-mortality": "Deaths",
  "2022-nvss-natality": "Births",
};

// Title property mapping
const TITLE_PROPERTIES: TitlePropertyMap = {
  "us-states_provinces": "name",
  "2023-world-bank-indicators": "Country Name",
  "2015-2019-acs-cbsa": "Name",
  "2015-2019-acs-counties": "Name",
  "2016-2020-county-cancer-profile": "NAME",
  "2021-nvss-mortality": "County",
  "2022-nvss-natality": "County of Residence",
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
  initialCancerType: string
) => {
  const loadedSources = new Set<string>();
  let currentLegendControl: any = null;
  let isLoadingLayer = false;
  // Keep track of the current cancer type
  const currentCancerType = { current: initialCancerType };

  const getValueProperty = (layerId: string, cancerType?: string): string => {
    // Use the provided cancer type or the current one
    const effectiveCancerType = cancerType || currentCancerType.current;
    const prop = VALUE_PROPERTIES[layerId];
    return typeof prop === "function" ? prop(effectiveCancerType) : prop;
  };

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

  const updateLegend = (layerId: string): void => {
    // Remove previous legend if exists
    removeLegend();

    if (!map.current) return;

    // Create legend items based on the breaks and colors
    // Only showing the actual color ranges, without null values
    const legendItems = [
      {
        type: "gradient",
        colors: COLORS,
      },
    ];

    // Create and add the new legend control
    currentLegendControl = new LegendControl({
      legends: legendItems,
      layers: [layerId],
      highlight: true,
      // Exclude null values from the legend
      nullValueColor: undefined,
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

    const titleProperty = TITLE_PROPERTIES[layer.id];
    const title = feature.properties[titleProperty];

    // Get value information to display in popup - use the current cancer type
    const propertyName = getValueProperty(layer.id, currentCancerType.current);
    const originalValue = feature.properties[propertyName];
    const normalizedValue = feature.properties[`${propertyName}_percentile`];

    // Remove the scaling method variable, we won't be using it
    // const scalingMethod = feature.properties[`${propertyName}_scaling`];

    // Format the popup to include both original and normalized values
    // Remove the scaling method information from the popup
    const content = `
      <div style="color: #000000;">
        <strong>${title}</strong>
        <br>
        <span>Original value: ${
          originalValue !== undefined
            ? parseFloat(originalValue).toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })
            : "N/A"
        }</span>
        <br>
        <span>Percentile: ${
          normalizedValue !== undefined
            ? parseFloat(normalizedValue).toFixed(1) + "%"
            : "N/A"
        }</span>
      </div>
    `;

    const newPopup = popup
      .setLngLat(lngLat)
      .setHTML(content)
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
          // Continue execution even if there's an error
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
          // Continue execution even if there's an error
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
        const facilityFeatures = map.current.queryRenderedFeatures(e.point, {
          layers: ["base_layer"],
        });

        // Only change cursor if not over a facility
        if (facilityFeatures.length === 0) {
          map.current.getCanvas().style.cursor = "pointer";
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

  // Async function to fetch layer data
  const fetchLayerData = async (
    layer: Layer
  ): Promise<GeoJSON.FeatureCollection | null> => {
    if (!layer.dataPath) return null;

    // Return cached data if available
    if (dataCache.has(layer.id)) {
      return dataCache.get(layer.id);
    }

    try {
      const response = await fetch(layer.dataPath);
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.statusText}`);
      }

      const data = await response.json();
      // Cache the fetched data
      dataCache.set(layer.id, data);
      return data;
    } catch (error) {
      console.error(`Error loading layer data for ${layer.id}:`, error);
      return null;
    }
  };

  const addLayerToMap = (
    layerKey: string,
    layer: Layer,
    data: GeoJSON.FeatureCollection,
    propertyName: string
  ): void => {
    if (!map.current) return;

    // Find min and max values for normalization
    const { min, max } = findMinMaxValues(
      data.features as Feature[],
      propertyName
    );

    // Store min/max values in cache
    valueRangeCache.set(`${layerKey}-${propertyName}`, { min, max });

    // Extract and sort all values for quantile calculation if needed
    const allValues = data.features
      .map((feature) => feature.properties?.[propertyName])
      .filter((val) => val != null)
      .map((val) => parseFloat(val))
      .filter((val) => !isNaN(val))
      .sort((a, b) => a - b);

    // Choose the scaling method based on data characteristics
    const scalingMethod = determineOptimalScalingMethod(min, max, allValues);
    console.log(
      `Using ${scalingMethod} scaling for layer ${layerKey} with min: ${min}, max: ${max}`
    );

    // Create a normalized version of the data with percentage values (0-100%)
    const normalizedData = {
      ...data,
      features: data.features
        .map((feature) => {
          if (feature.properties && feature.properties[propertyName] != null) {
            const originalValue = parseFloat(feature.properties[propertyName]);
            if (!isNaN(originalValue)) {
              // Apply the selected scaling method using shared utility
              const normalizedPercentage = applyScaling(
                originalValue,
                min,
                max,
                scalingMethod,
                allValues
              );

              // Store both the original and normalized values
              return {
                ...feature,
                properties: {
                  ...feature.properties,
                  // Add a new property with the normalized percentage value
                  [`${propertyName}_percentile`]: normalizedPercentage,
                  // Also store which scaling method was used
                  [`${propertyName}_scaling`]: scalingMethod,
                },
              };
            }
          }
          return feature;
        })
        .filter(
          (feature) =>
            feature.properties &&
            feature.properties[`${propertyName}_percentile`] !== undefined
        ),
    };

    // Add the source with normalized data
    map.current.addSource(layerKey, {
      type: "geojson",
      data: normalizedData,
    });

    // Add fill layer using the normalized percentage values
    map.current.addLayer({
      id: layerKey,
      type: layer.type || "fill",
      source: layerKey,
      paint: {
        "fill-color": [
          "step",
          ["get", `${propertyName}_percentile`], // Use the normalized property
          COLORS[0],
          FIXED_BREAKS[0],
          COLORS[1],
          FIXED_BREAKS[1],
          COLORS[2],
          FIXED_BREAKS[2],
          COLORS[3],
          FIXED_BREAKS[3],
          COLORS[4],
          FIXED_BREAKS[4],
          COLORS[5],
          FIXED_BREAKS[5],
          COLORS[6],
          FIXED_BREAKS[6],
          COLORS[7],
        ],
        "fill-opacity": 0.3,
      },
      metadata: {
        name: propertyName,
        unit: "%",
        originalProperty: propertyName,
        normalizedProperty: `${propertyName}_percentile`,
        scalingMethod: scalingMethod,
        minValue: min,
        maxValue: max,
      },
    });

    // Add outline layer
    map.current.addLayer({
      id: `${layerKey}-outline`,
      type: "line",
      source: layerKey,
      paint: {
        "line-color": "#B42222",
        "line-width": 1,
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

  // API for controlling layers
  return {
    loadLayer: async (layerId: string, cancerType?: string): Promise<void> => {
      if (!map.current || isLoadingLayer) return;

      isLoadingLayer = true;

      // Update the current cancer type if provided
      if (cancerType) {
        currentCancerType.current = cancerType;
      }

      try {
        const layer = layers.find((l) => l.id === layerId);
        if (!layer) {
          isLoadingLayer = false;
          return;
        }

        // Use the current cancer type for the layer key
        const effectiveCancerType = cancerType || currentCancerType.current;
        const layerKey =
          layerId === "2016-2020-county-cancer-profile"
            ? `${layerId}-${effectiveCancerType}`
            : layerId;

        const propertyName = getValueProperty(layerId, effectiveCancerType);

        // First, hide all existing layers
        loadedSources.forEach((existingLayerKey) => {
          if (map.current?.getLayer(existingLayerKey)) {
            map.current.setLayoutProperty(
              existingLayerKey,
              "visibility",
              "none"
            );
          }
          if (map.current?.getLayer(`${existingLayerKey}-outline`)) {
            map.current.setLayoutProperty(
              `${existingLayerKey}-outline`,
              "visibility",
              "none"
            );
          }
        });

        // Check if we already have this layer loaded
        if (loadedSources.has(layerKey)) {
          // Just update visibility
          if (map.current.getLayer(layerKey)) {
            map.current.setLayoutProperty(layerKey, "visibility", "visible");
          }
          if (map.current.getLayer(`${layerKey}-outline`)) {
            map.current.setLayoutProperty(
              `${layerKey}-outline`,
              "visibility",
              "visible"
            );
          }

          // Update legend
          updateLegend(layerKey);

          // Ensure facility layer is on top
          ensureFacilityLayerOnTop();

          isLoadingLayer = false;
          return;
        }

        // Fetch the layer data
        const data = await fetchLayerData(layer);
        if (!data || !map.current) {
          isLoadingLayer = false;
          return;
        }

        setLayerFullData(data);

        // Add source and layers with normalized data
        if (!map.current.getSource(layerKey)) {
          addLayerToMap(layerKey, layer, data, propertyName);
          updateLegend(layerKey);
          loadedSources.add(layerKey);

          // Set up event handlers
          setupClickHandler(
            { ...layer, data }, // Attach the loaded data
            layerKey
          );
          setupCursorHandlers(layerKey);
          setupCursorHandlers(`${layerKey}-outline`);

          // Ensure facility layer stays on top
          ensureFacilityLayerOnTop();
        }
      } catch (error) {
        console.error("Error loading layer:", error);
      } finally {
        isLoadingLayer = false;
      }
    },

    // Method to update the current cancer type
    updateCancerType: (cancerType: string): void => {
      currentCancerType.current = cancerType;
      console.log(`Cancer type updated to: ${cancerType}`);
    },

    removeLegend,
    ensureFacilityLayerOnTop,

    // Helper to get the current cancer type (for debugging)
    getCurrentCancerType: () => currentCancerType.current,
  };
};

export default dataLayers;
