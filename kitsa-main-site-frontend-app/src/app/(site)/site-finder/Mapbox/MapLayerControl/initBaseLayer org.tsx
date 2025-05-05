"use client";

import { Feature } from "@/types/sitefinder";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MutableRefObject } from "react";
import ReactDOM from "react-dom";
import SiteCardDetailModal from "./SiteCardDetailModal";

// Interface for coordinate groups to track duplicates
interface CoordinateGroup {
  coordinates: [number, number];
  features: Feature[];
  currentIndex: number;
}

// Function to check if geometry is a Point
function isPointGeometry(
  geometry: any
): geometry is { type: "Point"; coordinates: [number, number] } {
  return geometry.type === "Point";
}

// Type helper to convert GeoJSON Feature to app Feature
function convertToAppFeature(feature: GeoJSON.Feature): Feature {
  return feature as unknown as Feature;
}

// Global modal state to manage modal outside of React components
const modalState = {
  isOpen: false,
  facilityId: null as string | number | null,
  facilityName: null as string | null,
  facilityData: null as any,
  modalRoot: null as HTMLDivElement | null,
  
  // Initialize modal container
  init: () => {
    if (typeof window === 'undefined') return;
    
    // Check if modal root already exists
    if (!modalState.modalRoot) {
      const modalRootElement = document.createElement('div');
      modalRootElement.id = 'facility-modal-root';
      document.body.appendChild(modalRootElement);
      modalState.modalRoot = modalRootElement;
    }
  },
  
  // Open modal with facility data
  openModal: (id: string | number, name: string, data: any = {}) => {
    modalState.facilityId = id;
    modalState.facilityName = name;
    modalState.facilityData = data;
    modalState.isOpen = true;
    modalState.renderModal();
  },
  
  // Close modal
  closeModal: () => {
    modalState.isOpen = false;
    modalState.renderModal();
  },
  
  // Render modal with current state
  renderModal: () => {
    if (typeof window === 'undefined' || !modalState.modalRoot) return;
    
    ReactDOM.render(
      <SiteCardDetailModal
        isOpen={modalState.isOpen}
        onClose={() => modalState.closeModal()}
        facilityId={modalState.facilityId || undefined}
        facilityName={modalState.facilityName || undefined}
        facilityData={modalState.facilityData || {}}
      />,
      modalState.modalRoot
    );
  }
};

// Initialize modal container on load
if (typeof window !== 'undefined') {
  modalState.init();
}

// Make the modal opener available globally
if (typeof window !== 'undefined') {
  window.openFacilityModal = (facilityId: string | number, facilityName: string, facilityData: any = {}) => {
    modalState.openModal(facilityId, facilityName, facilityData);
  };
}

