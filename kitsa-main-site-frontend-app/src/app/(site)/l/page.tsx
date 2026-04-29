"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { EnvironmentOutlined } from "@ant-design/icons";
import { Map, Filter } from "lucide-react";

import { useAuth } from "@/components/contexts/AuthContext";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import { showSuccessToast } from "@/components/ui/Toast";
import { FilterState, LoadingState } from "@/types/sites/site-finder";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import { getSiteList } from "@/app/api/site/list";
import { Site } from "@/types/sites/list";
import FilterSidebar from "@/components/ui/sites/FilterSidebar";
import {
  filterStateToUrlParams,
  urlParamsToFilterState,
  hasUrlFilters,
} from "@/utils/urlFilters";


const DEFAULT_FILTER_STATE: FilterState = {
  condition: "",
  sponsor: "",
  facilityName: "",
  nctID: "",
  organizationId: undefined,
  siteGroups: [],
  affiliatedGroups: [],
  country: [],
  recruitmentStatus: "",
  searchQuery: "",
};

export default function ListViewPage() {
  const { user, isAuthenticated } = useAuth();

  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Primary state - using FilterState directly, sourced from URL only
  const [filterState, setFilterState] = useState<FilterState>(() => {
    if (typeof window !== "undefined") {
      // First, check URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      if (hasUrlFilters(urlParams)) {
        const urlFilters = urlParamsToFilterState(urlParams);
        return {
          ...DEFAULT_FILTER_STATE,
          ...urlFilters,
        };
      }
    }
    return DEFAULT_FILTER_STATE;
  });

  // Detect mobile based on screen size
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    // Run once on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Update FilterState and keep URL query params in sync (filters via compact keys)
  const updateFilterState = useCallback(
    (updates: Partial<FilterState>) => {
      setFilterState((prev) => {
        const newState = { ...prev, ...updates };
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          const currentParams = new URLSearchParams(url.search);

          // Remove existing filter params
          ["f", "s", "c", "t", "o", "g", "ag", "ct", "rs"].forEach((param) => {
            currentParams.delete(param);
          });

          // Add new filter params based on updated state
          const filterParams = filterStateToUrlParams(newState);
          filterParams.forEach((value, key) => {
            currentParams.set(key, value);
          });

          // Preserve any non-filter params (e.g., x/y/z)
          const newUrl = `${url.pathname}${currentParams.toString() ? `?${currentParams.toString()}` : ""
            }`;
          window.history.replaceState({}, "", newUrl);
        }
        return newState;
      });
    },
    []
  );

  // Loading state for FilterMenu
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    type: "initial",
    message: "",
  });

  const [data, setData] = useState<Site[]>([]);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });
  const listContainerRef = useRef<HTMLDivElement | null>(null);

  // Update loading state
  const updateLoadingState = useCallback(
    (isLoading: boolean, type?: LoadingState["type"], message?: string) => {
      setLoadingState({
        isLoading,
        type: type || "initial",
        message: message || (isLoading ? "Loading..." : ""),
      });
      setLoading(isLoading);
    },
    []
  );

  const toggleFavorite = async (row: any, isSaved: boolean) => {
    if (!isAuthenticated || !user) {
      console.error("Please log in to save favourites");
      return;
    }

    setLoadingRowId(row.id);

    try {
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(row.id)] = false;
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      await updateSavedSite({
        user_id: Number(user?.id),
        site_id: Number(row.id),
      });

      setData((prev) =>
        prev.map((item) =>
          item.id === row.id ? { ...item, is_saved: !isSaved } : item
        )
      );

      showSuccessToast(
        isSaved ? "Site removed from saved sites" : "Site saved successfully"
      );
    } catch (error) {
      console.error(
        isSaved
          ? "Failed to remove site from saved sites"
          : "Failed to save site"
      );
    } finally {
      setLoadingRowId(null);
    }
  };

  // Update URL with map position (x, y, z) from localStorage on initial load
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if URL already has x, y, z params
    const urlParams = new URLSearchParams(window.location.search);
    const hasMapPosition =
      urlParams.get("x") && urlParams.get("y") && urlParams.get("z");

    // Only update if URL doesn't already have map position
    if (!hasMapPosition) {
      const storedBounds = localStorage.getItem("map-bounds");
      if (storedBounds) {
        try {
          const bounds = JSON.parse(storedBounds);
          if (
            bounds.west !== undefined &&
            bounds.south !== undefined &&
            bounds.east !== undefined &&
            bounds.north !== undefined &&
            bounds.zoom !== undefined
          ) {
            // Calculate center from bounds
            const x = (bounds.west + bounds.east) / 2; // longitude
            const y = (bounds.south + bounds.north) / 2; // latitude
            const z = bounds.zoom;

            // Update URL with map position
            const url = new URL(window.location.href);
            url.searchParams.set("x", x.toString());
            url.searchParams.set("y", y.toString());
            url.searchParams.set("z", z.toString());

            window.history.replaceState({}, "", url.toString());
          }
        } catch (error) {
          console.error("Error parsing map-bounds from localStorage:", error);
        }
      }
    }
  }, []); // Only run on mount

  useEffect(() => {
    const initializeData = async () => {
      updateLoadingState(true, "initial", "Loading sites...");
      try {
        // Always read URL params client-side to avoid SSR hydration mismatch
        // (useState initializer may have run on the server where window is undefined)
        let initialFilter = filterState;
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          if (hasUrlFilters(urlParams)) {
            const urlFilters = urlParamsToFilterState(urlParams);
            initialFilter = { ...DEFAULT_FILTER_STATE, ...urlFilters };
            setFilterState(initialFilter);
          }
        }
        await fetchSites(false, 1, initialFilter);
      } catch (error) {
        console.error("Error initializing data: " + error);
      } finally {
        updateLoadingState(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, []);

  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      updateLoadingState(true, "filter", "Loading sites...");
      await fetchSites(false, pagination.page);
      updateLoadingState(false);
    };

    if (loading) return;
    fetchData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    if (listContainerRef.current) {
      listContainerRef.current.scrollTop = 0;
    }
  }, [pagination.page]);

  const fetchSites = async (isReset: boolean, page: number, filterOverride?: FilterState) => {
    try {
      const currentFilter = filterOverride ?? filterState;
      type PayloadType = {
        conditions?: string;
        sponsors?: string;
        facility_name?: string;
        nct_id?: string;
        org_id?: string | number;
        site_tags?: string[];
        affiliated_groups?: string[];
        country?: string;
        recruit_status?: string;
        west?: number;
        south?: number;
        east?: number;
        north?: number;
      };

      const payload: PayloadType = isReset
        ? {}
        : {
          conditions: currentFilter.condition || undefined,
          sponsors: currentFilter.sponsor || undefined,
          facility_name: currentFilter.facilityName || undefined,
          nct_id: currentFilter.nctID || undefined,
          org_id: currentFilter.organizationId || undefined,
          site_tags: currentFilter.siteGroups?.length ? currentFilter.siteGroups : undefined,
          affiliated_groups: currentFilter.affiliatedGroups?.length ? currentFilter.affiliatedGroups : undefined,
          country: currentFilter.country?.length ? currentFilter.country.join(",") : undefined,
          recruit_status: currentFilter.recruitmentStatus || undefined,
        };

      // Get bounds from localStorage, but only if URL has map position (x, y, z)
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        const hasMapPosition =
          url.searchParams.get("x") &&
          url.searchParams.get("y") &&
          url.searchParams.get("z");

        if (hasMapPosition) {
          const storedBounds = localStorage.getItem("map-bounds");
          if (storedBounds) {
            const bounds = JSON.parse(storedBounds);
            payload.west = bounds.west;
            payload.south = bounds.south;
            payload.east = bounds.east;
            payload.north = bounds.north;
          }
        }
      }

      // Build API payload, only including defined and non-empty values
      const apiPayload: any = {
        page: page - 1,
        limit: pagination.pageSize,
      };

      // Add filter parameters only if they have values
      if (payload.conditions) apiPayload.conditions = payload.conditions;
      if (payload.sponsors) apiPayload.sponsors = payload.sponsors;
      if (payload.facility_name) apiPayload.facility_name = payload.facility_name;
      if (payload.nct_id) apiPayload.nct_id = payload.nct_id;
      if (payload.org_id !== undefined) apiPayload.org_id = String(payload.org_id);
      if (payload.site_tags?.length) apiPayload.site_tags = payload.site_tags;
      if (payload.affiliated_groups?.length) apiPayload.affiliated_groups = payload.affiliated_groups;
      if (payload.country) apiPayload.country = payload.country;
      if (payload.recruit_status) apiPayload.recruit_status = payload.recruit_status;
      if (payload.west !== undefined) apiPayload.west = payload.west;
      if (payload.south !== undefined) apiPayload.south = payload.south;
      if (payload.east !== undefined) apiPayload.east = payload.east;
      if (payload.north !== undefined) apiPayload.north = payload.north;

      const responseData = await getSiteList(apiPayload);

      if (responseData.status === "error") {
        console.error(responseData.message || "Failed to fetch sites.");
        return;
      }

      const siteList = responseData.data?.sites || [];
      setData(siteList || []);
      setPagination((p) => ({
        ...p,
        total: responseData.data?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch saved sites.");
    }
  };

  const handleApplyFilters = async () => {
    updateLoadingState(true, "filter", "Applying filters...");
    await fetchSites(false, 1);
    setPagination((p) => ({ ...p, page: 1 }));
    updateLoadingState(false);
  };

  const handleResetFilters = async () => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);

      // Clear any map bounds from URL
      ["west", "south", "east", "north"].forEach((param) => {
        url.searchParams.delete(param);
      });

      // Clear filter params from URL
      ["f", "s", "c", "t", "o", "g", "ag", "ct", "rs"].forEach((param) => {
        url.searchParams.delete(param);
      });

      window.history.replaceState({}, "", url.toString());
    }

    setFilterState(DEFAULT_FILTER_STATE);

    updateLoadingState(true, "filter", "Resetting filters...");
    await fetchSites(true, 1);
    setPagination((p) => ({ ...p, page: 1 }));
    updateLoadingState(false);
  };

  const router = useRouter();

  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      if (view === "map") {
        const currentSearchParams = new URLSearchParams(window.location.search);
        const searchParams = currentSearchParams.toString()
          ? `?${currentSearchParams.toString()}`
          : "";
        router.push(`/s${searchParams}`);
      }
    },
    [router, filterState]
  );


  const formatAddress = (site: Site): string => {
    return [site.city, site.state, site.zip].filter(Boolean).join(", ");
  };

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);


  return (
    <FilterSidebar
      filterState={filterState}
      updateFilterState={updateFilterState}
      onReset={handleResetFilters}
      onApply={handleApplyFilters}
      isFiltersLoading={
        loadingState.isLoading && loadingState.type === "filter"
      }
      isMapView={false}
    >
      <div className="flex flex-1 min-w-0 h-full relative">
        <div
          className="flex-1 min-w-0 flex flex-col relative overflow-x-hidden"
          style={{ height: "calc(100vh - 64px)" }}
        >
          {/* Header with White Background and Bottom Border */}
          <div className={`bg-card border-b border-border ${isMobile ? 'pl-3' : 'pl-3'} pr-4 py-3 h-[60px] flex items-center justify-between gap-3`}>
            <div className="flex items-center gap-2 text-sm">
              {/* Mobile filter trigger */}
              {isMobile && (
                <button
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent("toggle-filter-sidebar"));
                  }}
                  className="md:hidden flex items-center bg-card rounded-full hover:bg-background transition-colors border h-10 px-[14px] gap-2 "
                  aria-label="Open filters"
                >
                  <Filter className="h-4 w-4 text-foreground" />
                  <span className="text-sm font-normal text-foreground">Filters</span>
                </button>
              )}
              <span className="text-muted-foreground sm:inline">Showing</span>
              <span className="font-semibold text-foreground">{pagination.total > 100000 ? "100,000+" : pagination.total}</span>
              <span className="text-muted-foreground sm:inline">sites</span>
            </div>
            <button
              onClick={() => handleToggleView("map")}
              className="flex items-center bg-[#E96C2E] text-white font-medium text-[0.8125rem] px-4 py-2 rounded-full hover:bg-[#d85f26] transition-colors"
              title="Switch to map view"
            >
              <Map className="w-4 h-4 mr-2" />
              <span className="font-medium hidden sm:inline">Map</span>
            </button>
          </div>

          {/* Site Cards List */}
          <div
            ref={listContainerRef}
            className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 relative"
          >
            {/* Full spinner only on initial load */}
            {loading && isInitialLoad ? (
              <div className="flex items-center justify-center py-12">
                <Spin size="medium" color="#1677ff" />
              </div>
            ) : data.length === 0 && !loading ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                No results found.
              </div>
            ) : (
              <div className={`space-y-3 transition-opacity duration-150 ${loading ? "opacity-40 pointer-events-none" : "opacity-100"}`}>
                {/* Overlay spinner for page-change loads */}
                {loading && !isInitialLoad && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <Spin size="medium" color="#1677ff" />
                  </div>
                )}
                {data.map((site) => (
                  <a
                    key={site.id}
                    href={`/s/${site.profile_id}`}
                    onClick={(e) => { e.preventDefault(); router.push(`/s/${site.profile_id}`); }}
                    className="block w-full max-w-full overflow-hidden bg-card border border-border rounded-lg p-4 mb-3 relative cursor-pointer hover:border-[#BDBDBD] hover:shadow-md transition-all"
                  >
                    {/* Cards stack vertically on < 1024px, row layout on desktop */}
                    <div className="flex min-w-0 flex-col lg:flex-row items-start lg:items-center gap-3 lg:gap-4 pr-12 lg:pr-0">
                      {/* Part 1: Name + Location (40% on desktop) */}
                      <div className="lg:w-[40%] w-full min-w-0">
                        <h2 className="text-foreground text-sm font-semibold line-clamp-2 lg:truncate">
                          {site.name || site.profile_id}
                        </h2>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <EnvironmentOutlined className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
                          <span className="truncate">{formatAddress(site)}</span>
                        </div>

                        {/* Mobile / tablet stats row */}
                        <div className="flex items-center gap-3 mt-2 lg:hidden text-xs">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-primary">{site.recruiting_trials_count || 0}</span>
                            <span className="text-muted-foreground">Active</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-foreground">{site.total_trials_count || 0}</span>
                            <span className="text-muted-foreground">Total</span>
                          </div>
                        </div>

                        {/* Mobile / tablet sponsors & conditions */}
                        <div className="flex flex-wrap items-center gap-1 mt-1.5 lg:hidden">
                          {site.all_sponsors && site.all_sponsors.length > 0 && (
                            <div className="flex items-center gap-1">
                              <ChipItems
                                items={site.all_sponsors}
                                size="small"
                                chipColor="sponsor"
                                maxVisible={2}
                              />
                            </div>
                          )}
                          {site.all_conditions && site.all_conditions.length > 0 && (
                            <div className="flex items-center gap-1">
                              <ChipItems
                                items={site.all_conditions}
                                size="small"
                                chipColor="condition"
                                maxVisible={2}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Part 2: Statistics (20% on desktop - centered) */}
                      <div className="hidden lg:flex lg:w-[20%] items-center justify-center gap-6 flex-shrink-0">
                        <div className="text-center">
                          <p className="font-bold text-foreground">{site.total_trials_count || 0}</p>
                          <p className="text-xs text-muted-foreground">Total Trials</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-foreground">{site.recruiting_trials_count || 0}</p>
                          <p className="text-xs text-muted-foreground">Active Trials</p>
                        </div>
                      </div>

                      {/* Part 3: Sponsors & Conditions (40% on desktop - rest) */}
                      <div className="hidden lg:flex flex-col gap-1 lg:w-[40%] min-w-0 overflow-hidden">
                        {/* Sponsors */}
                        {site.all_sponsors && site.all_sponsors.length > 0 && (
                          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
                            <ChipItems
                              items={site.all_sponsors}
                              size="small"
                              chipColor="sponsor"
                              maxVisible={2}
                            />
                          </div>
                        )}
                        {/* Conditions */}
                        {site.all_conditions && site.all_conditions.length > 0 && (
                          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
                            <ChipItems
                              items={site.all_conditions}
                              size="small"
                              chipColor="condition"
                              maxVisible={2}
                            />
                          </div>
                        )}
                      </div>

                      {/* Right Section: Action Icons - Part of flex row on desktop, absolute on mobile */}
                      <div className="absolute top-4 right-4 lg:relative lg:top-auto lg:right-auto flex flex-row items-center gap-2 flex-shrink-0">
                        {/* Favorite Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            toggleFavorite(site, site.is_saved || false);
                          }}
                          className="hover:bg-muted rounded transition-colors cursor-pointer p-1"
                          aria-label={
                            site.is_saved ? "Remove favorite" : "Add favorite"
                          }
                        >
                          {loadingRowId === site.id ? (
                            <Spin size="small" />
                          ) : (
                            <Icon
                              icon={
                                site.is_saved
                                  ? "tabler:heart-filled"
                                  : "tabler:heart"
                              }
                              width="20"
                              height="20"
                              color="#9CA3AF"
                            />
                          )}
                        </button>
                        {/* View Details Arrow */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            router.push(`/s/${site.profile_id}`);
                          }}
                          className="hover:bg-muted rounded transition-colors cursor-pointer p-1"
                          aria-label="View site details"
                        >
                          <Icon
                            icon="mdi:chevron-right"
                            width="20"
                            height="20"
                            color="#9CA3AF"
                          />
                        </button>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3">
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() =>
                    setPagination((p) => ({
                      ...p,
                      page: Math.max(1, p.page - 1),
                    }))
                  }
                  disabled={pagination.page === 1 || loading}
                  className="px-3 py-1 text-sm text-foreground hover:bg-muted rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  &lt; Previous
                </button>
                <div className="flex items-center gap-2">
                  {Array.from(
                    { length: Math.min(5, totalPages) },
                    (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() =>
                            setPagination((p) => ({ ...p, page: pageNum }))
                          }
                          disabled={loading}
                          className={`w-8 h-8 text-sm rounded-full flex items-center justify-center ${pagination.page === pageNum
                            ? "bg-primary text-white border-2 border-primary"
                            : "text-foreground hover:bg-muted border-2 border-transparent"
                            } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}
                </div>
                <button
                  onClick={() =>
                    setPagination((p) => ({
                      ...p,
                      page: Math.min(totalPages, p.page + 1),
                    }))
                  }
                  disabled={pagination.page >= totalPages || loading}
                  className="px-3 py-1 text-sm text-foreground hover:bg-muted rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next &gt;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </FilterSidebar>
  );
}
