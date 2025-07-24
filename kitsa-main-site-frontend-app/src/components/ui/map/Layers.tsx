import React from "react";
import { TileLayer, LayersControl, LayerGroup } from "react-leaflet";

interface LayersProps {
  // Add any props if needed in the future
}

const Layers: React.FC<LayersProps> = () => {
  return (
    <>
      <LayersControl.BaseLayer checked name="GoogleMap">
        <TileLayer url="https://www.google.com/maps/vt?lyrs=m@189&x={x}&y={y}&z={z}" />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Google Map Satellite">
        <LayerGroup>
          <TileLayer url="http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}" />
          <TileLayer url="https://www.google.com/maps/vt?lyrs=y@189&x={x}&y={y}&z={z}" />
        </LayerGroup>
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="OpenStreetMap">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      </LayersControl.BaseLayer>
    </>
  );
};

export default Layers;
