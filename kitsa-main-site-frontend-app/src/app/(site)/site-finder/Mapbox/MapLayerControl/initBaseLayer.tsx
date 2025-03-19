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

  // Create popup outside of event handlers to reuse the same popup instance
  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 15, // Offset the popup from the point
    className: "facility-popup", // Custom class for styling
  });

  // Track the currently highlighted feature ID
  let currentHighlightedId: string | number | undefined = undefined;

  // Helper function to ensure base_layer stays on top
  const moveBaseLayerToTop = () => {
    if (!map.current || !map.current.getLayer("base_layer")) return;

    // Get all layers and find the highest z-index
    const style = map.current.getStyle();
    if (!style) return;

    const layers = style.layers || [];
    if (layers.length > 0) {
      try {
        // Move base_layer to the very top
        map.current.moveLayer("base_layer");
        // Also move outline layer if it exists
        if (map.current.getLayer("base_layer-outline")) {
          map.current.moveLayer("base_layer-outline");
        }
        console.log("Moved base_layer to top");
      } catch (error) {
        console.warn("Error moving base_layer to top:", error);
      }
    }
  };

  // Helper function to add layer and event listeners to avoid code duplication
  const addLayerAndListeners = () => {
    if (!map.current || !data) return;

    // Skip if already added
    if (map.current.getLayer("base_layer")) return;

    console.log("Adding base_layer and event listeners");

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
          6, // Slightly larger for selected
          ["boolean", ["feature-state", "highlight"], false],
          6, // Same size for hover
          4, // Normal size
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 0.9,
      },
    });

    // Set up interactions (click, mouseenter, mouseleave)
    map.current.on("click", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      // Mapbox GL JS doesn't support stopPropagation directly
      // Instead we'll use the originalEvent from the mouse event
      if (e.originalEvent) {
        e.originalEvent.cancelBubble = true;
        if (e.originalEvent.stopPropagation) {
          e.originalEvent.stopPropagation();
        }
      }

      const feature = e.features[0] as MapboxFeature;

      // Clear previous selection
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

      // Set new selection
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

    // Highlight on hover and show popup
    map.current.on("mouseenter", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      const feature = e.features[0] as MapboxFeature;
      console.log("Hovering over feature:", feature.properties?.name);

      // Set highlight state
      if (feature.id !== undefined) {
        // Clear previous highlight if different feature
        if (
          currentHighlightedId !== undefined &&
          currentHighlightedId !== feature.id
        ) {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: currentHighlightedId,
            },
            { highlight: false }
          );
        }

        // Set highlight state on current feature
        map.current.setFeatureState(
          {
            source: "base_layer",
            id: feature.id,
          },
          { highlight: true }
        );

        // Update tracking variable
        currentHighlightedId = feature.id;
      }

      // Change cursor to pointer
      map.current.getCanvas().style.cursor = "pointer";

      // Exit if not a point geometry
      if (feature.geometry.type !== "Point") return;

      const coordinates = feature.geometry.coordinates as [number, number];

      // Create a copy to avoid modifying the original coordinates
      let popupCoordinates: [number, number] = [...coordinates];

      // Extract properties (with fallbacks)
      const name = feature.properties?.name || "Unknown Facility";
      const facility_name_id =
        feature.properties?.facility_name_id || "ID Not Available";
      const city = feature.properties?.city || "";
      const country = feature.properties?.country || "";
      const location =
        city && country
          ? `${city}, ${country}`
          : city || country || "Location Not Available";

      // Ensure the popup appears in the right place (handles date line crossing)
      while (Math.abs(e.lngLat.lng - popupCoordinates[0]) > 180) {
        popupCoordinates[0] += e.lngLat.lng > popupCoordinates[0] ? 360 : -360;
      }

      // Create HTML content for popup
      const content = `
        <div class="facility-popup-content">
          <div class="facility-name">${name}</div>
          <div class="facility-id">${facility_name_id}</div>
          <div class="facility-location">${location}</div>
        </div>
      `;

      // Set popup position and content, then add to map
      popup.setLngLat(popupCoordinates).setHTML(content).addTo(map.current);
    });

    // Remove highlight and popup on mouse leave
    map.current.on("mouseleave", "base_layer", (e) => {
      if (!map.current || !e.features) return;

      // Remove popup
      popup.remove();

      // Clear highlight state
      const highlightedFeatureId = e.features[0]?.id;
      if (highlightedFeatureId !== undefined) {
        map.current.setFeatureState(
          {
            source: "base_layer",
            id: highlightedFeatureId,
          },
          { highlight: false }
        );

        // Reset tracking variable if this was the highlighted feature
        if (currentHighlightedId === highlightedFeatureId) {
          currentHighlightedId = undefined;
        }
      }

      // Reset cursor
      map.current.getCanvas().style.cursor = "";
    });

    // Ensure popup is closed and points reset when mouse moves away from any feature
    map.current.on("mousemove", (e) => {
      if (!map.current) return;

      // Check if we're hovering over a facility
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });

      // Get all features from the source to reset any that aren't under the cursor
      const source = map.current.getSource(
        "base_layer"
      ) as unknown as MapSourceData;
      const sourceFeatures = source?._data?.features || [];

      // Get IDs of features under cursor
      const cursorFeatureIds = features.map((f) => f.id);

      // Reset all features that aren't under cursor and aren't selected
      sourceFeatures.forEach((feature) => {
        if (
          feature.id !== undefined &&
          !cursorFeatureIds.includes(feature.id) &&
          feature.id !== selectedFeatureRef.current?.id
        ) {
          map.current?.setFeatureState(
            {
              source: "base_layer",
              id: feature.id,
            },
            { highlight: false }
          );
        }
      });

      // If not hovering over a feature, ensure popup is closed
      if (features.length === 0) {
        popup.remove();
      }
    });

    // Add a style tag to customize the popup
    const styleElement = document.createElement("style");
    styleElement.textContent = `
      .facility-popup {
        max-width: 300px;
      }
      .facility-popup .mapboxgl-popup-content {
        padding: 12px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .facility-popup-content {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      }
      .facility-name {
        font-weight: 600;
        font-size: 14px;
        margin-bottom: 4px;
        color: #000;
      }
      .facility-id {
        font-size: 13px;
        color: #444;
        margin-bottom: 4px;
      }
      .facility-location {
        font-size: 12px;
        color: #666;
      }
    `;
    document.head.appendChild(styleElement);
  };

  // Set up style load event
  map.current.on("style.load", () => {
    if (!map.current) return;

    // Only add facility data if it's provided
    if (data) {
      // Check if the source already exists to prevent duplicate setup
      if (!map.current.getSource("base_layer")) {
        console.log(
          "Adding base_layer source with",
          data.features.length,
          "features"
        );

        // Add the data source
        map.current.addSource("base_layer", {
          type: "geojson",
          data: data,
        });

        // Add layer and listeners
        addLayerAndListeners();

        // Ensure base_layer is on top
        moveBaseLayerToTop();
      } else if (map.current.getSource("base_layer")) {
        // Source exists, but we should update the data
        console.log("Updating existing base_layer source");
        (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
          data
        );

        // Make sure the layer exists
        if (!map.current.getLayer("base_layer")) {
          addLayerAndListeners();
        }

        // Ensure base_layer is on top
        moveBaseLayerToTop();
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

        // Add layer and listeners
        addLayerAndListeners();

        // Ensure base_layer is on top
        moveBaseLayerToTop();
      } catch (e) {
        console.warn("Error adding source/layer:", e);
      }
    } else if (map.current.getSource("base_layer")) {
      // Update existing source with new data
      (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
        data
      );

      // Make sure the layer exists
      if (!map.current.getLayer("base_layer")) {
        addLayerAndListeners();
      }

      // Ensure base_layer is on top
      moveBaseLayerToTop();
    }
  }

  // When other data layers are added, ensure facility layer stays on top
  if (map.current) {
    // Listen for layer additions and adjustments
    const originalAddLayer = map.current.addLayer.bind(map.current);
    map.current.addLayer = function (layer, beforeId) {
      // Call the original method
      originalAddLayer(layer, beforeId);

      // If the base_layer exists, move it to top
      if (this.getLayer("base_layer")) {
        setTimeout(() => moveBaseLayerToTop(), 100);
      }

      return this;
    };
  }
};

export default initBaseLayer;
