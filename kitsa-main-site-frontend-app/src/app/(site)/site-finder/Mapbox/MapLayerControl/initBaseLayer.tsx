"use client";

import { Feature } from "@/types/sitefinder";

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";

interface MapboxFeature extends GeoJSON.Feature {
  id?: string | number;
}

interface MapSourceData {
  _data?: {
    features: MapboxFeature[];
  };
}

const initBaseLayer = (
  map: MutableRefObject<mapboxgl.Map | null>,
  selectedFeatureRef: MutableRefObject<MapboxFeature | null>,
  setSelectedFeature: Dispatch<SetStateAction<MapboxFeature | null>>,
  data: GeoJSON.FeatureCollection | null
): void => {
  if (!map.current) return;

  // Set up style load event
  map.current.on("style.load", () => {
    if (!map.current) return;

    // Only add facility data if it's provided
    if (data) {
      // Check if the source already exists to prevent duplicate setup
      if (!map.current.getSource("base_layer")) {
        console.log(
          "Adding base_layer source and layer with",
          data.features.length,
          "features"
        );

        // Add the data source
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

        // Create popup for hover
        const popup = new mapboxgl.Popup({
          closeButton: false,
          closeOnClick: false,
        });

        // Set up interactions (click, mouseenter, mouseleave)
        map.current.on("click", "base_layer", (e) => {
          if (!map.current || !e.features || e.features.length === 0) return;

          const feature = e.features[0] as MapboxFeature;

          if (
            selectedFeatureRef.current &&
            selectedFeatureRef.current.id !== undefined
          ) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: selectedFeatureRef.current.id,
              },
              { selected: false }
            );
          }

          if (feature.id !== undefined) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: feature.id,
              },
              { selected: true }
            );
          }

          setSelectedFeature(feature);
        });

        // Click outside of features to deselect
        map.current.on("click", (e) => {
          if (!map.current) return;

          // Check if the click didn't hit a feature
          const features = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });
          if (
            features.length === 0 &&
            selectedFeatureRef.current &&
            selectedFeatureRef.current.id !== undefined
          ) {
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
          if (!map.current || !e.features || e.features.length === 0) return;

          const feature = e.features[0] as MapboxFeature;

          if (feature.id !== undefined) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: feature.id,
              },
              { highlight: true }
            );
          }

          map.current.getCanvas().style.cursor = "pointer";

          if (feature.geometry.type !== "Point") return;

          const coordinates = feature.geometry.coordinates as [number, number];

          // Create a copy to avoid modifying the original coordinates
          let popupCoordinates: [number, number] = [...coordinates];

          const facility_name_id =
            feature.properties?.facility_name_id || "Not available";
          const name = feature.properties?.name || "Not available";

          // Ensure the popup appears in the right place
          while (Math.abs(e.lngLat.lng - popupCoordinates[0]) > 180) {
            popupCoordinates[0] +=
              e.lngLat.lng > popupCoordinates[0] ? 360 : -360;
          }

          const content = `
              <div style="padding: 8px; font-family: Arial, sans-serif;">
                <div style="font-weight: bold; margin-bottom: 5px;">
                  <span style="color: #000000;">${name}</span>
                </div>
                <div style="margin-bottom: 5px;">
                  <span style="color: #000000;">${facility_name_id}</span>
                </div>
              </div>
            `;

          popup.setLngLat(popupCoordinates).setHTML(content).addTo(map.current);
        });

        // Remove highlight on mouse leave
        map.current.on("mouseleave", "base_layer", (e) => {
          popup.remove();
          if (!map.current || !e.features) return;

          // Clear any highlighted state from all features
          const highlightedFeatureId = e.features[0]?.id;

          if (highlightedFeatureId !== undefined) {
            map.current.setFeatureState(
              {
                source: "base_layer",
                id: highlightedFeatureId,
              },
              { highlight: false }
            );
          }
          map.current.getCanvas().style.cursor = "";
        });

        // Ensure all highlights are cleared when mouse moves elsewhere
        map.current.on("mousemove", (e) => {
          if (!map.current) return;

          // Query to check if we're not over any feature
          const features = map.current.queryRenderedFeatures(e.point, {
            layers: ["base_layer"],
          });

          if (features.length === 0) {
            // Clear all highlights by getting source features
            const source = map.current.getSource(
              "base_layer"
            ) as unknown as MapSourceData;
            const sourceFeatures = source?._data?.features || [];

            sourceFeatures.forEach((feature) => {
              if (feature.id !== undefined) {
                if (map.current) {
                  map.current.setFeatureState(
                    {
                      source: "base_layer",
                      id: feature.id,
                    },
                    { highlight: false }
                  );
                }
              }
            });
          }
        });
      } else if (map.current.getSource("base_layer") && data) {
        // Source exists, but we have new data - update the source data
        console.log("Updating existing base_layer source");
        (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
          data
        );
      }
    } else {
      console.log("No facility data provided, skipping base_layer setup");
    }
  });

  // For cases where the map style is already loaded
  if (map.current.isStyleLoaded() && data) {
    console.log("Style already loaded, adding layers immediately");
    // Check if source exists
    if (!map.current.getSource("base_layer")) {
      try {
        map.current.addSource("base_layer", {
          type: "geojson",
          data: data,
        });

        // Add layer and other handlers
        // Note: You might want to extract this into a function to avoid code duplication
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
      } catch (e) {
        console.warn("Error adding source/layer:", e);
      }
    } else if (map.current.getSource("base_layer")) {
      // Update existing source with new data
      (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
        data
      );
    }
  }
};

export default initBaseLayer;
