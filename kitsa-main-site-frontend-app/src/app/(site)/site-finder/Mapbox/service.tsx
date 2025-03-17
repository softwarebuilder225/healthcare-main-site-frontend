// src/app/(site)/site-finder/Mapbox/service.ts
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";

// Singleton to hold the geocoder instance
let geocoderInstance: MapboxGeocoder | null = null;

// Map ready event name
export const MAP_READY_EVENT = "mapbox-map-ready";

// Create geocoder if it doesn't exist
export const createGeocoder = (
  mapboxgl: any,
  accessToken: string
): MapboxGeocoder => {
  if (!geocoderInstance) {
    geocoderInstance = new MapboxGeocoder({
      accessToken,
      mapboxgl,
      placeholder: "Search for a location",
      collapsed: false,
      clearOnBlur: false,
      clearAndBlurOnEsc: false,
    });
  }
  return geocoderInstance;
};

// Get existing geocoder instance
export const getGeocoder = (): MapboxGeocoder | null => {
  return geocoderInstance;
};

// Function to signal that the map is ready
export const signalMapReady = (mapInstance: any, isMobile: boolean): void => {
  console.log(`Signaling map ready (isMobile: ${isMobile})`);

  // Store map instance in window for access from other components
  (window as any)._mapboxInstance = mapInstance;

  // Dispatch a custom event that map is ready
  window.dispatchEvent(
    new CustomEvent(MAP_READY_EVENT, {
      detail: { map: mapInstance, isMobile },
    })
  );

  // For mobile, immediately trigger geocoder event
  if (isMobile) {
    setTimeout(() => {
      console.log("Mobile view detected, triggering geocoder event");
      window.dispatchEvent(new CustomEvent("geocoder-removed-from-map"));
    }, 100);
  }
};

// Check if geocoder is currently attached to map
let isAttachedToMap = false;

export const setGeocoderAttachedToMap = (attached: boolean): void => {
  isAttachedToMap = attached;

  // When geocoder is removed from map, dispatch an event so Header knows
  if (!attached) {
    console.log("Geocoder removed from map, dispatching event");
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("geocoder-removed-from-map"));
    }, 10);
  }
};

export const isGeocoderAttachedToMap = (): boolean => {
  return isAttachedToMap;
};
