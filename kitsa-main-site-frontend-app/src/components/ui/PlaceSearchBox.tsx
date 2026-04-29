"use client";

import React, {
  useState,
  useEffect,
  useRef,
  KeyboardEvent,
  ChangeEvent,
} from "react";
import { Search, X } from "lucide-react";
import { CSSProperties } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MapboxSuggestionContext {
  country?: {
    id?: string;
    name: string;
    country_code?: string;
    country_code_alpha_3?: string;
  };
  region?: {
    id?: string;
    name: string;
    region_code?: string;
    region_code_full?: string;
  };
  district?: { id?: string; name: string };
  postcode?: { id?: string; name: string };
  place?: { id?: string; name: string };
  locality?: { id?: string; name: string };
  neighborhood?: { id?: string; name: string };
  street?: { id?: string; name: string };
}

export interface MapboxSuggestion {
  name: string;
  name_local?: Record<string, string>;
  mapbox_id: string;
  feature_type: string;
  address?: string;
  full_address?: string;
  place_formatted?: string;
  context?: MapboxSuggestionContext;
  language?: string;
  maki?: string;
  poi_category?: string[];
  poi_category_ids?: string[];
  metadata?: Record<string, unknown>;
  distance?: number;
}

export interface MapboxSuggestResponse {
  suggestions: MapboxSuggestion[];
  attribution: string;
  response_id: string;
}

/** Shape passed to onSelect — matches the GeoJSON Feature from /retrieve */
export interface MapboxRetrieveFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  properties: {
    name: string;
    mapbox_id: string;
    feature_type: string;
    address?: string;
    full_address?: string;
    place_formatted?: string;
    context?: MapboxSuggestionContext;
    [key: string]: unknown;
  };
}

export interface PlaceSearchBoxProps {
  /** Called with the retrieved GeoJSON Feature after the user picks a suggestion */
  onSelect?: (location: MapboxRetrieveFeature) => void;
  placeholder?: string;
  style?: CSSProperties;
  className?: string;
  /** Debounce delay in ms before firing the suggest request (default: 300) */
  debounceMs?: number;
  /** Max number of suggestions to return (default: 10) */
  limit?: number;
  /**
   * Comma-joinable list of feature types to include.
   * Defaults to a broad set covering most use cases.
   */
  types?: string[];
  /** ISO 3166-1 alpha-2 country code to restrict results */
  country?: string | null;
  closeOnSelect?: boolean;
  /**
   * Bias suggestions toward these coordinates [longitude, latitude].
   * When omitted the component tries to detect the user's position via
   * the browser Geolocation API and uses that automatically.
   */
  proximity?: [number, number] | null;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function generateSessionToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return (
    Math.random().toString(36).substring(2, 9) +
    "-" +
    Date.now().toString(36)
  );
}

const FEATURE_TYPE_ICONS: Record<string, string> = {
  poi: "📍",
  place: "🏙️",
  address: "🏠",
  street: "🛣️",
  postcode: "📮",
  country: "🌍",
  region: "🗺️",
  district: "📍",
  locality: "📍",
  neighborhood: "🏘️",
};

// ─── Component ────────────────────────────────────────────────────────────────

const DEFAULT_TYPES = [
  "country",
  "region",
  "district",
  "postcode",
  "locality",
  "place",
  "neighborhood",
  "address",
  "poi",
  "street",
];