// Function to create popup content
const createPopupContent = (
  feature: Feature,
  isMultiPoint = false,
  currentIndex = 0,
  totalCount = 1
): string => {
  // Extract properties (with fallbacks)
  const name = feature.properties?.name || "Unknown Facility";
  const facility_name_id = feature.properties?.facility_name_id || null;
  const featureId = feature.id || "unknown";

  const facilityNameId = facility_name_id ? facility_name_id.split(", ") : [];
  // Remove the last part (country name)
  if (facilityNameId.length > 0) {
    facilityNameId.pop();
  }

  // Get all properties to pass to the modal
  const featureProperties = JSON.stringify(feature.properties || {})
    .replace(/"/g, '&quot;')
    .replace(/'/g, "\\'");

  // Mock data for the statistics
  const currentlyRecruiting = Math.floor(Math.random() * 10) + 1;
  const sponsorRelationships = Math.floor(Math.random() * 20) + 5;
  const conditions = Math.floor(Math.random() * 15) + 3;
  const totalTrials = Math.floor(Math.random() * 30) + 10;

  // Create HTML content for popup - styled as a card with a custom onclick handler to open modal
  let content = `
    <div class="facility-popup-card" data-facility-id="${featureId}" data-facility-name="${name}" onclick="window.openFacilityModal('${featureId}', '${name}', ${featureProperties})">
      <div class="facility-image-container">
        <img src="/images/FeaturedSites/sites-1.png" alt="${name}" class="facility-image" />
        <div class="recruiting-banner">Actively Recruiting</div>
      </div>
      <div class="facility-info">
        <h2 class="facility-name">${name}</h2>
        <div class="facility-address">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>${facilityNameId.join(", ") || "ID Not Available"}</span>
        </div>
        
        <div class="facility-stats">
          <div class="stat-item">
            <div class="start-item-name">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4299e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
              <span>Currently Recruiting</span>
            </div>
            <strong>${currentlyRecruiting}</strong>
          </div>
          
          <div class="stat-item">
            <div class="start-item-name">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4299e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>Sponsor Relationships</span>
            </div>
            <strong>${sponsorRelationships}</strong>
          </div>
          
          <div class="stat-item">
            <div class="start-item-name">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4299e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 2h8"></path>
                <path d="M12 14v7"></path>
                <path d="M8 9h8"></path>
                <path d="M12 6a2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 1 0-5z"></path>
              </svg>
              <span>Conditions</span>
            </div>
            <strong>${conditions}</strong>
          </div>
          
          <div class="stat-item">
            <div class="start-item-name">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4299e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>Total Trials</span>
            </div>
            <strong>${totalTrials}</strong>
          </div>
        </div>
  `;

  // Add navigation controls if there are multiple points at this location
  if (isMultiPoint) {
    content += `
      <div class="facility-duplication">
        <div class="duplicate-count">Facility ${
          currentIndex + 1
        } of ${totalCount} at this location</div>
        <div class="duplicate-controls">
          <button class="duplicate-prev" data-action="prev" onclick="event.stopPropagation()">◀ Previous</button>
          <button class="duplicate-next" data-action="next" onclick="event.stopPropagation()">Next ▶</button>
        </div>
      </div>
    `;
  }

  content += `
      </div>
    </div>
  `;

  return content;
};

// Add popup CSS styles
const addPopupStyles = () => {
  const styleId = "facility-popup-styles";
  if (document.getElementById(styleId)) return;
  
  const styleElement = document.createElement("style");
  styleElement.id = styleId;
  styleElement.textContent = `
    .facility-popup {
      max-width: 250px !important;
      z-index: 9999 !important;
    }
    
    .facility-popup .mapboxgl-popup-content {
      padding: 0;
      border-radius: 8px;
      border: 2px solid #ed8936;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      overflow: hidden;
    }
    
    .facility-popup-card {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .facility-popup-card:hover {
      background-color: #f7fafc;
    }
    
    .facility-image-container {
      width: 100%;
      height: 120px;
      position: relative;
      overflow: hidden;
    }
    
    .facility-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .recruiting-banner {
      position: absolute;
      top: 0;
      right: 0;
      background-color: #ed8936;
      color: white;
      font-size: 10px;
      font-weight: 600;
      padding: 6px 8px;
      border-bottom-left-radius: 8px;
      display: flex;
      align-items: center;
      height: 20px;
    }
    
    .facility-info {
      padding: 16px;
    }
    
    .facility-name {
      font-size: 14px;
      font-weight: 600;
      margin: 0 0 8px 0;
      color: #2d3748;
    }
    
    .facility-address {
      display: flex;
      align-items: start;
      gap: 6px;
      margin-bottom: 4px;
      font-size: 12px;
      color: #4a5568;
    }
    
    .facility-address svg {
      color: #718096;
      flex-shrink: 0;
      margin-top: 4px;
    }
    
    .stat-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .start-item-name {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    
    .stat-item span {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #4a5568;
      margin-bottom: 2px;
    }
    
    .stat-item svg {
      color: #4299e1;
      flex-shrink: 0;
    }
    
    .stat-item strong {
      font-size: 12px;
      color: #2d3748;
    }
    
    .facility-duplication {
      margin-top: 16px;
      border-top: 1px solid #e2e8f0;
      padding-top: 12px;
    }
    
    .duplicate-count {
      font-size: 13px;
      color: #718096;
      margin-bottom: 8px;
    }
    
    .duplicate-controls {
      display: flex;
      justify-content: space-between;
    }
    
    .duplicate-controls button {
      background: #edf2f7;
      border: none;
      border-radius: 4px;
      padding: 6px 12px;
      font-size: 13px;
      color: #4a5568;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    .duplicate-controls button:hover {
      background: #e2e8f0;
    }
  `;
  document.head.appendChild(styleElement);
};

// Add styles on load
if (typeof window !== 'undefined') {
  addPopupStyles();
}

// Type declaration for window object
declare global {
  interface Window {
    openFacilityModal: (facilityId: string | number, facilityName: string, facilityData?: any) => void;
  }
}

const initBaseLayer = (
  map: MutableRefObject<mapboxgl.Map | null>,
  selectedFeatureRef: MutableRefObject<Feature | null>,
  setSelectedFeature: (feature: Feature | null) => void,
  data: GeoJSON.FeatureCollection | null,
  enableClustering = true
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
  const coordinateGroups = new Map<string, CoordinateGroup>();

  // Add a ref to track if the popup is pinned (clicked)
  const isPinned = { current: false };
  let pinnedFeatureId: string | number | undefined = undefined;

  // Process the input data to handle duplicates
  const processedData = deduplicatePoints(data);

  // Create popup outside of event handlers to reuse the same popup instance
  const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 15,
    className: "facility-popup",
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

    coordinateGroups.clear();

    // Group features by their coordinates
    data.features.forEach((geoFeature) => {
      const feature = convertToAppFeature(geoFeature);

      if (isPointGeometry(feature.geometry)) {
        const coordinates = feature.geometry.coordinates;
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
          group.features.push(feature);
        }
      }
    });

    // Create a new GeoJSON collection with one representative point for each coordinate
    const deduplicatedFeatures = Array.from(coordinateGroups.values()).map(
      (group) => {
        const repFeature = { ...group.features[0] };

        // Add custom properties to indicate duplicates
        repFeature.properties = {
          ...repFeature.properties,
          _duplicateCount: group.features.length,
          _isMultiPoint: group.features.length > 1,
          _relatedIds: group.features
            .map((f) => f.id)
            .filter((id) => id !== undefined),
        };

        return repFeature as unknown as GeoJSON.Feature;
      }
    );

    return {
      type: "FeatureCollection" as const,
      features: deduplicatedFeatures,
    };
  }

  // Helper function to ensure base_layer stays on top
  const moveBaseLayerToTop = (): void => {
    if (!map.current) return;

    try {
      const style = map.current.getStyle();
      if (!style || !style.layers) return;

      // Get all layer IDs to determine what's already on the map
      const existingLayers = style.layers.map((layer) => layer.id);

      // Filter facility layers to only those that actually exist
      const layersToMove = facilityLayerIds.filter((id) =>
        existingLayers.includes(id)
      );

      if (layersToMove.length === 0) return;

      // Move each layer to the top
      layersToMove.forEach((layerId) => {
        try {
          map.current?.moveLayer(layerId);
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
    increment = true
  ): Feature | null => {
    const group = coordinateGroups.get(key);
    if (!group || group.features.length <= 1) return null;

    // Update the index (cycle through points)
    if (increment) {
      group.currentIndex = (group.currentIndex + 1) % group.features.length;
    } else {
      group.currentIndex =
        (group.currentIndex - 1 + group.features.length) %
        group.features.length;
    }

    // Return the current feature
    return group.features[group.currentIndex];
  };

  // Set up layer ordering when map is manipulated
  if (map.current) {
    // Override addLayer to ensure our layers stay on top
    const originalAddLayer = map.current.addLayer.bind(map.current);
    map.current.addLayer = function (
      layer: mapboxgl.AnyLayer,
      beforeId?: string
    ) {
      const result = originalAddLayer(layer, beforeId);
      setTimeout(() => moveBaseLayerToTop(), 10);
      return result;
    };

    // Setup event listeners for keeping layers on top
    map.current.on("styledata", () =>
      setTimeout(() => moveBaseLayerToTop(), 100)
    );
    map.current.on("sourcedata", (e) => {
      if (e.isSourceLoaded) moveBaseLayerToTop();
    });

    // Occasional check during render (reduced frequency)
    map.current.on("render", () => {
      if (Math.random() < 0.05) moveBaseLayerToTop();
    });
  }

  // Helper function to add layers and event listeners
  const addLayersAndListeners = (): void => {
    if (!map.current || !processedData) return;

    // Add a GeoJSON source for the data
    try {
      map.current.addSource("base_layer", {
        type: "geojson",
        data: processedData,
        cluster: enableClustering,
        clusterMaxZoom: 14,
        clusterRadius: 40,
        clusterProperties: {
          point_count: ["+", ["get", "_duplicateCount"]],
        },
      });
    } catch (error) {
      console.error("Error adding base_layer source:", error);
      return;
    }

    // If clustering is enabled, add cluster layers
    if (enableClustering) {
      // Add a layer for the clusters - MODIFIED TO MATCH REFERENCE IMAGE EXACTLY
      map.current.addLayer({
        id: "base_layer_clusters",
        type: "circle",
        source: "base_layer",
        filter: ["has", "point_count"],
        paint: {
          // Use a consistent orange color for all clusters with higher opacity
          "circle-color": "#F6903E", // Orange color
          "circle-opacity": 0.8,
          // Use a consistent circle size with some subtle variation based on count
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["get", "point_count"],
            0,
            10, // Minimum size
            100,
            15, // Medium size
            1000,
            25, // Maximum size
          ],
          // Increased border width and adjusted opacity for the glow effect
          "circle-stroke-width": 6,
          "circle-stroke-color": "#FBA876",
          "circle-stroke-opacity": 0.8,
          // Adding blur to create a soft glow effect
          "circle-blur": 0.15,
        },
      });

      // Add a layer for the cluster counts - MODIFIED TEXT STYLING TO MATCH REFERENCE IMAGE
      map.current.addLayer({
        id: "base_layer_cluster_count",
        type: "symbol",
        source: "base_layer",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 14, // Larger text size to match reference
          "text-allow-overlap": true, // Ensure numbers are always visible
        },
        paint: {
          "text-color": "#000000", // Black text for better readability
          "text-halo-color": "rgba(255, 255, 255, 0.5)", // Subtle white halo
          "text-halo-width": 0.5, // Thinner halo to match reference
        },
      });

      // Handle clicks on clusters to zoom in
      map.current.on("click", "base_layer_clusters", (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;

        // Check if the layer actually exists before proceeding
        if (!map.current.getLayer("base_layer_clusters")) {
          console.warn(
            "base_layer_clusters layer not found, aborting click handler"
          );
          return;
        }

        // Stop propagation thoroughly
        if (e.originalEvent) {
          e.originalEvent.cancelBubble = true;
          if (e.originalEvent.stopPropagation) {
            e.originalEvent.stopPropagation();
          }
        }

        // Get the cluster source from the clicked feature
        const feature = e.features[0];
        const clusterId = feature.properties?.cluster_id;

        if (clusterId) {
          try {
            // Check if the source exists
            if (!map.current.getSource("base_layer")) {
              console.warn("base_layer source not found");
              return;
            }

            // Get the cluster expansion zoom
            const source = map.current.getSource(
              "base_layer"
            ) as mapboxgl.GeoJSONSource;
            source.getClusterExpansionZoom(clusterId, (err, zoom) => {
              if (err || !map.current || zoom == null) {
                console.warn("Error getting cluster expansion zoom:", err);
                return;
              }

              // Get cluster coordinates - FIXED TYPING ISSUE
              let coordinates: [number, number];

              // Safely handle the geometry type
              if (feature.geometry.type === "Point") {
                coordinates = (
                  feature.geometry as GeoJSON.Point
                ).coordinates.slice() as [number, number];
              } else {
                // Fallback for other geometry types - cluster should always be a point though
                console.warn(
                  "Unexpected geometry type for cluster:",
                  feature.geometry.type
                );
                // Use a default location or calculate centroid if needed
                coordinates = [0, 0]; // This should never happen with clusters
              }

              // Zoom to the cluster
              map.current?.easeTo({
                center: coordinates,
                zoom: zoom + 0.5,
                essential: true,
              });
            });
          } catch (error) {
            console.error("Error handling cluster click:", error);
          }
        }
      });

      // Show a popup when hovering over a cluster
      map.current.on("mouseenter", "base_layer_clusters", (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;
        map.current.getCanvas().style.cursor = "pointer";
      });

      // Remove popup when mouse leaves cluster
      map.current.on("mouseleave", "base_layer_clusters", () => {
        if (!map.current) return;
        map.current.getCanvas().style.cursor = "";
      });
    }

    // Add a layer for individual points
    map.current.addLayer({
      id: "base_layer",
      source: "base_layer",
      type: "circle",
      filter: enableClustering ? ["!", ["has", "point_count"]] : ["all"],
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
          5,
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 0.9,
      },
    });

    // Set up interactions for unclustered points
    map.current.on("click", "base_layer", (e) => {
      if (!map.current || !e.features || e.features.length === 0) return;

      // Stop event propagation
      if (e.originalEvent) {
        e.originalEvent.cancelBubble = true;
        if (e.originalEvent.stopPropagation) {
          e.originalEvent.stopPropagation();
        }
      }

      const feature = convertToAppFeature(e.features[0]);

      // Get coordinate key to find the group
      if (!isPointGeometry(feature.geometry)) return;

      const coordinates = feature.geometry.coordinates.slice();
      const key = `${coordinates[0]},${coordinates[1]}`;

      // Get the group of features at this location
      const group = coordinateGroups.get(key);

      // If there are multiple features at this location, select the current one in the group
      let selectedFeature = feature;
      if (group && group.features.length > 1) {
        selectedFeature = group.features[group.currentIndex];
      }

      // Clear previous selection
      if (selectedFeatureRef.current?.id !== undefined) {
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

      // Set the popup as pinned with this feature
      isPinned.current = true;
      pinnedFeatureId = feature.id;

      // Create and show popup for the clicked feature
      const isMultiPoint = group ? group.features.length > 1 : false;
      const currentIndex = group ? group.currentIndex : 0;
      const totalCount = group ? group.features.length : 1;

      const content = createPopupContent(
        selectedFeature,
        isMultiPoint,
        currentIndex,
        totalCount
      );

      popup
        .setLngLat(coordinates as [number, number])
        .setHTML(content)
        .addTo(map.current);

      // Store the current coordinate group for navigation
      currentCoordinateGroup = group || null;

      // Update the selected feature in the parent component
      setSelectedFeature(selectedFeature);
    });

    // Click outside of features to deselect
    map.current.on("click", (e) => {
      if (!map.current) return;

      // Check if the base_layer exists before querying
      if (!map.current.getLayer("base_layer")) {
        return; // Exit early if layer doesn't exist yet
      }

      // Check if the click didn't hit a feature
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });

      if (
        features.length === 0 &&
        selectedFeatureRef.current?.id !== undefined
      ) {
        try {
          map.current.setFeatureState(
            {
              source: "base_layer",
              id: selectedFeatureRef.current.id,
            },
            { selected: false }
          );

          // Reset pinned state and remove popup
          isPinned.current = false;
          pinnedFeatureId = undefined;
          popup.remove();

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
        nextFeature = cycleThroughDuplicates(key, false); // cycle backward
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

      const feature = convertToAppFeature(e.features[0]);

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

      // If a popup is pinned, don't show hover popup for other features
      if (isPinned.current && feature.id !== pinnedFeatureId) {
        return;
      }

      // Exit if not a point geometry
      if (!isPointGeometry(feature.geometry)) return;

      // Only show popup if no popup is currently pinned
      if (!isPinned.current) {
        const coordinates = feature.geometry.coordinates.slice();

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

        // Create and show popup
        const content = createPopupContent(
          featureToShow,
          isMultiPoint,
          currentIndex,
          totalCount
        );
        popup
          .setLngLat(coordinates as [number, number])
          .setHTML(content)
          .addTo(map.current);
      }
    });

    // Remove highlight and popup on mouse leave
    map.current.on("mouseleave", "base_layer", (e) => {
      if (!map.current || !e.features) return;

      // Only remove popup if it's not pinned
      if (!isPinned.current) {
        popup.remove();
      }

      // Reset current coordinate group only if not pinned
      if (!isPinned.current) {
        currentCoordinateGroup = null;
      }

      // Clear highlight state
      const highlightedFeatureId = convertToAppFeature(e.features[0])?.id;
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

    // Modify the mousemove handler to respect pinned state
    map.current.on("mousemove", (e) => {
      if (!map.current) return;

      // Check if the base_layer exists before querying
      if (!map.current.getLayer("base_layer")) {
        return; // Exit early if layer doesn't exist yet
      }

      // If a popup is pinned, don't do anything
      if (isPinned.current) {
        return;
      }

      // Check if we're hovering over a facility
      const features = map.current.queryRenderedFeatures(e.point, {
        layers: ["base_layer"],
      });

      // If not hovering over a feature or cluster, ensure popup is closed
      if (features.length === 0) {
        popup.remove();
        currentCoordinateGroup = null;
      }
    });

    // Move layers to top
    moveBaseLayerToTop();
  };

  // Set up style load event
  map.current.on("style.load", () => {
    if (!map.current) return;

    // Only add facility data if it's provided
    if (processedData) {
      // Check if the source already exists
      if (!map.current.getSource("base_layer")) {
        // Add layers and listeners
        addLayersAndListeners();
      } else {
        // Update existing source with new data
        const source = map.current.getSource(
          "base_layer"
        ) as mapboxgl.GeoJSONSource;
        source.setData(processedData);

        // Ensure layers are on top
        moveBaseLayerToTop();
      }
    }

    // Always ensure our layers are on top
    setTimeout(() => moveBaseLayerToTop(), 200);
  });

  // For cases where the map style is already loaded
  if (processedData) {
    // Check if source exists
    if (!map.current.getSource("base_layer")) {
      try {
        addLayersAndListeners();
      } catch (e) {
        console.warn("Error adding source/layer:", e);
      }
    } else {
      // Update existing source with new data
      const source = map.current.getSource(
        "base_layer"
      ) as mapboxgl.GeoJSONSource;
      source.setData(processedData);
      moveBaseLayerToTop();
    }
  }

  // Make the layer stay on top when mapboxgl's internal _render function is called
  if (map.current) {
    // Need to use 'any' here because we're accessing private APIs
    const mapInstance = map.current as any;
    const originalRender = mapInstance._render;
    if (originalRender && typeof originalRender === "function") {
      mapInstance._lastRenderTime = 0;
      mapInstance._render = function () {
        // Call the original render
        originalRender.apply(this, arguments);

        // Apply our logic, but not too frequently
        const now = Date.now();
        if (now - (this._lastRenderTime || 0) > 100) {
          moveBaseLayerToTop();
          this._lastRenderTime = now;
        }
      };
    }
  }
};

export default initBaseLayer;