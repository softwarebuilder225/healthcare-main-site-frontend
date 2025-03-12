import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import U from "map-gl-utils";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import StylesControl from "@mapbox-controls/styles";
import "@mapbox-controls/styles/src/index.css";

interface MapRef {
  current: mapboxgl.Map | null;
}

interface MapContainerRef {
  current: HTMLDivElement | null;
}

const initMap = (map: MapRef, mapContainer: MapContainerRef): void => {
  // Set the access token
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
  mapboxgl.accessToken = accessToken;

  // Only initialize if the container exists
  if (!mapContainer.current) {
    console.warn("Map container not found");
    return;
  }

  // Create the map instance
  map.current = new mapboxgl.Map({
    container: mapContainer.current,
    style: "mapbox://styles/mapbox/streets-v9",
    center: [-101.47, 41.34],
    zoom: 4,
    renderWorldCopies: false, // Prevents rendering multiple copies of the world
    maxZoom: 15, // Limit max zoom to improve performance
    attributionControl: false, // If attribution is added elsewhere
  });

  // Add geocoder control
  map.current.addControl(
    new MapboxGeocoder({
      accessToken: accessToken,
      mapboxgl: mapboxgl as any,
      collapsed: true,
    }),
    "top-right"
  );

  // Add styles control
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

  // Add navigation control
  map.current.addControl(new mapboxgl.NavigationControl());

  // Initialize map utilities
  // @ts-ignore - U.init may not have proper type definitions
  U.init(map.current);
};

export default initMap;
