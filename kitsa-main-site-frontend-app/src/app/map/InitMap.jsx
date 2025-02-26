import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import ZoomControl from "@mapbox-controls/zoom";
import "@mapbox-controls/zoom/src/index.css";
import StylesControl from "@mapbox-controls/styles";
import "@mapbox-controls/styles/src/index.css";

export const initMap = (map, mapContainer) => {
  mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  map.current = new mapboxgl.Map({
    container: mapContainer.current,
    style: "mapbox://styles/mapbox/streets-v12",
    center: [-68.137343, 45.137451],
    zoom: 4,
    renderWorldCopies: false, // Prevents rendering multiple copies of the world
    maxZoom: 15, // Limit max zoom to improve performance
    attributionControl: false, // If attribution is added elsewhere
  });

  map.current.addControl(
    new MapboxGeocoder({
      accessToken: mapboxgl.accessToken,
      mapboxgl: mapboxgl,
    }),
    "top-right"
  );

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
      compact: true
    }),
    "top-left"
  );

  map.current.addControl(new ZoomControl(), "bottom-right");
};
