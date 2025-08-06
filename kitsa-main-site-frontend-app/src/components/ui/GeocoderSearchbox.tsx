import React, {
  useState,
  useEffect,
  useRef,
  KeyboardEvent,
  ChangeEvent,
} from "react";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import { Search, X } from "lucide-react";
import {
  GeocoderSearchboxProps,
  GeocodingFeature,
  GeocodingResponse,
} from "@/types/geocoder";
import { usePathname, useRouter } from "next/navigation";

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

const GeocoderSearchbox: React.FC<GeocoderSearchboxProps> = ({
  onSelect,
  placeholder = "Search by Location",
  style = {},
  className = "",
  debounceMs = 300,
  limit = 5,
  types = ["place", "locality", "neighborhood", "postcode"],
  country = null,
  closeOnSelect = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  // Generate a unique ID for this instance
  const uniqueId = useRef(
    `geocoder-search-${Math.random().toString(36).substr(2, 9)}`
  );

  const accessToken: string = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

  const [query, setQuery] = useState<string>("");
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
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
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
      setError("Mapbox access token is required");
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
        types: types.join(","),
      });

      if (country) {
        params.append("country", country);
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
      if (err instanceof Error && err.name !== "AbortError") {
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
      if (pathname === "/") {
        const storedCoords = { lng, lat, zoom: 8 };
        localStorage.setItem(
          "pending-map-location",
          JSON.stringify(storedCoords)
        );
        router.push(`/s`);
        return;
      } else {
        // window.dispatchEvent(
        //   new CustomEvent("set-map-location", {
        //     detail: {
        //       lng: parseFloat(lng.toString()),
        //       lat: parseFloat(lat.toString()),
        //       zoom: 8,
        //     },
        //   })
        // );
        onSelect?.(result);
      }
    }

    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleResultSelect(results[selectedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const clearSearch = (): void => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    setError(null);
    inputRef.current?.focus();
  };

  // Helper function to extract city name from full_address for postcode results
  const extractCityFromFullAddress = (
    fullAddress: string,
    zipcode: string
  ): string => {
    // Remove the zipcode from the full_address
    let addressWithoutZip = fullAddress.replace(zipcode, "").trim();

    // Remove leading/trailing commas and spaces
    addressWithoutZip = addressWithoutZip.replace(/^[,,\s]+|[,,\s]+$/g, "");

    // Split by comma and take the first part (city)
    const parts = addressWithoutZip.split(",").map((part) => part.trim());
    return parts[0] || fullAddress; // Fallback to full_address if extraction fails
  };

  return (
    <div
      ref={containerRef}
      className={`relative geocoder-container ${
        className ? ` ${className}` : "w-[300px]"
      }`}
    >
      <style jsx>{`
        .geocoder-input {
          width: 100%;
        }
        .geocoder-input::placeholder {
          color: #8fa0c1;
          opacity: 0.8;
        }
      `}</style>
      {/* Search Input */}
      <div className="relative">
        <input
          ref={inputRef}
          id={uniqueId.current}
          name={`geocoderSearch-${uniqueId.current}`}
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
            height: "40px",
            paddingLeft: "16px",
            paddingRight: query ? "48px" : "48px", // Account for icons
            border: "1px solid #DDDDDD",
            fontFamily: "Inter",
            fontWeight: 400,
            fontSize: "14px",
            lineHeight: "100%",
            letterSpacing: "0%",
            color: "#8FA0C1",
            ...style,
          }}
        />

        {/* Icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 z-10">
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
          <Search size={20} color="#4B679F" className="mr-4" />
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm z-50">
          {error}
        </div>
      )}

      {/* Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div
          ref={resultsRef}
          className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-lg max-h-120 overflow-y-auto z-50"
        >
          {results.map((result, index) => (
            <div
              key={result.id}
              onClick={() => handleResultSelect(result)}
              className={`flex items-center px-3 py-2 cursor-pointer transition-colors ${
                index === selectedIndex
                  ? "bg-blue-50 border-l-4 border-blue-500"
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">
                  {result.properties.feature_type === "postcode"
                    ? extractCityFromFullAddress(
                        result.properties.full_address,
                        result.properties.name
                      )
                    : result.properties.name}
                </div>
                <div className="text-xs text-gray-500 break-words leading-tight">
                  {result.properties.full_address}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No results message */}
      {isOpen &&
        query.length >= 2 &&
        results.length === 0 &&
        !isLoading &&
        !error && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-white border border-gray-200 rounded-lg shadow-lg text-gray-500 text-sm z-50">
            No locations found for "{query}"
          </div>
        )}
    </div>
  );
};

export default GeocoderSearchbox;
