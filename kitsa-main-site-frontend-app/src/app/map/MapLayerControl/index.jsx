"use client";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import "@mapbox-controls/styles/src/index.css";
import LegendControl from "mapboxgl-legend";
import "mapboxgl-legend/dist/style.css";

const colors = [
  "#c3ccf1",
  "#7289dc",
  "#48e9ed",
  "#3ef436",
  "#e1e931",
  "#fd8015",
  "#ff0300",
  "#800026",
];

// Modified mapLayerControl function in MapUtils.jsx
export const mapLayerControl = (
  map,
  layers,
  setMapLoaded,
  popupRef,
  setLayerName,
  setData,
  handleOpenDrawer
) => {
  // Load sources only when needed instead of all at once
  let loadedSources = new Set();
  let currentLegendControl = null;

  console.log('first loadedSource', loadedSources)

  const getValueProperty = (layerId, cancerType) => {
    switch (layerId) {
      case "us-states_provinces":
        return "density";
      case "2023-world-bank-indicators":
        return "Population";
      case "2015-2019-acs-cbsa":
        return "Pop per Square Mile";
      case "2015-2019-acs-counties":
        return "Pop per Square Mile";
      case "2016-2020-county-cancer-profile":
        return `${cancerType} per 100k`;
      case "2021-nvss-mortality":
        return "Deaths";
      case "2022-nvss-natality":
        return "Births";
    }
  };

  const memorizedCalculateQuantiles = (features, key, propertyName) => {
    // Use a simple caching mechanism
    if (!memorizedCalculateQuantiles.cache) {
      memorizedCalculateQuantiles.cache = {};
    }

    const cacheKey = `${key}-${features?.length || 0}`;
    if (memorizedCalculateQuantiles.cache[cacheKey]) {
      return memorizedCalculateQuantiles.cache[cacheKey];
    }

    // Your existing logic to calculate quantiles
    if (!features) return null;

    const values = [];
    for (let i = 0; i < features.length; i++) {
      const val = features[i].properties[propertyName];
      if (val != null) values.push(parseFloat(parseFloat(val).toFixed(1)));
    }

    if (values.length === 0) return null;
    values.sort((a, b) => a - b);

    const breaks = [];
    for (let i = 1; i <= 7; i++) {
      const index = Math.floor((i * values.length) / 8);
      breaks.push(values[index]);
    }

    // Cache the result
    memorizedCalculateQuantiles.cache[cacheKey] = breaks;
    return breaks;
  };

  // Function to remove existing popupRef
  const removeExistingPopup = () => {
    if (popupRef.current) {
      popupRef.current.remove();
      popupRef.current = null;
    }
  };

  map.current.on("load", () => {
    // Don't add any layers initially - we'll add them on demand
    // Setup click and hover handlers

    setupLayerHandlers();

    setMapLoaded(true);
  });

  // Move handlers to a separate function for clarity
  const setupLayerHandlers = () => {
    layers.forEach((layer) => {
      setupDynamicClickHandler(layer, layer.id);

      setupDynamicCursorHandlers(layer.id);
      setupDynamicCursorHandlers(`${layer.id}-outline`);
    });
  };

  // Set up click handlers for this specific layer
  const setupDynamicClickHandler = (layer, key) => {
    map.current.on("click", key, (e) => {
      removeExistingPopup();

      if (e.features.length > 0) {
        const feature = e.features[0];
        let title;

        if (layer.id === "us-states_provinces") {
          title = feature.properties.name;
        } else if (layer.id === "2023-world-bank-indicators") {
          title = feature.properties["Country Name"];
        } else if (
          layer.id === "2015-2019-acs-cbsa" ||
          layer.id === "2015-2019-acs-counties"
        ) {
          title = feature.properties["Name"];
        } else if (layer.id === "2016-2020-county-cancer-profile") {
          title = feature.properties["NAME"];
        } else if (layer.id === "2021-nvss-mortality") {
          title = feature.properties["County"];
        } else if (layer.id === "2022-nvss-natality") {
          title = feature.properties["County of Residence"];
        }

        const newPopup = new mapboxgl.Popup({
          closeButton: true,
          closeOnClick: false,
        })
          .setLngLat(e.lngLat)
          .setHTML(title)
          .addTo(map.current);

        popupRef.current = newPopup;
        newPopup.on("close", () => {
          popupRef.current = null;
        });

        setLayerName(layer.name);
        setData(feature.properties);
        handleOpenDrawer();
      }
    });
  };

  const setupDynamicCursorHandlers = (key) => {
    map.current.on("mouseenter", key, () => {
      map.current.getCanvas().style.cursor = "pointer";
    });
    map.current.on("mouseleave", key, () => {
      map.current.getCanvas().style.cursor = "";
    });
  };

  const removeLegend = () => {
    if (currentLegendControl) {
      map.current.removeControl(currentLegendControl);
      currentLegendControl = null;
    }
  };

  const updateLegend = (layerId, breaks) => {

    // Remove previous legend if exists
    removeLegend()
  
    // Create legend items based on the breaks and colors
    const legendItems = [];
  
    // Add color items
    legendItems.push({
      type: "gradient",
      colors: colors,
      labels: [
        `< ${breaks[0].toFixed(1)}`,
        breaks[0].toFixed(1),
        breaks[1].toFixed(1),
        breaks[2].toFixed(1),
        breaks[3].toFixed(1),
        breaks[4].toFixed(1),
        breaks[5].toFixed(1),
        `> ${breaks[6].toFixed(1)}`
      ]
    });
    
    // Create and add the new legend control
    currentLegendControl = new LegendControl({
      legends: legendItems,
      layers: [layerId],
      highlight: true
    });
  
    map.current.addControl(currentLegendControl, "bottom-right");
  };

  // Function to load a layer on demand
  return {
    loadLayer: (layerId, cancerType = 'Breast') => {
      console.log('in loadLayer', layerId)
      const layer = layers.find((l) => l.id === layerId);

      const propertyName = getValueProperty(layerId, cancerType);
      const breaks = memorizedCalculateQuantiles(
        layer?.data?.features,
        layerId,
        propertyName
      );


      console.log('second loadedSource', loadedSources, layer)
      if (!layer || loadedSources.has(layerId)) {
        // Even if the layer is already loaded, we may need to update the legend
        if (loadedSources.has(layerId)) {
          updateLegend(layerId, breaks);
        }
        return;
      }

      // Add source if not already added
      if (!map.current.getSource(layerId)) {
        map.current.addSource(layerId, {
          type: "geojson",
          data: layer.data,
        });

        // Add fill layer
        map.current.addLayer({
          id: layerId,
          type: layer.type,
          source: layerId,
          paint: {
            "fill-color": [
              "case",
              ["==", ["get", propertyName], null],
              "#000000",
              [
                "step",
                ["get", propertyName],
                colors[0],
                breaks[0],
                colors[1],
                breaks[1],
                colors[2],
                breaks[2],
                colors[3],
                breaks[3],
                colors[4],
                breaks[4],
                colors[5],
                breaks[5],
                colors[6],
                breaks[6],
                colors[7],
              ],
            ],
            "fill-opacity": 0.7,
          },
          metadata: {
            name: propertyName
          }
        });

        // Add outline layer
        map.current.addLayer({
          id: `${layerId}-outline`,
          type: "line",
          source: layerId,
          paint: {
            "line-color": "#B42222",
            "line-width": 2,
          },
        });

        // Update the legend for the new layer
        updateLegend(layerId, breaks);

        console.log('last loadedSource', loadedSources)
        loadedSources.add(layerId);
        console.log('final loadedSource', loadedSources)
      }

      setupDynamicClickHandler(layer, layerId);
      setupDynamicCursorHandlers(layerId);
      setupDynamicCursorHandlers(`${layerId}-outline`);
    },
    removeLegend: removeLegend
  };
};
