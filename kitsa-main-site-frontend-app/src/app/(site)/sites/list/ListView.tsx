"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ListViewProps } from "@/types/sites/list";
import { getSiteList } from "@/app/api/site/list";

// Components
import SiteCard from "@/components/Sites/ListView/SiteCard";
import FilterChips from "@/components/Sites/ListView/FilterChips";
import Pagination from "@/components/Sites/ListView/Pagination";
import LoadingSpinner from "@/components/Sites/ListView/LoadingSpinner";

// Custom hooks
import { useFavorites } from "@/hooks/useFavorites";
import { useDebounce } from "@/hooks/useDebounce";

// Types
interface Site {
  id: number;
  profile_id?: number | string;
  name: string;
  city?: string;
  state?: string;
  zip?: string;
  email?: string;
  phone?: string;
  image?: string;
  recruiting_trials_count?: number;
  total_trials_count?: number;
  all_conditions?: string[];
  sponsor?: string[];
  is_saved?: boolean;
}

interface FilterBounds {
  west: string | null;
  south: string | null;
  east: string | null;
  north: string | null;
}

function ListView({
  searchQuery,
  condition,
  sponsor,
  facilityName,
  nctID,
  locationType = "state",
  locationValue,
  setSearchQuery,
  setCondition,
  setSponsor,
  setFacilityName,
  setNctID,
  setLocationType,
  setLocationValue,
  setFilterMetadata,
  setIsFiltersLoading,
}: ListViewProps) {
  const router = useRouter();

  // Core state
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const [totalSites, setTotalSites] = useState<number>(0);

  // Filter state
  const [filterBounds, setFilterBounds] = useState<FilterBounds>({
    west: null,
    south: null,
    east: null,
    north: null,
  });

  // Refs
  const isFetchingRef = useRef(false);
  const eventHandlerAttachedRef = useRef(false);

  // Custom hooks
  const { favoritedSites, toggleFavorite, updateFavoritesFromSites } = useFavorites();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Toggle card expansion
  const toggleExpand = useCallback((index: number) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  }, []);

  // Clear individual filter
  const clearFilter = useCallback((filterType: string) => {
    const url = new URL(window.location.href);

    switch (filterType) {
      case 'condition':
        setCondition("");
        url.searchParams.delete("condition");
        break;
      case 'sponsor':
        setSponsor("");
        url.searchParams.delete("sponsor");
        break;
      case 'facilityName':
        setFacilityName("");
        url.searchParams.delete("facility_name");
        break;
      case 'nctID':
        setNctID("");
        url.searchParams.delete("nct_id");
        break;
      case 'location':
        setLocationValue("");
        setLocationType("state");
        url.searchParams.delete("location-type");
        url.searchParams.delete("location-value");
        break;
      case 'bounds':
        setFilterBounds({ west: null, south: null, east: null, north: null });
        url.searchParams.delete("west");
        url.searchParams.delete("south");
        url.searchParams.delete("east");
        url.searchParams.delete("north");
        break;
    }

    window.history.replaceState({}, "", url.toString());
    fetchSites(0, pageSize);
  }, [setCondition, setSponsor, setFacilityName, setNctID, setLocationValue, setLocationType, pageSize]);

  // Fetch sites data
  const fetchSites = useCallback(async (
    page = currentPage,
    limit = pageSize,
    isFilter = true,
    includeBounds = true
  ) => {
    if (isFetchingRef.current) return;

    isFetchingRef.current = true;
    setLoading(true);
    setIsFiltersLoading(true);

    try {
      const url = new URL(window.location.href);
      const requestData: any = {
        page,
        limit,
        sort_by: "name",
        sort_dir: "asc",
      };

      // Handle bounds
      if (includeBounds) {
        const bounds = {
          west: url.searchParams.get("west"),
          south: url.searchParams.get("south"),
          east: url.searchParams.get("east"),
          north: url.searchParams.get("north"),
        };

        setFilterBounds(bounds);

        if (bounds.west && bounds.south && bounds.east && bounds.north) {
          requestData.west = parseFloat(bounds.west);
          requestData.south = parseFloat(bounds.south);
          requestData.east = parseFloat(bounds.east);
          requestData.north = parseFloat(bounds.north);
        }
      }

      // Add search query
      requestData.nlq = url.searchParams.get("q") || searchQuery;

      // Handle filters
      if (isFilter) {
        const filterParams = {
          condition: url.searchParams.get("condition") || "",
          sponsor: url.searchParams.get("sponsor") || "",
          facility_name: url.searchParams.get("facility_name") || "",
          nct_id: url.searchParams.get("nct_id") || "",
          locationType: url.searchParams.get("location-type") || "state",
          locationValue: url.searchParams.get("location-value") || "",
        };

        // Update state with URL params
        setCondition(filterParams.condition);
        setSponsor(filterParams.sponsor);
        setFacilityName(filterParams.facility_name);
        setNctID(filterParams.nct_id);
        setLocationType(filterParams.locationType as "state" | "city" | "zip");
        setLocationValue(filterParams.locationValue);

        // Add to request
        Object.assign(requestData, {
          conditions: filterParams.condition,
          sponsors: filterParams.sponsor,
          facility_name: filterParams.facility_name,
          nct_id: filterParams.nct_id,
        });

        if (filterParams.locationType && filterParams.locationValue) {
          requestData[filterParams.locationType] = filterParams.locationValue;
        }
      }

      const response = await getSiteList(requestData);

      if (response.status === "success" && response.data) {
        setSites(response.data.sites || []);

        const pagination = response.data.pagination;
        setTotalSites(pagination?.total_items || 0);
        setTotalPages(pagination?.total_pages || 1);
        setCurrentPage(pagination?.current_page || 0);

        if (response.data.filters) {
          setFilterMetadata(response.data.filters);
        }
      } else {
        setSites([]);
      }
    } catch (error) {
      console.error("Error fetching site list:", error);
      setSites([]);
      toast.error("Failed to load sites. Please try again.");
    } finally {
      setLoading(false);
      setIsFiltersLoading(false);
      setSearchQuery("");
      isFetchingRef.current = false;
    }
  }, [currentPage, pageSize, searchQuery, setCondition, setSponsor, setFacilityName, setNctID, setLocationType, setLocationValue, setFilterMetadata, setIsFiltersLoading, setSearchQuery]);

  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
      fetchSites(newPage, pageSize);
      // Scroll to top on page change
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [totalPages, pageSize, fetchSites]);

  // Handle site details view
  const handleViewSiteDetails = useCallback((site: Site) => {
    router.push(`/sites/map/${site.profile_id || site.id}`);
  }, [router]);

  // Effect for custom events
  useEffect(() => {
    if (eventHandlerAttachedRef.current) return;

    const handleApplyFiltersList = (event: CustomEvent) => {
      fetchSites(0, pageSize);
    };

    const handleListViewReset = () => {
      setFilterBounds({ west: null, south: null, east: null, north: null });
      fetchSites(0, pageSize, false, false);
    };

    window.addEventListener("apply-filters-list", handleApplyFiltersList as EventListener);
    window.addEventListener("list-filters-cleared", handleListViewReset);
    eventHandlerAttachedRef.current = true;

    return () => {
      window.removeEventListener("apply-filters-list", handleApplyFiltersList as EventListener);
      window.removeEventListener("list-filters-cleared", handleListViewReset);
      eventHandlerAttachedRef.current = false;
    };
  }, [pageSize, fetchSites]);

  // Effect for search query changes
  useEffect(() => {
    if (debouncedSearchQuery) {
      setCurrentPage(0);
      fetchSites(0, pageSize);
    }
  }, [debouncedSearchQuery, pageSize, fetchSites]);

  // Effect to update favorites when sites are loaded
  useEffect(() => {
    if (sites.length > 0 && !loading) {
      updateFavoritesFromSites(sites);
    }
  }, [sites, loading]);

  // Check if any filters are active
  const hasActiveFilters = !!(
    (filterBounds.west && filterBounds.south && filterBounds.east && filterBounds.north) ||
    (locationValue && locationType) ||
    condition ||
    sponsor ||
    facilityName ||
    nctID
  );

  return (
    <div className="container mx-auto px-4 py-4">
      <div className="flex flex-col h-full">
        {/* Filter Chips */}
        {hasActiveFilters && (
          <FilterChips
            filterBounds={filterBounds}
            locationValue={locationValue}
            locationType={locationType}
            condition={condition}
            sponsor={sponsor}
            facilityName={facilityName}
            nctID={nctID}
            onClearFilter={clearFilter}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {loading ? (
            <LoadingSpinner />
          ) : sites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.219 0-4.239.896-5.694 2.344l-.845.845A1 1 0 014 17V4a1 1 0 011-1h14a1 1 0 011 1v13a1 1 0 01-1.464.889l-.845-.845z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sites found</h3>
              <p className="text-gray-500 max-w-md">
                No sites match your current search criteria. Try adjusting your filters or search terms.
              </p>
            </div>
          ) : (
            <>
              {/* Results Summary */}
              <div className="mb-4 text-sm text-gray-600">
                Showing {Math.min((currentPage * pageSize) + 1, totalSites)}-{Math.min((currentPage + 1) * pageSize, totalSites)} of {totalSites} sites
              </div>

              {/* Site Cards */}
              <div className="space-y-4 mb-6">
                {sites.map((site, index) => (
                  <SiteCard
                    key={site.id}
                    site={site}
                    index={index}
                    isExpanded={expandedCards.has(index)}
                    isFavorited={favoritedSites.has(site.id)}
                    onToggleExpand={toggleExpand}
                    onToggleFavorite={toggleFavorite}
                    onViewDetails={handleViewSiteDetails}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalSites={totalSites}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ListView;