const PlaceSearchBox: React.FC<PlaceSearchBoxProps> = ({
  onSelect,
  placeholder = "Search by Location",
  style = {},
  className = "",
  debounceMs = 300,
  limit = 10,
  types = DEFAULT_TYPES,
  country = null,
  closeOnSelect = false,
  proximity = undefined,
}) => {
  const accessToken: string = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

  // ── State ──
  const [query, setQuery] = useState<string>("");
  const [suggestions, setSuggestions] = useState<MapboxSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRetrieving, setIsRetrieving] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);
  const [preventSearch, setPreventSearch] = useState<boolean>(false);
  const [hasSelectedResult, setHasSelectedResult] = useState<boolean>(false);

  // ── Refs ──
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef<string>("");
  const uniqueId = useRef(
    `mapbox-search-${Math.random().toString(36).substr(2, 9)}`
  );
  // Stores auto-detected geolocation as a ref so fetchSuggestions always
  // reads the latest resolved value regardless of render timing.
  const autoProximityRef = useRef<[number, number] | null>(null);

  // Initialise session token once
  useEffect(() => {
    sessionTokenRef.current = generateSessionToken();
  }, []);

  // Auto-detect user location for proximity bias (only when proximity prop is not supplied).
  // Writes to a ref so fetchSuggestions always reads the latest resolved position
  // without waiting for a re-render.
  useEffect(() => {
    if (proximity !== undefined) return; // caller controls proximity explicitly
    if (!navigator?.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        autoProximityRef.current = [coords.longitude, coords.latitude];
      },
      () => {
        // Permission denied or unavailable — proximity stays null, no problem
      },
      { timeout: 5000 }
    );
  }, [proximity]);

  // ── Close on outside click ──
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

  // ── Debounced suggest fetch ──
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (hasSelectedResult || preventSearch || query.trim().length < 2) {
      if (preventSearch) setPreventSearch(false);
      if (query.trim().length < 2) {
        setSuggestions([]);
        setIsOpen(false);
      }
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(query);
    }, debounceMs);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, debounceMs, preventSearch, hasSelectedResult]);

  // ── API: /suggest ──
  const fetchSuggestions = async (searchQuery: string): Promise<void> => {
    if (!accessToken) {
      setError("Mapbox access token is required");
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setError(null);

    try {
      // Resolve effective proximity: explicit prop > auto-detected geolocation > none
      const effectiveProximity = proximity !== undefined ? proximity : autoProximityRef.current;

      // Build params WITHOUT the query — URLSearchParams encodes spaces as "+"
      // (application/x-www-form-urlencoded) but the Mapbox SearchBox API expects
      // RFC 3986 percent-encoding ("%20"). We prepend q= with encodeURIComponent
      // and let URLSearchParams handle the remaining scalar params normally.
      const params = new URLSearchParams({
        access_token: accessToken,
        session_token: sessionTokenRef.current,
        language: "en",
        limit: limit.toString(),
        types: types.join(","),
      });

      if (effectiveProximity) {
        params.append("proximity", `${effectiveProximity[0]},${effectiveProximity[1]}`);
      }

      if (country) params.append("country", country);

      // Prepend the query with proper %20 encoding instead of +
      const url = `https://api.mapbox.com/search/searchbox/v1/suggest?q=${encodeURIComponent(searchQuery)}&${params}`;

      const response = await fetch(url, { signal: abortControllerRef.current.signal });

      if (!response.ok) {
        throw new Error(`Mapbox suggest error: ${response.status}`);
      }

      const data: MapboxSuggestResponse = await response.json();
      setSuggestions(data.suggestions ?? []);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        console.error("Suggest API error:", err);
        setError("Search failed. Please try again.");
        setSuggestions([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── API: /retrieve ──
  const retrieveSuggestion = async (
    suggestion: MapboxSuggestion
  ): Promise<void> => {
    if (!accessToken) return;

    setIsRetrieving(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        access_token: accessToken,
        session_token: sessionTokenRef.current,
      });

      const response = await fetch(
        `https://api.mapbox.com/search/searchbox/v1/retrieve/${suggestion.mapbox_id}?${params}`
      );

      if (!response.ok) {
        throw new Error(`Mapbox retrieve error: ${response.status}`);
      }

      const data = await response.json();
      const feature: MapboxRetrieveFeature | undefined = data.features?.[0];

      if (feature) {
        onSelect?.(feature);
      } else {
        setError("Could not retrieve location details. Please try again.");
      }

      // Start a fresh session after each successful retrieval (Mapbox best practice)
      sessionTokenRef.current = generateSessionToken();
    } catch (err) {
      console.error("Retrieve API error:", err);
      setError("Failed to retrieve location details. Please try again.");
    } finally {
      setIsRetrieving(false);
    }
  };

  // ── Handlers ──
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newValue = e.target.value;
    setQuery(newValue);
    if (hasSelectedResult) {
      setHasSelectedResult(false);
      setPreventSearch(false);
    }
  };

  const handleSuggestionSelect = async (
    suggestion: MapboxSuggestion
  ): Promise<void> => {
    // Immediately abort any in-flight /suggest request so its response
    // cannot reopen the dropdown after we close it below.
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setPreventSearch(true);
    setHasSelectedResult(true);
    // Show only the name in the input — using full_address here would produce
    // bad results if a re-search is somehow triggered with that long string.
    setQuery(suggestion.name);
    setIsOpen(false);
    setSelectedIndex(-1);

    await retrieveSuggestion(suggestion);

    // Ensure dropdown stays closed regardless of closeOnSelect
    setIsOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (!isOpen || suggestions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSuggestionSelect(suggestions[selectedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleInputFocus = (): void => {
    if (!hasSelectedResult && suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  const clearSearch = (): void => {
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    setError(null);
    setPreventSearch(false);
    setHasSelectedResult(false);
    inputRef.current?.focus();
  };

  // ── Styling ──
  const getInputStyling = (): CSSProperties => ({
    height: "40px",
    paddingLeft: "16px",
    paddingRight: "48px",
    fontFamily: "Inter",
    fontWeight: 400,
    fontSize: "14px",
    lineHeight: "100%",
    letterSpacing: "0%",
    color: hasSelectedResult ? "#2563eb" : "#8FA0C1",
    backgroundColor: hasSelectedResult ? "#eff6ff" : "white",
    ...style,
  });

  // ── Render helpers ──
  const isBusy = isLoading || isRetrieving;

  const renderSuggestionItem = (
    suggestion: MapboxSuggestion,
    index: number
  ) => {
    const subtext =
      suggestion.place_formatted || suggestion.full_address || "";
    const icon =
      FEATURE_TYPE_ICONS[suggestion.feature_type] ??
      FEATURE_TYPE_ICONS["poi"];

    return (
      <div
        key={`${suggestion.mapbox_id}-${index}`}
        onClick={() => handleSuggestionSelect(suggestion)}
        className={`flex items-start px-3 py-2 cursor-pointer transition-colors ${index === selectedIndex
            ? "bg-primary/5 border-l-4 border-primary"
            : "hover:bg-background"
          }`}
      >
        <span className="mt-0.5 mr-2 text-sm flex-shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-foreground truncate">
            {suggestion.name}
          </div>
          {subtext && (
            <div className="text-xs text-muted-foreground break-words leading-tight">
              {subtext}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ── JSX ──
  return (
    <div
      ref={containerRef}
      className={`relative geocoder-container${className ? ` ${className}` : " w-[300px]"
        }`}
    >
      <style jsx>{`
        .geocoder-input {
          width: 100%;
          border: 2px solid #E2E2E2;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .geocoder-input:hover {
          border-color: #9ca3af;
        }
        .geocoder-input:focus {
          border-color: #3395FF;
          box-shadow: 0 0 0 4px rgba(51, 149, 255, 0.15);
          outline: none;
        }
        .geocoder-input::placeholder {
          color: #8fa0c1;
          opacity: 0.8;
        }
      `}</style>

      {/* Input */}
      <div className="relative">
        <input
          ref={inputRef}
          id={uniqueId.current}
          name={`mapboxSearch-${uniqueId.current}`}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="geocoder-input rounded-full focus:outline-none"
          style={getInputStyling()}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={`${uniqueId.current}-listbox`}
        />

        {/* Right-side icon area */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 z-10 top-[1px]">
          {isBusy && (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#4B679F] border-t-transparent mr-2" />
          )}
          {query && !isBusy ? (
            <button
              onClick={clearSearch}
              className="p-1 hover:bg-card hover:bg-opacity-20 rounded-full transition-colors"
              type="button"
              aria-label="Clear search"
            >
              <X size={14} color="#4B679F" />
            </button>
          ) : (
            !isBusy && <Search size={20} color="#4B679F" />
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm z-50">
          {error}
        </div>
      )}

      {/* Suggestions dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div
          ref={resultsRef}
          id={`${uniqueId.current}-listbox`}
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-2xl shadow-lg max-h-60 overflow-y-auto z-50"
        >
          {suggestions.map((s, i) => renderSuggestionItem(s, i))}
        </div>
      )}

      {/* Empty state */}
      {isOpen &&
        query.length >= 2 &&
        suggestions.length === 0 &&
        !isBusy &&
        !error && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-card border border-border rounded-lg shadow-lg text-muted-foreground text-sm z-50">
            No locations found for &ldquo;{query}&rdquo;
          </div>
        )}
    </div>
  );
};

export default PlaceSearchBox;
