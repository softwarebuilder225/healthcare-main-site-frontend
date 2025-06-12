"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import FilterMenu from "@/components/Sites/FilterMenu";
import FilterSidebar from "@/components/Sites/FilterSidebar";
import ListView from "./ListView";
import { SiteProps } from "@/types/sites/saved-site";
import SiteCardDetailModal from "@/app/(site)/s/Mapbox/MapLayerControl/SiteCardDetailModal";

// Types
interface FilterState {
  condition: string;
  sponsor: string;
  facilityName: string;
  nctID: string;
  locationType: "state" | "city" | "zip";
  locationValue: string;
}

// Constants
const INITIAL_FILTER_STATE: FilterState = {
  condition: "",
  sponsor: "",
  facilityName: "",
  nctID: "",
  locationType: "state",
  locationValue: "",
};

const AVAILABLE_CONDITIONS = ["All", "Breast Cancer", "Diabetes"];
const AVAILABLE_SPONSORS = ["All"];

const URL_PARAM_MAP = {
  condition: "condition",
  sponsor: "sponsor",
  facilityName: "facility_name",
  nctID: "nct_id",
  locationType: "location-type",
  locationValue: "location-value",
} as const;

const MAP_PARAMS_TO_REMOVE = ["lng", "lat", "zoom"];
const BOUNDS_PARAMS_TO_REMOVE = ["west", "south", "east", "north"];

/**
 * Utility functions
 */
const filterUtils = {
  // Check if filter value is active
  isActive: (value: string): boolean => Boolean(value?.trim()),

  // Get active filters only
  getActiveFilters: (filters: FilterState): Record<string, string> => {
    return Object.entries(filters).reduce((acc, [key, value]) => {
      if (filterUtils.isActive(value as string) && key !== "locationType") {
        acc[key] = (value as string).trim();
      }
      return acc;
    }, {} as Record<string, string>);
  },

  // Update URL parameters
  updateURL: (filters: FilterState): void => {
    const url = new URL(window.location.href);

    // Remove map-related parameters
    MAP_PARAMS_TO_REMOVE.forEach((param) => url.searchParams.delete(param));

    // Update filter parameters
    Object.entries(URL_PARAM_MAP).forEach(([filterKey, urlKey]) => {
      const value = filters[filterKey as keyof FilterState];

      if (filterUtils.isActive(value as string)) {
        url.searchParams.set(urlKey, value as string);
      } else {
        url.searchParams.delete(urlKey);
      }
    });

    window.history.replaceState({}, "", url.toString());
  },

  // Load filters from URL
  loadFromURL: (): Partial<FilterState> => {
    const params = new URLSearchParams(window.location.search);
    const filters: Partial<FilterState> = {};

    Object.entries(URL_PARAM_MAP).forEach(([filterKey, urlKey]) => {
      const value = params.get(urlKey);
      if (value) {
        (filters as any)[filterKey] = value;
      }
    });

    return filters;
  },

  // Clear all URL parameters
  clearURL: (): void => {
    const url = new URL(window.location.href);

    Object.values(URL_PARAM_MAP).forEach((param) =>
      url.searchParams.delete(param)
    );
    BOUNDS_PARAMS_TO_REMOVE.forEach((param) => url.searchParams.delete(param));

    window.history.replaceState({}, "", url.toString());
  },

  // Map metadata to filter state
  mapMetadataToFilters: (metadata: any): Partial<FilterState> => {
    if (!metadata) return {};

    const filters: Partial<FilterState> = {};

    if (metadata.conditions?.length > 0) {
      filters.condition = metadata.conditions[0];
    }

    if (metadata.sponsors?.length > 0) {
      filters.sponsor = metadata.sponsors[0];
    }

    if (metadata.facility_name) {
      filters.facilityName = metadata.facility_name;
    }

    if (metadata.nct_id) {
      filters.nctID = metadata.nct_id;
    }

    // Handle location data
    if (metadata.state) {
      filters.locationType = "state";
      filters.locationValue = metadata.state;
    } else if (metadata.city) {
      filters.locationType = "city";
      filters.locationValue = metadata.city;
    } else if (metadata.zip) {
      filters.locationType = "zip";
      filters.locationValue = metadata.zip;
    }

    return filters;
  },
};

/**
 * Main component
 */
