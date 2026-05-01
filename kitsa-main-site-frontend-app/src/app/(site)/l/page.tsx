"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Map, Filter, MapPin, ChevronLeft, ChevronRight, Heart } from "lucide-react";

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
      isFiltersLoading={loadingState.isLoading && loadingState.type === "filter"}
      isMapView={false}
    >
      <div className="flex flex-col h-full">
        <div
          ref={listContainerRef}
          className="flex-1 overflow-auto bg-secondary/30 px-3 sm:px-3 py-4"
        >
          <div className="max-w-[1400px] mx-auto">

            {/* Showing bar */}
            <div className="bg-card border border-border/60 rounded-xl px-3 sm:px-3 py-3 mb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm">
                {isMobile && (
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent("toggle-filter-sidebar"))}
                    className="inline-flex items-center justify-center border border-border bg-card text-foreground hover:bg-secondary shadow-sm px-4 md:hidden h-8 gap-2 rounded-full text-sm font-medium transition-colors"
                    aria-label="Open filters"
                  >
                    <Filter className="h-4 w-4" />
                    Filters
                  </button>
                )}
                <span className="text-[13px] text-muted-foreground/80 hidden sm:inline">Showing</span>
                <span className="font-display font-semibold text-foreground text-base tabular-nums tracking-tight">
                  {pagination.total > 100000 ? "100,000+" : pagination.total.toLocaleString()}
                </span>
                <span className="text-[13px] text-muted-foreground/80">sites</span>
              </div>
              <button
                onClick={() => handleToggleView("map")}
                className="inline-flex items-center justify-center h-8 gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 transition-opacity font-semibold"
              >
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>

            {/* Cards */}
            {loading && isInitialLoad ? (
              <div className="flex items-center justify-center py-12">
                <Spin size="medium" color="#1677ff" />
              </div>
            ) : data.length === 0 && !loading ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                No results found.
              </div>
            ) : (
              <div className={`space-y-2 relative transition-opacity duration-150 ${loading ? "opacity-40 pointer-events-none" : "opacity-100"}`}>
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
                    className="block group"
                  >
                    <div className="bg-card border border-border/60 rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 hover:shadow-md hover:border-primary/40 transition-all duration-200">
                      <div className="flex items-start sm:items-center gap-3 sm:gap-5">

                        {/* Part 1: Name + Location */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-display font-semibold text-[14px] text-foreground group-hover:text-primary transition-colors line-clamp-2 sm:truncate tracking-tight leading-snug">
                            {site.name || site.profile_id}
                          </h3>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground/80 mt-1">
                            <MapPin className="h-3 w-3 flex-shrink-0 text-primary/60" />
                            <span className="truncate">{formatAddress(site)}</span>
                          </div>
                          {/* Mobile stats */}
                          <div className="flex items-center gap-3 mt-2 sm:hidden text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-display font-semibold text-primary">{site.active_trials_count || 0}</span>
                              <span className="text-muted-foreground">Active</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="font-display font-semibold text-foreground">{site.recruiting_trials_count || 0}</span>
                              <span className="text-muted-foreground">Recruiting</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="font-display font-semibold text-foreground">{site.unique_sponsors_count || 0}</span>
                              <span className="text-muted-foreground">Sponsors</span>
                            </div>
                          </div>
                          {/* Mobile chips */}
                          <div className="flex flex-wrap items-center gap-1 mt-1.5 sm:hidden">
                            {site.all_conditions && site.all_conditions.length > 0 && (
                              <ChipItems
                                items={site.all_conditions}
                                size="small"
                                color="neutral"
                                preset="conditionPill"
                                maxVisible={2}
                              />
                            )}
                          </div>
                        </div>

                        {/* Part 2: Stats */}
                        <div className="hidden sm:flex items-center w-[260px] flex-shrink-0">
                          <div className="flex-1 text-center">
                            <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-primary">{site.active_trials_count || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Active</p>
                          </div>
                          <div className="flex-1 text-center">
                            <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-foreground">{site.recruiting_trials_count || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Recruiting</p>
                          </div>
                          <div className="flex-1 text-center">
                            <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-foreground">{site.unique_sponsors_count || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Sponsors</p>
                          </div>
                        </div>

                        {/* Part 3: Chips */}
                        <div className="hidden lg:flex flex-col gap-1.5 w-[240px] flex-shrink-0">
                          {site.all_sponsors && site.all_sponsors.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <ChipItems
                                items={site.all_sponsors}
                                size="small"
                                chipColor="sponsor"
                                preset="sponsorPill"
                                maxVisible={2}
                              />
                            </div>
                          )}
                          {site.all_conditions && site.all_conditions.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <ChipItems
                                items={site.all_conditions}
                                size="small"
                                color="neutral"
                                preset="conditionPill"
                                maxVisible={2}
                              />
                            </div>
                          )}
                        </div>

                        {/* Right icons */}
                        <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              toggleFavorite(site, site.is_saved || false);
                            }}
                            className="p-2 hover:bg-secondary rounded-full transition-colors"
                            aria-label={site.is_saved ? "Remove favorite" : "Add favorite"}
                          >
                            {loadingRowId === site.id ? (
                              <Spin size="small" />
                            ) : (
                              <Heart className={`h-3.5 w-3.5 transition-all ${site.is_saved ? "fill-primary text-primary" : "text-muted-foreground/60 hover:text-primary/70"}`} />
                            )}
                          </button>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </div>

                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Pagination — fixed at bottom */}
        {totalPages > 1 && (
          <div className="flex-shrink-0 bg-secondary/30 px-3 sm:px-6 pb-3 pt-2">
            <div className="max-w-[1400px] mx-auto">
              <div className="bg-card border border-border/60 rounded-xl px-4 py-2 flex justify-center">
                <nav className="flex items-center gap-1">
                  <button
                    onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
                    disabled={pagination.page === 1 || loading}
                    className="h-9 w-9 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (pagination.page <= 3) pageNum = i + 1;
                    else if (pagination.page >= totalPages - 2) pageNum = totalPages - 4 + i;
                    else pageNum = pagination.page - 2 + i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPagination((p) => ({ ...p, page: pageNum }))}
                        disabled={loading}
                        aria-current={pagination.page === pageNum ? "page" : undefined}
                        className={`h-9 w-9 rounded-md text-[13px] font-semibold tabular-nums transition-colors disabled:opacity-50 disabled:pointer-events-none ${pagination.page === pageNum
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPagination((p) => ({ ...p, page: Math.min(totalPages, p.page + 1) }))}
                    disabled={pagination.page >= totalPages || loading}
                    className="h-9 w-9 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}

      </div>
    </FilterSidebar>
  );
}
