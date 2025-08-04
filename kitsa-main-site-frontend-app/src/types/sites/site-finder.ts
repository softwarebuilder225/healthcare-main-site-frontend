"use client";

import { Dispatch, SetStateAction } from "react";

// Consolidated loading state type
export interface LoadingState {
  isLoading: boolean;
  type: "initial" | "search" | "filter" | "area";
  message: string;
}

// Consolidated filter state type
export interface FilterState {
  condition: string;
  sponsor: string;
  facilityName: string;
  nctID: string;
  locationType: "state" | "city" | "zip";
  locationValue: string;
  searchQuery: string;
}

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
  fetchFilterMetadata?: (tileEndpoint: string) => void;
}

// Simplified props interface with consolidated state
export interface OptimizedMapboxProps extends Omit<MapboxProps, 'onLoadingStateChange'> {
  loadingState: {
    isLoading: boolean;
    type: "initial" | "search" | "filter" | "area";
    message: string;
  };
  onLoadingStateChange: (isLoading: boolean, type?: "initial" | "search" | "filter" | "area", message?: string) => void;
  onMapLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  onLayerControlsChange: (controls: any) => void;
  saveMapBounds: (mapRef: any) => void;
  selectedCancerType?: string;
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

/**
 * GeoJSON FeatureCollection interface
 */
export interface GeoJSONFeatureCollection {
  type: string;
  features: GeoJsonFeature[];
}

/**
 * Interface for the InfoPanel component props
 */
export interface InfoPanelProps {
  fullData: GeoJSONFeatureCollection | Record<string, any>;
  data: Record<string, any>;
  title?: string;
  onClose: () => void;
  isMobile: boolean;
}

/**
 * Interface for a data field with additional metadata
 */
export interface DataField {
  key: string;
  label: string;
  value: any;
  moe: any | null;
  type:
  | "percentage"
  | "rate"
  | "years"
  | "money"
  | "number"
  | "text"
  | "percentile";
  percentile?: number; // Percentile from map layer
  scalingMethod?: string; // The scaling method used for this field
  normalized?: boolean;
  min?: number;
  max?: number;
}

/**
 * Interface for categorized data
 */
export interface CategorizedData {
  location: DataField[];
  population: DataField[];
  demographics: DataField[];
  health: DataField[];
  environment: DataField[];
  economy: DataField[];
  other: DataField[];
}

/**
 * Interface for processed data metrics
 */
export interface ProcessedDataMetrics {
  fields: Record<string, any>;
  progressBarFields: Set<string>;
  normalizedFields: Set<string>;
}

export interface FilterSidebarProps {
  children: React.ReactNode;
  setOpenFilterSidebar: (open: boolean) => void; // Function to control sidebar visibility
  showFilter?: boolean; // New prop to control whether to show the filter or not
  availableConditions?: string[];
  availableSponsors?: string[];
  selectedCondition?: string;
  selectedSponsor?: string;
  selectedFacilityName?: string;
  selectedNctID?: string;
  selectedLocationType?: "city" | "state" | "zip";
  selectedLocationValue?: string;
  onConditionChange?: (condition: string) => void;
  onSponsorChange?: (sponsor: string) => void;
  onFacilityNameChange?: (facilityName: string) => void;
  onNctIDChange?: (nctID: string) => void;
  onLocationTypeChange?: (locationType: string) => void;
  onLocationValueChange?: (locationValue: string) => void;
  onReset?: () => void;
  onApply?: () => void;
  isFiltersLoading?: boolean;
  showSiteRegisterModal: boolean;
  setShowSiteRegisterModal: (open: boolean) => void;
}

/****
 * FilterMenuProps interface defines the properties for the FilterMenu component.
****/
// Define interface for select options
export interface SelectOption {
  value: string;
  label: string;
}

export interface FilterMenuProps {
  // Map-related props
  mapLoaded?: boolean;
  map?: any;
  layers?: Layer[];
  selectedLayer?: string | null;
  onToggleLayer?: (layerId: string | null) => void;
  selectedCondition: string;
  onConditionChange?: (condition: string) => void;
  selectedSponsor: string;
  onSponsorChange?: (sponsor: string) => void;
  selectedFacilityName?: string;
  selectedNctID?: string;
  onNctIDChange?: (nctID: string) => void;
  selectedLocationValue: string;
  cancerTypes?: string[];
  selectedCancerType?: string;
  setSelectedCancerType?: (type: string) => void;
  layerControls?: any;
  loadingState: LoadingState;
  isFiltersLoading?: boolean;
  openFilterSidebar?: boolean;
  setOpenFilterSidebar?: React.Dispatch<React.SetStateAction<boolean>>;
  availableConditions?: string[];
  availableSponsors?: string[];
  isMapView?: boolean;
  isListView?: boolean;
  onReset?: () => void;
  onApply?: () => void;
  showSiteRegisterModal: boolean;
  setShowSiteRegisterModal: (open: boolean) => void;
  handleCreateSiteRegisterRequest: (data?: any) => Promise<void>;
  loadingSiteRegister: boolean;
}

/****
 * InitMapLayerProps interface defines the properties for the InitMapLayer component.
****/

export interface MapRef {
  current: mapboxgl.Map | null;
}

export interface MapContainerRef {
  current: HTMLDivElement | null;
}

export interface InitMapOptions {
  isMobile?: boolean;
  mapStateRef?: any;
}

/****
 * NQLFilterProps interface defines the properties for the NQLFilter component.
****/
export interface NLQFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmit?: (query: string) => void;
  fullwidth?: boolean;
  isSearchLoading?: boolean;
}

// SiteCardDetailModal Types
export interface ModalState {
  isLoading: boolean;
  error: string | null;
  apiResponse: any;
  siteId: number | null;
  isFavorite: boolean;
  currentTrialPage: number;
  trialPageSize: number;
}