export default function SiteFinderListView() {
  // Core state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openFilterSidebar, setOpenFilterSidebar] = useState<boolean>(false);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [isFiltersLoading, setIsFiltersLoading] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(
    null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>("");

  const handleViewSiteDetails = (site: SiteProps) => {
    setSelectedSiteId(site.profile_id || site.id || null);
    setSelectedSiteName(site.name);
    setIsModalOpen(true);
  };

  // Consolidated filter state
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);

  // Refs for preventing duplicate operations
  const eventListenersAttached = useRef(false);
  const isInitialized = useRef(false);

  // Responsive handler
  const handleResize = useCallback(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Filter update handlers
  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => {
        const newFilters = { ...prev, [key]: value };
        filterUtils.updateURL(newFilters);
        return newFilters;
      });
    },
    []
  );

  const updateFilters = useCallback((updates: Partial<FilterState>) => {
    setFilters((prev) => {
      const newFilters = { ...prev, ...updates };
      filterUtils.updateURL(newFilters);
      return newFilters;
    });
  }, []);

  // Event handlers
  const handleApplyFilters = useCallback(() => {
    const activeFilters = filterUtils.getActiveFilters(filters);
    console.log("Applying filters:", activeFilters);

    filterUtils.updateURL(filters);

    window.dispatchEvent(
      new CustomEvent("apply-filters-list", {
        detail: activeFilters,
      })
    );
  }, [filters]);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTER_STATE);
    filterUtils.clearURL();
    window.dispatchEvent(new CustomEvent("list-filters-cleared"));
  }, []);

  // Initialize responsive state
  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  // Initialize filters from URL on mount
  useEffect(() => {
    if (!isInitialized.current) {
      const urlFilters = filterUtils.loadFromURL();

      if (Object.keys(urlFilters).length > 0) {
        setFilters((prev) => ({ ...prev, ...urlFilters }));
      }

      // Dispatch initial filter application
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("apply-filters-list"));
      }, 100);

      isInitialized.current = true;
    }
  }, []);

  // Handle filter metadata changes
  useEffect(() => {
    if (filterMetadata) {
      const mappedFilters = filterUtils.mapMetadataToFilters(filterMetadata);

      if (Object.keys(mappedFilters).length > 0) {
        updateFilters(mappedFilters);
      }
    }
  }, [filterMetadata, updateFilters]);

  // Setup event listeners
  useEffect(() => {
    if (eventListenersAttached.current) return;

    const handleFilterEvent = (event: CustomEvent) => {
      console.log("Filter event received:", event.detail);
    };

    const handleClearEvent = () => {
      console.log("Clear filter event received");
    };

    window.addEventListener(
      "apply-filters-list",
      handleFilterEvent as EventListener
    );
    window.addEventListener("list-filters-cleared", handleClearEvent);

    eventListenersAttached.current = true;

    return () => {
      window.removeEventListener(
        "apply-filters-list",
        handleFilterEvent as EventListener
      );
      window.removeEventListener("list-filters-cleared", handleClearEvent);
      eventListenersAttached.current = false;
    };
  }, []);

  // Calculate dynamic height
  const listViewHeight = `calc(100vh - ${isMobile ? "44px" : "64px"} - ${
    isMobile ? "64px" : "72px"
  })`;

  return (
    <FilterSidebar
      showFilter={openFilterSidebar}
      setOpenFilterSidebar={setOpenFilterSidebar}
      availableConditions={AVAILABLE_CONDITIONS}
      availableSponsors={AVAILABLE_SPONSORS}
      selectedCondition={filters.condition}
      selectedSponsor={filters.sponsor}
      selectedFacilityName={filters.facilityName}
      selectedNctID={filters.nctID}
      selectedLocationType={filters.locationType}
      selectedLocationValue={filters.locationValue}
      onConditionChange={(value) => updateFilter("condition", value)}
      onSponsorChange={(value) => updateFilter("sponsor", value)}
      onFacilityNameChange={(value) => updateFilter("facilityName", value)}
      onNctIDChange={(value) => updateFilter("nctID", value)}
      onLocationTypeChange={(value) =>
        updateFilter("locationType", value as "state" | "city" | "zip")
      }
      onLocationValueChange={(value) => updateFilter("locationValue", value)}
      onReset={handleResetFilters}
      onApply={handleApplyFilters}
      isFiltersLoading={isFiltersLoading}
    >
      {/* Filter Menu */}
      <div className="w-full h-[72px]">
        <FilterMenu
          selectedCondition={filters.condition}
          selectedSponsor={filters.sponsor}
          selectedFacilityName={filters.facilityName}
          selectedNctID={filters.nctID}
          selectedLocationValue={filters.locationValue}
          isFiltersLoading={isFiltersLoading}
          openFilterSidebar={openFilterSidebar}
          setOpenFilterSidebar={setOpenFilterSidebar}
          isMapView={false}
          isListView={true}
        />
      </div>

      {/* List View Container */}
      <div className="relative">
        <div
          className="absolute left-0 right-0 top-0 z-30 bg-white dark:bg-gray-800 list-modal list-open"
          style={{ height: listViewHeight }}
        >
          <ListView
            searchQuery={searchQuery}
            condition={filters.condition}
            sponsor={filters.sponsor}
            facilityName={filters.facilityName}
            nctID={filters.nctID}
            locationType={filters.locationType}
            locationValue={filters.locationValue}
            setSearchQuery={setSearchQuery}
            setCondition={(value) => updateFilter("condition", value)}
            setSponsor={(value) => updateFilter("sponsor", value)}
            setFacilityName={(value) => updateFilter("facilityName", value)}
            setNctID={(value) => updateFilter("nctID", value)}
            setLocationType={(value) =>
              updateFilter("locationType", value as "state" | "city" | "zip")
            }
            setLocationValue={(value) => updateFilter("locationValue", value)}
            setFilterMetadata={setFilterMetadata}
            setIsFiltersLoading={setIsFiltersLoading}
            handleViewSiteDetails={handleViewSiteDetails}
          />
        </div>
        <SiteCardDetailModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          facilityId={selectedSiteId || undefined}
          facilityName={selectedSiteName}
        />
      </div>
    </FilterSidebar>
  );
}
