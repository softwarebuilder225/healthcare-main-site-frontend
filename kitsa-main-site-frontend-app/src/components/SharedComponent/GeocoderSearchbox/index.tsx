import React, { useState, useEffect, useRef, CSSProperties, KeyboardEvent, ChangeEvent } from 'react';
import { Search, MapPin, X } from 'lucide-react';

// TypeScript interfaces for Mapbox API response
interface Coordinates {
  longitude: number;
  latitude: number;
}

interface Context {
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

interface Properties {
  mapbox_id: string;
  feature_type: 'place' | 'locality' | 'neighborhood' | 'district' | 'region' | 'country';
  full_address: string;
  name: string;
  name_preferred: string;
  coordinates: Coordinates;
  place_formatted: string;
  bbox: [number, number, number, number];
  context: Context;
}

interface Geometry {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

interface GeocodingFeature {
  type: 'Feature';
  id: string;
  geometry: Geometry;
  properties: Properties;
}

interface GeocodingResponse {
  type: 'FeatureCollection';
  features: GeocodingFeature[];
  attribution: string;
}

// Props interface for the component
interface GeocoderSearchboxProps {
  onSelect?: (location: GeocodingFeature) => void;
  placeholder?: string;
  style?: CSSProperties;
  className?: string;
  debounceMs?: number;
  limit?: number;
  types?: Array<'place' | 'locality' | 'neighborhood' | 'district' | 'region' | 'country'>;
  country?: string | null;
}

const GeocoderSearchbox: React.FC<GeocoderSearchboxProps> = ({
  onSelect,
  placeholder = "Search by Location",
  style = {},
  className = "",
  debounceMs = 300,
  limit = 5,
  types = ["place", "locality", "neighborhood"],
  country = null
}) => {
  const accessToken: string = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<GeocodingFeature[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Debounced search function
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      searchLocations(query);
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, debounceMs]);

  const searchLocations = async (searchQuery: string): Promise<void> => {
    if (!accessToken) {
      setError('Mapbox access token is required');
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q: searchQuery,
        access_token: accessToken,
        limit: limit.toString(),
        types: types.join(',')
      });

      if (country) {
        params.append('country', country);
      }

      const response = await fetch(
        `https://api.mapbox.com/search/geocode/v6/forward?${params}`,
        { signal: abortControllerRef.current.signal }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: GeocodingResponse = await response.json();
      setResults(data.features || []);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
        setResults([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setQuery(e.target.value);
  };

  const handleResultSelect = (result: GeocodingFeature): void => {
    setQuery(result.properties.full_address);
    setIsOpen(false);
    setSelectedIndex(-1);

    // Dispatch map location event
    const [lng, lat] = result.geometry.coordinates;
    if (lng && lat) {
      window.dispatchEvent(new CustomEvent('set-map-location', {
        detail: {
          lng: parseFloat(lng.toString()),
          lat: parseFloat(lat.toString()),
          zoom: 8
        }
      }));
    }

    if (onSelect) {
      onSelect(result);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleResultSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const clearSearch = (): void => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    setError(null);
    inputRef.current?.focus();
  };


  const [view, setView] = useState<'map' | 'list'>('map');
  // Add or update this useEffect to handle toggling between map and list views
  useEffect(() => {
    const handleToggleMapList = (event: CustomEvent) => {
      const { view } = event.detail;
      setView(view);
    };

    window.addEventListener('toggle-map-list-view', handleToggleMapList as EventListener);

    return () => {
      window.removeEventListener('toggle-map-list-view', handleToggleMapList as EventListener);
    };
  }, []);


  return (
    view === "map" ? (
      <div ref={containerRef} className={`relative geocoder-container ${className}`}>
        <style jsx>{`
          .geocoder-container {
            width: 244px;
          }
          .geocoder-input {
            width: 100%;
          }
          .geocoder-input::placeholder {
            color: #8FA0C1;
            opacity: 0.8;
          }
          @media (min-width: 768px) {
            .geocoder-container {
              width: 244px;
            }
          }
        `}</style>
        {/* Search Input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (results.length > 0) setIsOpen(true);
            }}
            placeholder={placeholder}
            className="geocoder-input rounded-full focus:outline-none focus:border-transparent"
            style={{
              ...style,
              height: "40px",
              paddingLeft: "16px",
              paddingRight: query ? "48px" : "48px", // Account for icons
              border: "1px solid #DDDDDD",
              fontFamily: "Inter",
              fontWeight: 400,
              fontSize: "14px",
              lineHeight: "100%",
              letterSpacing: "0%",
              color: "#8FA0C1"
            }}
          />

          {/* Icons */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-4">
            {isLoading && (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
            )}
            {query && !isLoading && (
              <button
                onClick={clearSearch}
                className="mr-2 p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
                type="button"
              >
                <X size={14} color="#4B679F" />
              </button>
            )}
            <Search size={16} color="#4B679F" />
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm z-50">
            {error}
          </div>
        )}

        {/* Results Dropdown */}
        {isOpen && results.length > 0 && (
          <div
            ref={resultsRef}
            className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-120 overflow-y-auto z-50"
          >
            {results.map((result, index) => (
              <div
                key={result.id}
                onClick={() => handleResultSelect(result)}
                className={`flex items-center px-3 py-2 cursor-pointer transition-colors ${index === selectedIndex
                  ? 'bg-blue-50 border-l-4 border-blue-500'
                  : 'hover:bg-gray-50'
                  }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {result.properties.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {result.properties.place_formatted}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No results message */}
        {isOpen && query.length >= 2 && results.length === 0 && !isLoading && !error && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-white border border-gray-200 rounded-lg shadow-lg text-gray-500 text-sm z-50">
            No locations found for "{query}"
          </div>
        )}
      </div>
    ) : (
      <div></div>
    )
  );
};

export default GeocoderSearchbox;