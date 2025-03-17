"use client";

import { Dispatch, SetStateAction } from 'react';

export interface MapboxProps {
  setLayerName: Dispatch<SetStateAction<string | undefined>>;
  setLayerData: Dispatch<SetStateAction<Record<string, any> | undefined>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  isMobile: boolean;
}

export interface FacilityData {
  geom_id: number;
  name: string;
  facility_name_id: string;
  city: string;
  zip: string;
  country: string;
  longitude: number;
  latitude: number;
  geocoding_details?: Record<string, any>;
}

export interface Feature {
  properties: Record<string, any>;
  // Add other properties as needed
}

type MapboxLayerType = 
  | "fill"
  | "line"
  | "circle"
  | "symbol"
  | "raster"
  | "fill-extrusion"
  | "heatmap"
  | "hillshade"
  | "background"
  | "sky";

export type Layer = {
  id: string;
  name: string;
  description?: string;
  data: any;
  type?: MapboxLayerType;
};

export type LayerData = {
  [key: string]: any;
};

export interface MapLayerControlPanelProps {
  mapLoaded: boolean;
  map: any;
  layers: Layer[];
  selectedLayer: string | null;
  onToggleLayer: (layerId: string | null) => void;
  cancerTypes: string[];
  selectedCancerType: string;
  setSelectedCancerType: React.Dispatch<React.SetStateAction<string>>;
}

export interface MapInitOptions {
  center?: [number, number];
  zoom?: number;
  style?: string;
}

export interface GeoJsonFeature {
  type: 'Feature';
  id?: string;
  properties: Record<string, any> | null;
  geometry: {
    type: string;
    coordinates: number[] | number[][] | number[][][] | number[][][][];
  };
}

export interface GeoJsonCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface LayerControls {
  loadLayer: (layerId: string, cancerType?: string) => void;
  removeLegend: () => void;
}

export interface ValuePropertyMap {
  [key: string]: string | ((cancerType?: string) => string);
}

export interface TitlePropertyMap {
  [key: string]: string;
}

export interface LegendItem {
  type: string;
  colors: string[];
  labels: string[];
  [key: string]: any;
}

export interface LegendControlOptions {
  legends: LegendItem[];
  layers: string[];
  highlight?: boolean;
  [key: string]: any;
}
