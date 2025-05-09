// src/components/Mapbox/InitMap.ts
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import U from "map-gl-utils";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import StylesControl from "@mapbox-controls/styles";
import "@mapbox-controls/styles/src/index.css";
import {
  createGeocoder,
  setGeocoderAttachedToMap,
  signalMapReady,
} from "./service";

interface MapRef {
  current: mapboxgl.Map | null;
}

interface MapContainerRef {
  current: HTMLDivElement | null;
}

interface InitMapOptions {
  isMobile?: boolean;
  addGeocoderToMap?: boolean;
  mapStateRef?: any; // Add reference to your map state
}

// Keep a reference to the navigation control
let navigationControl: mapboxgl.NavigationControl | null = null;

const initMap = (
  map: MapRef,
  mapContainer: MapContainerRef,
  options: InitMapOptions = {}
): MapboxGeocoder | null => {
  const { isMobile = false, addGeocoderToMap = !isMobile, mapStateRef } = options;

  // Set the access token
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
  mapboxgl.accessToken = accessToken;

  // Only initialize if the container exists
  if (!mapContainer.current) {
    console.warn("Map container not found");
    return null;
  }

  // Create the map instance with transformRequest
  map.current = new mapboxgl.Map({
    container: mapContainer.current,
    style: "mapbox://styles/mapbox/streets-v9",
    center: [-101.47, 41.34],
    zoom: 4,
    renderWorldCopies: false,
    maxZoom: 15,
    attributionControl: false,
    transformRequest: (url, resourceType) => {
      // Only intercept vector tile requests for your facility data
      if (resourceType === 'Tile' && url.includes('/api/site/site_list_map/')) {
        if (mapStateRef) {
          console.log(`Tile request intercepted: ${url}`);
          
          // Allow tile loading in these cases:
          // 1. Initial load (!facilityDataLoaded)
          // 2. Explicit search (currentTileUrl === null)
          // 3. The URL matches the explicitly set currentTileUrl
          if (!mapStateRef.current.facilityDataLoaded || 
              mapStateRef.current.currentTileUrl === null ||
              url.includes(mapStateRef.current.currentTileUrl)) {
                
            console.log('Allowing facility tile request');

            setTimeout(() => {
              mapStateRef.current.facilityDataLoaded = true
            }, 500);

            return { url };
          } else {
            // Block this tile request - return a transparent tile or cancel
            console.log('Blocking facility tile request - map moved but search not clicked');
            
            // Two options:
            // 1. Return a blank transparent tile
            return { url: `${window.location.origin}/api/image` };
            
            // 2. Or simply cancel the request entirely (may show missing tiles)
            // return { cancel: true };
          }
        }
      }

      // For all other requests (base map tiles, etc.), proceed normally
      return { url };
    }
  });

  // Store map instance in window for access from other components
  (window as any)._mapboxInstance = map.current;

  // Create or get geocoder instance using our service
  const geocoder = createGeocoder(mapboxgl, accessToken);

  // Create navigation control if it doesn't exist
  if (!navigationControl) {
    navigationControl = new mapboxgl.NavigationControl();
  }

  signalMapReady(map.current, isMobile);

  // Add styles control (left side)
  map.current.addControl(
    new StylesControl({
      styles: [
        {
          label: "Streets",
          styleName: "Mapbox Streets",
          styleUrl: "mapbox://styles/mapbox/streets-v9",
        },
        {
          label: "Satellite",
          styleName: "Satellite",
          styleUrl: "mapbox://styles/mapbox/satellite-v9",
        },
      ],
      compact: true,
    }),
    "top-right"
  );

  // Add controls in the correct order for right side
  if (addGeocoderToMap) {
    // Adding geocoder first ensures it appears at the top
    map.current.addControl(geocoder, "top-right");
    setGeocoderAttachedToMap(true);
  } else {
    setGeocoderAttachedToMap(false);
  }

  // Always add navigation control (after geocoder if present)
  map.current.addControl(navigationControl, "top-right");

  // Initialize map utilities
  // @ts-ignore - U.init may not have proper type definitions
  U.init(map.current);

  // Return the geocoder instance
  return geocoder;
};

// Helper function to get the navigation control
export const getNavigationControl = (): mapboxgl.NavigationControl | null => {
  return navigationControl;
};

export default initMap;
