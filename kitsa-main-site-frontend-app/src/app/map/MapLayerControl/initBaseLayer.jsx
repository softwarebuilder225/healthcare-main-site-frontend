"use client";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";


export const initBaseLayer = (
  map,
  selectedFeatureRef,
  setSelectedFeature,
  data
) => {
  map.current.on("style.load", () => {
    map.current.addSource("base_layer", {
      type: "geojson",
      data: data,
    });
    // Add a layer for the research sites
    map.current.addLayer({
      id: "base_layer",
      source: "base_layer",
      type: "circle",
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
          4,
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
      },
    });

    const popup = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false
    });

    // Set up interactions (click, mouseenter, mouseleave)
    map.current.on("click", "base_layer", (e) => {
      const feature = e.features[0];

      if (selectedFeatureRef.current) {
        map.current.setFeatureState(
          {
            source: "base_layer",
            id: selectedFeatureRef.current.id,
          },
          { selected: false }
        );
      }

      map.current.setFeatureState(
        {
          source: "base_layer",
          id: feature.id,
        },
        { selected: true }
      );

      setSelectedFeature(feature);
    });

    // Click outside of features to deselect
    map.current.on("click", (e) => {
      // Check if the click didn't hit a feature
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });
      if (features.length === 0 && selectedFeatureRef.current) {
        map.current.setFeatureState(
          {
            source: "base_layer",
            id: selectedFeatureRef.current.id,
          },
          { selected: false }
        );
        setSelectedFeature(null);
      }
    });

    // Highlight on hover
    map.current.on("mouseenter", "base_layer", (e) => {
      const feature = e.features[0];

      map.current.setFeatureState(
        {
          source: "base_layer",
          id: feature.id,
        },
        { highlight: true }
      );

      map.current.getCanvas().style.cursor = "pointer";

      const coordinates = e.features[0].geometry.coordinates.slice();
      const facility_name_id = feature.properties.facility_name_id || 'Not available';
      const name = feature.properties.name || 'Not available';

      while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
        coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
      }

      const content = `
          <div style="padding: 8px; font-family: Arial, sans-serif;">
            <div style="font-weight: bold; margin-bottom: 5px;">
              <span style="color: #555;">Name:</span> ${name}
            </div>
            <div style="margin-bottom: 5px;">
              <span style="color: #555;">Address:</span> ${facility_name_id}
            </div>
          </div>
        `;

      popup.setLngLat(coordinates).setHTML(content).addTo(map.current);
    });

    // Remove highlight on mouse leave
    map.current.on("mouseleave", "base_layer", (e) => {
      // Clear any highlighted state from all features
      // This is more reliable than depending on the event features
      const highlightedFeatureId = e.features?.[0]?.id;

      if (highlightedFeatureId) {
        map.current.setFeatureState(
          {
            source: "base_layer",
            id: highlightedFeatureId,
          },
          { highlight: false }
        );
      }

      map.current.getCanvas().style.cursor = "";

      popup.remove();
    });

    // Ensure all highlights are cleared when mouse moves elsewhere
    map.current.on("mousemove", (e) => {
      // Query to check if we're not over any feature
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });
      if (features.length === 0) {
        // Clear all highlights by getting source features
        const sourceFeatures =
          map.current.getSource("base_layer")?._data?.features || [];
        sourceFeatures.forEach((feature) => {
          if (feature.id) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: feature.id,
              },
              { highlight: false }
            );
          }
        });
      }
    });
  });
};
