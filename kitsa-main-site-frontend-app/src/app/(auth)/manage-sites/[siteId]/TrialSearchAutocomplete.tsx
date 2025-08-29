import React, {
  useState,
  useEffect,
  useRef,
  KeyboardEvent,
  ChangeEvent,
} from "react";
import { Search, X } from "lucide-react";

import { showErrorToast } from "@/components/ui/Toast";
import { websiteGeneralFilterValues } from "@/app/api/common";

interface TrialData {
  name: string;
  formatted_address: string;
  site_id: number;
}

interface TrialSearchAutocompleteProps {
  onTrialSelect: (trial: TrialData) => Promise<void>;
  placeholder?: string;
  className?: string;
  minSearchLength?: number;
  debounceMs?: number;
  style?: React.CSSProperties;
}

const TrialSearchAutocomplete: React.FC<TrialSearchAutocompleteProps> = ({
  onTrialSelect,
  placeholder = "Add Trial",
  className = "",
  minSearchLength = 3,
  debounceMs = 300,
  style = {},
}) => {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<TrialData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);
  const [preventSearch, setPreventSearch] = useState<boolean>(false);
  const [hasSelectedResult, setHasSelectedResult] = useState<boolean>(false);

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

    // Don't search if we have a selected result, are preventing search, or query is too short
    if (
      hasSelectedResult ||
      preventSearch ||
      query.trim().length < minSearchLength
    ) {
      if (preventSearch) {
        setPreventSearch(false);
      }
      if (query.trim().length < minSearchLength) {
        setResults([]);
        setIsOpen(false);
      }
      return;
    }

    debounceRef.current = setTimeout(() => {
      searchTrials(query);
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, debounceMs, preventSearch, hasSelectedResult, minSearchLength]);

  const searchTrials = async (searchQuery: string): Promise<void> => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    try {
      // TODO: Replace with your actual trial search API endpoint
      if (!activeOrganization?.org_uq_id) {
        throw new Error("Active organization ID is required");
      }

      const apiParams = {
        kitsa_admin: ["admin", "superadmin"].includes(activeOrganization.role),
        module: "site_locations",
        text_filter: searchQuery,
      };
      const response = await websiteGeneralFilterValues(apiParams);
      console.log(response);
      setResults(response?.sites);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err?.message || "Failed to fetch sites.");
        setResults([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newValue = e.target.value;
    setQuery(newValue);

    // If user is manually typing (clearing or changing the selected result), reset the selection state
    if (hasSelectedResult) {
      setHasSelectedResult(false);
      setPreventSearch(false);
    }
  };

  const handleResultSelect = async (trial: TrialData): Promise<void> => {
    try {
      // Set flags to prevent further searching and dropdown opening
      setPreventSearch(true);
      setHasSelectedResult(true);
      setQuery(trial.name);
      setIsOpen(false);
      setSelectedIndex(-1);

      // Call the API to add the trial to the site
      await onTrialSelect(trial);

      // Clear the search after successful selection
      clearSearch();
    } catch (error) {
      // Reset flags on error so user can try again
      setPreventSearch(false);
      setHasSelectedResult(false);
      showErrorToast("Failed to add trial to site");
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

  const handleInputFocus = (): void => {
    // Only open dropdown if no result has been selected and we have results
    if (!hasSelectedResult && results.length > 0) {
      setIsOpen(true);
    }
  };

  const clearSearch = (): void => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    setError(null);
    setPreventSearch(false);
    setHasSelectedResult(false);
    inputRef.current?.focus();
  };

  const renderResultItem = (trial: TrialData, index: number) => {
    return (
      <div
        key={trial.site_id}
        onClick={() => handleResultSelect(trial)}
        className={`flex items-start px-3 py-3 cursor-pointer transition-colors ${
          index === selectedIndex
            ? "bg-blue-50 border-l-4 border-blue-500"
            : "hover:bg-gray-50"
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900 text-sm mb-1">
            {trial.name}
          </div>
          <div className="text-xs text-gray-500 space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">Site ID:</span>
              <span>{trial.site_id}</span>
            </div>
            {trial.formatted_address && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Formatted Address:</span>
                <span>{trial.formatted_address}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative trial-search-container ${
        className ? ` ${className}` : "w-[300px]"
      }`}
    >
      {/* Search Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="w-full focus:outline-none focus:border-transparent"
          style={{
            height: 58,
            borderRadius: 32,
            paddingRight: 28,
            paddingLeft: 24,
            gap: 12,
            fontSize: 16,
            position: "relative",
            zIndex: 10,
            border: "1px solid #DDDDDD",
            fontFamily: "Inter",
            fontWeight: 400,
            lineHeight: "100%",
            letterSpacing: "0%",
            color: hasSelectedResult ? "#2563eb" : "#8FA0C1",
            backgroundColor: hasSelectedResult ? "#eff6ff" : "white",
            ...style,
          }}
        />

        {/* Icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 z-10 top-[1px]">
          {isLoading && (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#4B679F] border-t-transparent mr-2" />
          )}
          {query && !isLoading ? (
            <button
              onClick={clearSearch}
              className="p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
              type="button"
            >
              <X size={14} color="#4B679F" />
            </button>
          ) : (
            <Search size={20} color="#4B679F" />
          )}
        </div>
      </div>

      {/* Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div
          ref={resultsRef}
          className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-lg max-h-120 overflow-y-auto z-50"
        >
          {results.map((trial, index) => renderResultItem(trial, index))}
        </div>
      )}

      {/* No results message */}
      {isOpen &&
        query.length >= minSearchLength &&
        results.length === 0 &&
        !isLoading &&
        !error && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-white border border-gray-200 rounded-lg shadow-lg text-gray-500 text-sm z-50">
            No trials found for "{query}"
          </div>
        )}

      {/* Search hint */}
      {query.length > 0 && query.length < minSearchLength && (
        <div className="mt-1 text-xs text-gray-500">
          Type at least {minSearchLength} characters to search
        </div>
      )}
    </div>
  );
};

export default TrialSearchAutocomplete;
