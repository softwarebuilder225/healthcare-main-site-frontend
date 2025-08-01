import { CSSProperties } from "react";

export interface Coordinates {
  longitude: number;
  latitude: number;
}

export interface Context {
  district?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
  };
  region?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
    region_code: string;
    region_code_full: string;
  };
  country?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
    country_code: string;
    country_code_alpha_3: string;
  };
  place?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
  };
  postcode?: {
    mapbox_id: string;
    name: string;
  };
  locality?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
  };
  neighborhood?: {
    mapbox_id: string;
    name: string;
    wikidata_id?: string;
  };
}

export interface Properties {
  mapbox_id: string;
  feature_type:
    | "place"
    | "locality"
    | "neighborhood"
    | "district"
    | "region"
    | "country"
    | "postcode";
  full_address: string;
  name: string;
  name_preferred: string;
  coordinates: Coordinates;
  place_formatted: string;
  bbox: [number, number, number, number];
  context: Context;
}

export interface Geometry {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GeocodingFeature {
  type: "Feature";
  id: string;
  geometry: Geometry;
  properties: Properties;
}

export interface GeocodingResponse {
  type: "FeatureCollection";
  features: GeocodingFeature[];
  attribution: string;
}

// Props export interface for the component
export interface GeocoderSearchboxProps {
  onSelect?: (location: GeocodingFeature) => void;
  placeholder?: string;
  style?: CSSProperties;
  className?: string;
  debounceMs?: number;
  limit?: number;
  types?: Array<
    | "place"
    | "locality"
    | "neighborhood"
    | "district"
    | "region"
    | "country"
    | "postcode"
  >;
  country?: string | null;
  closeOnSelect?: boolean;
}
