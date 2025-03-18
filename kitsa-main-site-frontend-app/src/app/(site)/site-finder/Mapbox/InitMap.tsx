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
}

// Keep a reference to the navigation control
let navigationControl: mapboxgl.NavigationControl | null = null;

const initMap = (
  map: MapRef,
  mapContainer: MapContainerRef,
  options: InitMapOptions = {}
): MapboxGeocoder | null => {
  const { isMobile = false, addGeocoderToMap = !isMobile } = options;

  // Set the access token
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
  mapboxgl.accessToken = accessToken;

  // Only initialize if the container exists
  if (!mapContainer.current) {
    console.warn("Map container not found");
    return null;
  }

  // Create the map instance
  map.current = new mapboxgl.Map({
    container: mapContainer.current,
    style: "mapbox://styles/mapbox/streets-v9",
    center: [-101.47, 41.34],
    zoom: 4,
    renderWorldCopies: false, // Prevents rendering multiple copies of the world
    minZoom: 4,
    maxZoom: 15, // Limit max zoom to improve performance
    attributionControl: false, // If attribution is added elsewhere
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
    "top-left"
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
