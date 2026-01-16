// src/components/Mapbox/InitMap.ts
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import U from "map-gl-utils";
import StylesControl from "@mapbox-controls/styles";
import "@mapbox-controls/styles/src/index.css";
import { signalMapReady } from "@/components/ui/GeocoderSearchbox";
import {
  MapRef,
  MapContainerRef,
  InitMapOptions,
} from "@/types/sites/site-finder";

// Keep a reference to the navigation control
let navigationControl: mapboxgl.NavigationControl | null = null;

const initMap = (
  map: MapRef,
  mapContainer: MapContainerRef,
  options: InitMapOptions = {}
): null => {
  const { isMobile = false, mapStateRef } = options;

  // Set the access token
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
  mapboxgl.accessToken = accessToken;

  // Only initialize if the container exists
  if (!mapContainer.current) {
    console.warn("Map container not found");
    return null;
  }

  // Get initial position from URL first, then fallback to localStorage
  let initialCenter: [number, number] = [-101.47, 41.34];
  let initialZoom = 4;

  if (typeof window !== "undefined") {
    // Try to get position from URL (x, y, z)
    const urlParams = new URLSearchParams(window.location.search);
    const urlX = urlParams.get("x");
    const urlY = urlParams.get("y");
    const urlZ = urlParams.get("z");

    if (urlX && urlY && urlZ) {
      // Use URL parameters if available
      initialCenter = [parseFloat(urlX), parseFloat(urlY)] as [number, number];
      initialZoom = parseFloat(urlZ);
    } else {
      // Fallback to localStorage
      const storedBounds = localStorage.getItem("map-bounds");
      if (storedBounds) {
        try {
          const bounds = JSON.parse(storedBounds);
          // Calculate center from bounds
          initialCenter = [
            (bounds.west + bounds.east) / 2,
            (bounds.south + bounds.north) / 2,
          ] as [number, number];
          // Use stored zoom if available, otherwise use default
          initialZoom = bounds.zoom || 8;
        } catch (error) {
          console.error("Error parsing stored map bounds:", error);
        }
      }
    }
  }

  // Create the map instance with transformRequest
  map.current = new mapboxgl.Map({
    container: mapContainer.current,
    style: "mapbox://styles/mapbox/streets-v9",
    center: initialCenter,
    zoom: initialZoom,
    renderWorldCopies: false,
    maxZoom: 15,
    attributionControl: false,
    transformRequest: (url, resourceType) => {
      // Only intercept vector tile requests for your facility data
      if (resourceType === "Tile" && url.includes("/api/site/site_list_map/")) {
        if (mapStateRef) {
          // Allow tile loading in these cases:
          // 1. Initial load (!facilityDataLoaded)
          // 2. Explicit search (currentTileUrl === null)
          // 3. The URL matches the explicitly set currentTileUrl
          if (
            !mapStateRef.current.facilityDataLoaded ||
            mapStateRef.current.currentTileUrl === null ||
            url.includes(mapStateRef.current.currentTileUrl)
          ) {
            setTimeout(() => {
              mapStateRef.current.facilityDataLoaded = true;
            }, 500);

            return { url };
          } else {
            // Block this tile request - return a transparent tile or cancel
            console.log(
              "Blocking facility tile request - map moved but search not clicked"
            );

            // Two options:
            // 1. Return a blank transparent tile
            return { url: `${window.location.origin}/api/common/image` };

            // 2. Or simply cancel the request entirely (may show missing tiles)
            // return { cancel: true };
          }
        }
      }

      // For all other requests (base map tiles, etc.), proceed normally
      return { url };
    },
  });

  // Store map instance in window for access from other components
  (window as any)._mapboxInstance = map.current;

  // Create navigation control if it doesn't exist
  if (!navigationControl) {
    navigationControl = new mapboxgl.NavigationControl();
  }

  signalMapReady(map.current, isMobile);

  // Add navigation control to the map (e.g., top-right)
  map.current.addControl(navigationControl, "bottom-left");

  // Add styles control (left side)
  map.current.addControl(
    new StylesControl({
      styles: [
        {
          label: "Streets",
          styleName: "Mapbox Streets",
          styleUrl: "mapbox://styles/mapbox/streets-v9",
        },
        // {
        //   label: "Satellite",
        //   styleName: "Satellite",
        //   styleUrl: "mapbox://styles/mapbox/satellite-v9",
        // },
      ],
      compact: true,
    }),
    "bottom-left"
  );

  // Initialize map utilities
  // @ts-ignore - U.init may not have proper type definitions
  U.init(map.current);

  return null;
};

// Helper function to get the navigation control
export const getNavigationControl = (): mapboxgl.NavigationControl | null => {
  return navigationControl;
};

export default initMap;
