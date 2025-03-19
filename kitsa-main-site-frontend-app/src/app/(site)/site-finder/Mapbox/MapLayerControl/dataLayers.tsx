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

// Constants - Removed the black color (#000000) for null values
const COLORS = [
  "#c3ccf1",
  "#7289dc",
  "#48e9ed",
  "#3ef436",
  "#e1e931",
  "#fd8015",
  "#ff0300",
  "#800026",
];

// Cache for quantile calculations
const quantileCache = new Map<string, number[]>();
// Cache for loaded GeoJSON data
const dataCache = new Map<string, any>();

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

// Helper functions
const calculateQuantiles = (
  features: Feature[] | undefined,
  propertyName: string
): number[] | null => {
  if (!features) return null;

  const values = features
    .map((f) => f.properties[propertyName])
    .filter((val) => val != null)
    .map((val) => parseFloat(parseFloat(val).toFixed(1)))
    .sort((a, b) => a - b);

  if (values.length === 0) return null;

  return Array.from({ length: 7 }, (_, i) => {
    const index = Math.floor(((i + 1) * values.length) / 8);
    return values[index];
  });
};

const dataLayers = (
  map: MutableRefObject<mapboxgl.Map | null>,
  layers: Layer[],
  setMapLoaded: Dispatch<SetStateAction<boolean>>,
  popupRef: MutableRefObject<mapboxgl.Popup | null>,
  setLayerName: Dispatch<SetStateAction<string | undefined>>,
  setData: Dispatch<SetStateAction<Record<string, any> | undefined>>,
  handleOpenDrawer: () => void
) => {
  const loadedSources = new Set<string>();
  let currentLegendControl: any = null;
  let isLoadingLayer = false;

  const getValueProperty = (layerId: string, cancerType?: string): string => {
    const prop = VALUE_PROPERTIES[layerId];
    return typeof prop === "function" ? prop(cancerType) : prop;
  };

  const getCachedQuantiles = (
    features: Feature[] | undefined,
    key: string,
    propertyName: string
  ): number[] | null => {
    const cacheKey = `${key}-${features?.length || 0}`;

    if (quantileCache.has(cacheKey)) {
      return quantileCache.get(cacheKey) || null;
    }

    const breaks = calculateQuantiles(features, propertyName);
    if (breaks) {
      quantileCache.set(cacheKey, breaks);
    }

    return breaks;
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

  const updateLegend = (layerId: string, breaks: number[] | null): void => {
    // Remove previous legend if exists
    removeLegend();

    if (!breaks || !map.current) return;

    // Create legend items based on the breaks and colors
    // Only showing the actual color ranges, without null values
    const legendItems = [
      {
        type: "gradient",
        colors: COLORS,
        labels: [
          `< ${breaks[0].toFixed(1)}`,
          ...breaks.map((b) => b.toFixed(1)),
          `> ${breaks[6].toFixed(1)}`,
        ],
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

    const content = `
      <span style="color: #000000;">${title}</span>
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
        const facilityFeatures = map.current.queryRenderedFeatures(e.point, {
          layers: ["base_layer"],
        });

        // If we clicked on a facility, don't show popup for data layer
        if (facilityFeatures.length > 0) {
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
    layerId: string,
    layerKey: string,
    layer: Layer,
    data: GeoJSON.FeatureCollection,
    propertyName: string,
    breaks: number[]
  ): void => {
    if (!map.current) return;

    // Filter out null values for display with proper null checking
    const filteredData = {
      ...data,
      features: data.features.filter((feature) => {
        if (!feature.properties) return false;

        const propertyValue = feature.properties[propertyName];
        return propertyValue !== null && propertyValue !== undefined;
      }),
    };

    map.current.addSource(layerKey, {
      type: "geojson",
      data: filteredData, // Use filtered data without null values
    });

    // Add fill layer with simplified paint property (no null handling needed)
    map.current.addLayer({
      id: layerKey,
      type: layer.type || "fill",
      source: layerKey,
      paint: {
        "fill-color": [
          "step",
          ["get", propertyName],
          COLORS[0],
          breaks[0],
          COLORS[1],
          breaks[1],
          COLORS[2],
          breaks[2],
          COLORS[3],
          breaks[3],
          COLORS[4],
          breaks[4],
          COLORS[5],
          breaks[5],
          COLORS[6],
          breaks[6],
          COLORS[7],
        ],
        "fill-opacity": 0.3,
      },
      metadata: {
        name: propertyName,
      },
    });

    // Add outline layer (also simplified)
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

      try {
        const layer = layers.find((l) => l.id === layerId);
        if (!layer) {
          isLoadingLayer = false;
          return;
        }

        const layerKey = cancerType ? `${layerId}-${cancerType}` : layerId;
        const propertyName = getValueProperty(layerId, cancerType);

        // Check if we already have this layer loaded
        if (loadedSources.has(layerKey)) {
          // Just update visibility and legend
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

          // Update legend using cached data
          const data = dataCache.get(layer.id);
          if (data) {
            const breaks = getCachedQuantiles(
              data.features as Feature[],
              layerKey,
              propertyName
            );
            updateLegend(layerKey, breaks);
          }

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

        // Calculate breaks for the legend
        const breaks = getCachedQuantiles(
          data.features as Feature[],
          layerKey,
          propertyName
        );

        // Add source and layers
        if (!map.current.getSource(layerKey) && breaks) {
          addLayerToMap(layerId, layerKey, layer, data, propertyName, breaks);
          updateLegend(layerKey, breaks);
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
    removeLegend,
    ensureFacilityLayerOnTop,
  };
};

export default dataLayers;
