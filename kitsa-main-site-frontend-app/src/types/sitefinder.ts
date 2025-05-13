"use client";

import { Dispatch, SetStateAction } from "react";

export interface SiteState {
  currentlyRecruiting: number;
  sponsorRelationships: number;
  conditions: number;
  totalTrials: number;
}

export interface Site {
  id: number;
  name: string;
  address: string;
  imgSrc: string;
  stats: SiteState;
}

export interface MapboxProps {
  setLayerName: Dispatch<SetStateAction<string | undefined>>;
  setLayerData: Dispatch<SetStateAction<LayerData>>;
  setLayerFullData: Dispatch<SetStateAction<LayerData>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  isMobile: boolean;
  mapRef: React.MutableRefObject<mapboxgl.Map | null>;
  onLoadingStateChange?: (loadingState: any) => void;
}

export interface FacilityData {
  geom_id: number;
  name: string;
  facility_name_id: string;
  city: string;
  zip: string;
  country: string;
  latitude: number;
  longitude: number;
  geocoding_details?: Record<string, any>;
}

export interface Feature extends GeoJSON.Feature {
  id?: string | number;
  properties: Record<string, any>;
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

export interface Layer {
  id: string;
  name: string;
  type?: MapboxLayerType;
  data?: any;
  dataPath?: string;
}

export type LayerData = Record<string, any>;

export interface MapLayerControlPanelProps {
  mapLoaded: boolean;
  map: mapboxgl.Map | null;
  layers: Layer[];
  selectedLayer: string | null;
  onToggleLayer: (layer: string | null) => void;
  cancerTypes: string[];
  selectedCancerType: string;
  setSelectedCancerType: (cancerType: string) => void;
  layerControls: any;
  filterMetadata?: any;
  isFiltersLoading?: boolean;
}

export interface MapInitOptions {
  center?: [number, number];
  zoom?: number;
  style?: string;
}

export interface GeoJsonFeature {
  type: "Feature";
  id?: string;
  properties: Record<string, any> | null;
  geometry: {
    type: string;
    coordinates: number[] | number[][] | number[][][] | number[][][][];
  };
}

export interface GeoJsonCollection {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
}

export interface LayerControls {
  loadLayer: (layerId: string, cancerType?: string) => Promise<void>;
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
  legends: any[];
  layers: string[];
  highlight?: boolean;
}
