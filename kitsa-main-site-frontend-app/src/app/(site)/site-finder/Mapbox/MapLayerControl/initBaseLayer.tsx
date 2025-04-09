"use client";

import { Feature } from "@/types/sitefinder";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MutableRefObject, Dispatch, SetStateAction } from "react";

interface MapboxFeature extends GeoJSON.Feature<GeoJSON.Geometry> {
  id?: string | number;
}

interface MapSourceData {
  _data?: {
    features: MapboxFeature[];
  };
}

// New interface to track duplicates at the same location
interface CoordinateGroup {
  coordinates: [number, number];
  features: Feature[];
  currentIndex: number;
}

// Type guard for point geometry
function isPointGeometry(
  geometry: GeoJSON.Geometry
): geometry is GeoJSON.Point {
  return geometry.type === "Point";
}

const initBaseLayer = (
  map: MutableRefObject<mapboxgl.Map | null>,
  selectedFeatureRef: MutableRefObject<Feature | null>,
  setSelectedFeature: Dispatch<SetStateAction<Feature | null>>,
  data: GeoJSON.FeatureCollection | null,
  enableClustering: boolean = true
): void => {
  if (!map.current) return;

  // Define facility layer IDs for consistent reference
  const facilityLayerIds = [
    "base_layer",
    "base_layer_clusters",
    "base_layer_cluster_count",
    "base_layer-outline",
  ];

  // Store coordinate groups for handling duplicates
  const coordinateGroups: Map<string, CoordinateGroup> = new Map();

  // Process the input data to handle duplicates
  const processedData = deduplicatePoints(data);

  // Create popup outside of event handlers to reuse the same popup instance
  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 15, // Offset the popup from the point
    className: "facility-popup", // Custom class for styling
  });

  // Track the currently highlighted feature ID
  let currentHighlightedId: string | number | undefined = undefined;

  // Current coordinate group being displayed in popup
  let currentCoordinateGroup: CoordinateGroup | null = null;

  // Helper function to deduplicate points by coordinates
  function deduplicatePoints(
    data: GeoJSON.FeatureCollection | null
  ): GeoJSON.FeatureCollection | null {
    if (!data) return null;

    // Clear existing coordinate groups
    coordinateGroups.clear();

    // Group features by their coordinates
    data.features.forEach((feature) => {
      if (isPointGeometry(feature.geometry)) {
        const coordinates = feature.geometry.coordinates as [number, number];
        const key = `${coordinates[0]},${coordinates[1]}`;

        if (!coordinateGroups.has(key)) {
          coordinateGroups.set(key, {
            coordinates,
            features: [],
            currentIndex: 0,
          });
        }

        const group = coordinateGroups.get(key);
        if (group) {
          group.features.push(feature as Feature);
        }
      }
    });

    console.log(
      `Grouped ${data.features.length} features into ${coordinateGroups.size} unique locations`
    );

    // Create a new GeoJSON collection with one representative point for each coordinate
    const deduplicatedFeatures = Array.from(coordinateGroups.values()).map(
      (group) => {
        const repFeature = { ...group.features[0] };

        // Add custom properties to indicate duplicates
        repFeature.properties = {
          ...repFeature.properties,
          _duplicateCount: group.features.length,
          _isMultiPoint: group.features.length > 1,
          // Store all IDs for hit testing
          _relatedIds: group.features
            .map((f) => f.id)
            .filter((id) => id !== undefined),
        };

        return repFeature;
      }
    );

    return {
      type: "FeatureCollection",
      features: deduplicatedFeatures,
    };
  }

  // Helper function to ensure base_layer stays on top
  const moveBaseLayerToTop = () => {
    if (!map.current) return;

    // Get all layers
    try {
      const style = map.current.getStyle();
      if (!style || !style.layers) {
        console.warn("Map style or layers not available");
        return;
      }

      // Get all layer IDs to determine what's already on the map
      const existingLayers = style.layers.map((layer) => layer.id);

      // Filter our facility layers to only those that actually exist
      const layersToMove = facilityLayerIds.filter((id) =>
        existingLayers.includes(id)
      );

      if (layersToMove.length === 0) {
        // console.log("No facility layers found to move");
        return;
      }

      // console.log(`Moving ${layersToMove.length} facility layers to top`);

      // For each layer in our list, move it to the very top of all layers
      layersToMove.forEach((layerId) => {
        try {
          map.current?.moveLayer(layerId);
          // console.log(`Moved ${layerId} to top`);
        } catch (err) {
          console.warn(`Error moving layer ${layerId} to top:`, err);
        }
      });
    } catch (error) {
      console.warn("Error moving facility layers to top:", error);
    }
  };

  // Function to cycle through duplicate points in a popup
  const cycleThroughDuplicates = (
    key: string,
    increment: boolean = true
  ): Feature | null => {
    const group = coordinateGroups.get(key);
    if (!group || group.features.length <= 1) return null;

    // Update the index (cycle through points)
    if (increment) {
      group.currentIndex = (group.currentIndex + 1) % group.features.length;
    }

    // Return the current feature
    return group.features[group.currentIndex];
  };

  // Helper function to create popup content
  const createPopupContent = (
    feature: Feature,
    isMultiPoint: boolean = false,
    currentIndex: number = 0,
    totalCount: number = 1
  ): string => {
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

    // Create HTML content for popup
    let content = `
      <div class="facility-popup-content">
        <div class="facility-name">${name}</div>
        <div class="facility-id">${facility_name_id}</div>
        <div class="facility-location">${location}</div>
    `;

    // Add navigation controls if there are multiple points at this location
    if (isMultiPoint) {
      content += `
        <div class="facility-duplication">
          <div class="duplicate-count">${
            currentIndex + 1
          } of ${totalCount} facilities at this location</div>
          <div class="duplicate-controls">
            <button class="duplicate-prev" data-action="prev">◀ Prev</button>
            <button class="duplicate-next" data-action="next">Next ▶</button>
          </div>
        </div>
      `;
    }

    content += `</div>`;
    return content;
  };

  // Ensure our layers stay on top of other layers
  if (map.current) {
    // Listen for when any layer is added to the map
    const originalAddLayer = map.current.addLayer.bind(map.current);
    map.current.addLayer = function (layer, beforeId) {
      // Call the original method first
      const result = originalAddLayer(layer, beforeId);

      // After a slight delay (to let the layer finish adding)
      setTimeout(() => {
        // Move our layers back to the top
        moveBaseLayerToTop();
      }, 10);

      return result;
    };

    // Listen for map style changes
    map.current.on("styledata", () => {
      setTimeout(() => moveBaseLayerToTop(), 100);
    });

    // Handle new data being loaded
    map.current.on("sourcedata", (e) => {
      if (e.isSourceLoaded) {
        moveBaseLayerToTop();
      }
    });

    // Occasionally check during render
    const renderHandler = () => {
      // Check less frequently to avoid performance issues
      if (Math.random() < 0.05) {
        // 5% chance to check each render
        moveBaseLayerToTop();
      }
    };
    map.current.on("render", renderHandler);
  }

  // Helper function to add layers and event listeners
  const addLayersAndListeners = () => {
    if (!map.current || !processedData) return;

    // Add a GeoJSON source for the data
    try {
      map.current.addSource("base_layer", {
        type: "geojson",
        data: processedData,
        cluster: enableClustering, // Enable/disable clustering based on parameter
        clusterMaxZoom: 14, // Max zoom to cluster points
        clusterRadius: 40, // Radius of each cluster when clustering points
        // Use custom properties for cluster calculation
        clusterProperties: {
          // Count unique points (use _duplicateCount property to accurately reflect the real count)
          point_count: ["+", ["get", "_duplicateCount"]],
        },
      });
    } catch (error) {
      console.error("Error adding base_layer source:", error);
      return;
    }

    // If clustering is enabled, add cluster layers
    if (enableClustering) {
      // Add a layer for the clusters
      map.current.addLayer({
        id: "base_layer_clusters",
        type: "circle",
        source: "base_layer",
        filter: ["has", "point_count"],
        paint: {
          // Color circles by point count
          "circle-color": [
            "step",
            ["get", "point_count"],
            "#51bbd6", // 0-49 points
            50,
            "#f1f075", // 50-99 points
            100,
            "#f28cb1", // 100-499 points
            500,
            "#f55e5e", // 500+ points
          ],
          "circle-radius": [
            "step",
            ["get", "point_count"],
            10, // radius for clusters with < 50 points
            50, // point count threshold
            12, // radius for clusters with < 100 points
            100, // point count threshold
            14, // radius for clusters with < 500 points
            500, // point count threshold
            16, // radius for clusters with >= 500 points
          ],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      // Add a layer for the cluster counts with accurate display
      map.current.addLayer({
        id: "base_layer_cluster_count",
        type: "symbol",
        source: "base_layer",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 14,
        },
        paint: {
          "text-color": "#ffffff",
        },
      });

      // Handle clicks on clusters to zoom in
      map.current.on("click", "base_layer_clusters", (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;

        // Stop propagation more thoroughly - same as unclustered points
        if (e.originalEvent) {
          e.originalEvent.cancelBubble = true;
          if (e.originalEvent.stopPropagation) {
            e.originalEvent.stopPropagation();
          }
        }

        // Get the cluster source from the clicked feature
        const feature = e.features[0];
        const clusterId = feature.properties?.cluster_id;

        // Get the accurate point count
        const pointCount = feature.properties?.point_count as number;
        console.log(`Clicked cluster with ${pointCount} points`);

        if (clusterId) {
          // Get the cluster expansion zoom
          (
            map.current.getSource("base_layer") as mapboxgl.GeoJSONSource
          ).getClusterExpansionZoom(clusterId, (err, zoom) => {
            if (err || !map.current || zoom == null) return;

            // Get cluster coordinates
            const coordinates = (
              feature.geometry as GeoJSON.Point
            ).coordinates.slice() as [number, number];

            // Zoom to the cluster
            map.current.easeTo({
              center: coordinates,
              zoom: zoom + 0.5, // Zoom in a bit more for better visibility
            });
          });
        }
      });

      // Show a popup when hovering over a cluster to display exact count
      map.current.on("mouseenter", "base_layer_clusters", (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;

        map.current.getCanvas().style.cursor = "pointer";

        const feature = e.features[0];
        const pointCount = feature.properties?.point_count as number;
        const coordinates = (
          feature.geometry as GeoJSON.Point
        ).coordinates.slice() as [number, number];

        // Create HTML content for popup
        const content = `
          <div class="cluster-popup-content">
            <div class="cluster-count">${pointCount} facilities in this area</div>
            <div class="cluster-hint">Click to zoom in</div>
          </div>
        `;

        // Ensure coordinates are in the proper format
        popup.setLngLat(coordinates).setHTML(content).addTo(map.current);
      });

      // Remove popup when mouse leaves cluster
      map.current.on("mouseleave", "base_layer_clusters", () => {
        if (!map.current) return;
        map.current.getCanvas().style.cursor = "";
        popup.remove();
      });
    }

    // Add a layer for individual points (unclustered or when clustering disabled)
    map.current.addLayer({
      id: "base_layer",
      source: "base_layer",
      type: "circle",
      filter: enableClustering ? ["!", ["has", "point_count"]] : ["all"], // Only show unclustered points if clustering enabled
      paint: {
        "circle-color": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          "#f00",
          "#4264fb", // Same color for all points
        ],
        "circle-radius": [
          "case",
          ["boolean", ["feature-state", "selected"], false],
          6, // Slightly larger for selected
          ["boolean", ["feature-state", "highlight"], false],
          6, // Same size for hover
          5, // Fixed size for all points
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

      const feature = e.features[0] as Feature;

      // Get coordinate key to find the group
      if (!isPointGeometry(feature.geometry)) return;

      const coordinates = feature.geometry.coordinates.slice() as [
        number,
        number
      ];
      const key = `${coordinates[0]},${coordinates[1]}`;

      // Get the group of features at this location
      const group = coordinateGroups.get(key);

      // If there are multiple features at this location, select the current one in the group
      let selectedFeature = feature;
      if (group && group.features.length > 1) {
        selectedFeature = group.features[group.currentIndex];
      }

      // Clear previous selection
      if (
        selectedFeatureRef.current &&
        selectedFeatureRef.current.id !== undefined
      ) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: selectedFeatureRef.current.id,
            },
            { selected: false }
          );
        } catch (err) {
          console.warn("Error clearing selection:", err);
        }
      }

      // Set new selection
      if (feature.id !== undefined) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: feature.id,
            },
            { selected: true }
          );
        } catch (err) {
          console.warn("Error setting selection:", err);
        }
      }

      setSelectedFeature(selectedFeature);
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
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: selectedFeatureRef.current.id,
            },
            { selected: false }
          );
          setSelectedFeature(null);
        } catch (err) {
          console.warn("Error clearing selection on map click:", err);
        }
      }
    });

    // Handle popup navigation clicks for duplicate points
    map.current.on("click", ".duplicate-controls button", (e) => {
      if (!map.current || !currentCoordinateGroup) return;

      // Get the clicked button action
      const target = e.originalEvent?.target as HTMLElement | undefined;
      if (!target || !target.hasAttribute("data-action")) return;

      const action = target.getAttribute("data-action");

      // Get coordinates key
      const key = `${currentCoordinateGroup.coordinates[0]},${currentCoordinateGroup.coordinates[1]}`;

      // Cycle forward or backward
      let nextFeature: Feature | null = null;
      if (action === "next") {
        nextFeature = cycleThroughDuplicates(key, true); // cycle forward
      } else if (action === "prev") {
        // Cycle backward (need to move 2 steps backward and 1 forward)
        const group = coordinateGroups.get(key);
        if (group) {
          group.currentIndex =
            (group.currentIndex - 1 + group.features.length) %
            group.features.length;
          nextFeature = group.features[group.currentIndex];
        }
      }

      if (nextFeature) {
        // Update popup with new feature
        const isMultiPoint = currentCoordinateGroup.features.length > 1;
        const content = createPopupContent(
          nextFeature,
          isMultiPoint,
          currentCoordinateGroup.currentIndex,
          currentCoordinateGroup.features.length
        );

        popup.setHTML(content);

        // Stop event propagation
        if (e.originalEvent) {
          e.originalEvent.stopPropagation();
        }
      }
    });

    // Highlight on hover and show popup
    map.current.on("mouseenter", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      const feature = e.features[0] as Feature;

      // Set highlight state
      if (feature.id !== undefined) {
        try {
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
        } catch (err) {
          console.warn("Error setting feature state:", err);
        }
      }

      // Change cursor to pointer
      map.current.getCanvas().style.cursor = "pointer";

      // Exit if not a point geometry
      if (!isPointGeometry(feature.geometry)) return;

      const coordinates = feature.geometry.coordinates.slice() as [
        number,
        number
      ];

      // Get the key for this coordinate
      const key = `${coordinates[0]},${coordinates[1]}`;

      // Get the group of features at this location
      const group = coordinateGroups.get(key);

      // Store current coordinate group for navigation
      currentCoordinateGroup = group || null;

      let featureToShow = feature;
      let isMultiPoint = false;
      let currentIndex = 0;
      let totalCount = 1;

      // If there are multiple features at this location, use the current one in rotation
      if (group && group.features.length > 0) {
        featureToShow = group.features[group.currentIndex];
        isMultiPoint = group.features.length > 1;
        currentIndex = group.currentIndex;
        totalCount = group.features.length;
      }

      // Create popup content
      const content = createPopupContent(
        featureToShow,
        isMultiPoint,
        currentIndex,
        totalCount
      );

      // Set popup position and content, then add to map
      popup.setLngLat(coordinates).setHTML(content).addTo(map.current);
    });

    // Remove highlight and popup on mouse leave
    map.current.on("mouseleave", "base_layer", (e) => {
      if (!map.current || !e.features) return;

      // Remove popup
      popup.remove();

      // Reset current coordinate group
      currentCoordinateGroup = null;

      // Clear highlight state
      const highlightedFeatureId = e.features[0]?.id;
      if (highlightedFeatureId !== undefined) {
        try {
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
        } catch (err) {
          console.warn("Error clearing highlight state:", err);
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
          try {
            map.current?.setFeatureState(
              {
                source: "base_layer",
                id: feature.id,
              },
              { highlight: false }
            );
          } catch (err) {
            // Silently ignore errors on mousemove to avoid console spam
          }
        }
      });

      // If not hovering over a feature, ensure popup is closed
      if (
        features.length === 0 &&
        !map.current.queryRenderedFeatures(e.point, {
          layers: ["base_layer_clusters"],
        }).length
      ) {
        popup.remove();
        currentCoordinateGroup = null;
      }
    });

    // Add a style tag to customize the popup
    const styleElement = document.createElement("style");
    styleElement.textContent = `
      .facility-popup, .cluster-popup {
        max-width: 300px;
        z-index: 9999 !important;
      }
      .facility-popup .mapboxgl-popup-content, .cluster-popup .mapboxgl-popup-content {
        padding: 12px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .facility-popup-content, .cluster-popup-content {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      }
      .facility-name, .cluster-title {
        font-weight: 600;
        font-size: 14px;
        margin-bottom: 4px;
        color: #000;
      }
      .facility-id, .cluster-count {
        font-size: 13px;
        color: #444;
        margin-bottom: 4px;
      }
      .facility-location, .cluster-hint {
        font-size: 12px;
        color: #666;
      }
      .cluster-hint {
        font-style: italic;
        margin-top: 4px;
      }
      .facility-duplication {
        margin-top: 8px;
        border-top: 1px solid #eee;
        padding-top: 8px;
      }
      .duplicate-count {
        font-size: 12px;
        color: #666;
        margin-bottom: 4px;
      }
      .duplicate-controls {
        display: flex;
        justify-content: space-between;
      }
      .duplicate-controls button {
        background: #f0f0f0;
        border: 1px solid #ddd;
        border-radius: 4px;
        padding: 2px 8px;
        font-size: 12px;
        cursor: pointer;
      }
      .duplicate-controls button:hover {
        background: #e0e0e0;
      }
    `;
    document.head.appendChild(styleElement);

    // Move layers to top
    moveBaseLayerToTop();
  };

  // Set up style load event
  map.current.on("style.load", () => {
    if (!map.current) return;

    // Only add facility data if it's provided
    if (processedData) {
      // Check if the source already exists to prevent duplicate setup
      if (!map.current.getSource("base_layer")) {
        console.log(
          "Adding base_layer source with",
          processedData.features.length,
          "features"
        );

        // Add layers and listeners
        addLayersAndListeners();
      } else if (map.current.getSource("base_layer")) {
        // Source exists, but we should update the data
        console.log("Updating existing base_layer source");
        (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
          processedData
        );

        // Make sure the layers exist
        if (!map.current.getLayer("base_layer")) {
          addLayersAndListeners();
        }

        // Ensure layers are on top
        moveBaseLayerToTop();
      }
    } else {
      console.log("No facility data provided, skipping base_layer setup");
    }

    // Always ensure our layers are on top, even if no new data was added
    setTimeout(() => moveBaseLayerToTop(), 200);
  });

  // For cases where the map style is already loaded
  if (map.current.isStyleLoaded() && processedData) {
    console.log("Style already loaded, adding layers immediately");
    // Check if source exists
    if (!map.current.getSource("base_layer")) {
      try {
        // Add layers and listeners
        addLayersAndListeners();
      } catch (e) {
        console.warn("Error adding source/layer:", e);
      }
    } else if (map.current.getSource("base_layer")) {
      // Update existing source with new data
      (map.current.getSource("base_layer") as mapboxgl.GeoJSONSource).setData(
        processedData
      );

      // Make sure the layers exist
      if (!map.current.getLayer("base_layer")) {
        addLayersAndListeners();
      }

      // Ensure layers are on top
      moveBaseLayerToTop();
    }
  }

  // Make the layer stay on top when mapboxgl's internal _render function is called
  // This ensures we always stay on top even if other operations affect layers
  if (map.current) {
    const originalRender = (map.current as any)._render;
    if (originalRender && typeof originalRender === "function") {
      (map.current as any)._lastRenderTime = 0;
      (map.current as any)._render = function () {
        // Call the original render
        originalRender.apply(this, arguments);

        // Apply our logic, but not too frequently
        const now = Date.now();
        if (now - (this._lastRenderTime || 0) > 100) {
          // Only every 100ms
          moveBaseLayerToTop();
          this._lastRenderTime = now;
        }
      };
    }
  }
};

export default initBaseLayer;
