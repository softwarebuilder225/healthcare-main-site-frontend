"use client";

import { Layer, Feature, ValuePropertyMap, TitlePropertyMap, LegendControlOptions } from "@/types/sitefinder";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import LegendControl from "mapboxgl-legend";
import "mapboxgl-legend/dist/style.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";

// Constants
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

  const updateLegend = (layerId: string, breaks: number[] | null): void => {
    // Remove previous legend if exists
    removeLegend();

    if (!breaks || !map.current) return;

    // Create legend items based on the breaks and colors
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
      highlight: true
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
      removeExistingPopup();

      if (e.features && e.features.length > 0) {
        createPopup(e.features[0] as Feature, e.lngLat, layer);
      }
    });
  };

  const setupCursorHandlers = (layerId: string): void => {
    if (!map.current) return;

    map.current.on("mouseenter", layerId, () => {
      if (map.current) {
        map.current.getCanvas().style.cursor = "pointer";
      }
    });

    map.current.on("mouseleave", layerId, () => {
      if (map.current) {
        map.current.getCanvas().style.cursor = "";
      }
    });
  };

  const setupLayerHandlers = (): void => {
    layers.forEach((layer) => {
      setupClickHandler(layer, layer.id);
      setupCursorHandlers(layer.id);
      setupCursorHandlers(`${layer.id}-outline`);
    });
  };

  const addLayerToMap = (
    layerId: string,
    layerKey: string,
    layer: Layer,
    propertyName: string,
    breaks: number[]
  ): void => {
    if (!map.current) return;

    map.current.addSource(layerKey, {
      type: "geojson",
      data: layer.data,
    });

    // Add fill layer
    map.current.addLayer({
      id: layerKey,
      type: layer.type || "fill",
      source: layerKey,
      paint: {
        "fill-color": [
          "case",
          ["==", ["get", propertyName], null],
          "#000000",
          [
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
        ],
        "fill-opacity": 0.3,
      },
      metadata: {
        name: propertyName,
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
  };

  // Initialize map handlers on load
  if (map.current) {
    map.current.on("load", () => {
      setupLayerHandlers();
      setMapLoaded(true);
    });
  }

  // API for controlling layers
  return {
    loadLayer: (layerId: string, cancerType?: string): void => {
      if (!map.current) return;

      const layer = layers.find((l) => l.id === layerId);
      if (!layer) return;

      const layerKey = cancerType ? `${layerId}-${cancerType}` : layerId;
      const propertyName = getValueProperty(layerId, cancerType);
      const breaks = getCachedQuantiles(
        layer?.data?.features as Feature[],
        layerKey,
        propertyName
      );

      // Update legend even if layer already exists
      if (loadedSources.has(layerKey)) {
        updateLegend(layerKey, breaks);
        return;
      }

      // Add source and layers if not already added
      if (!map.current.getSource(layerKey) && breaks) {
        addLayerToMap(layerId, layerKey, layer, propertyName, breaks);
        updateLegend(layerKey, breaks);
        loadedSources.add(layerKey);
      }

      // Ensure handlers are set up
      setupClickHandler(layer, layerKey);
      setupCursorHandlers(layerKey);
      setupCursorHandlers(`${layerKey}-outline`);
    },
    removeLegend,
  };
};

export default dataLayers;
