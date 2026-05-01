"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronRight, Heart, MapPin } from "lucide-react";

import { getSiteList } from "@/app/api/site/list";
import { Site } from "@/types/sites/list";
import { FilterState } from "@/types/sites/site-finder";

interface SiteListPanelProps {
  filterState: FilterState;
  mapBounds?: {
    west?: number;
    south?: number;
    east?: number;
    north?: number;
  };
  onSiteClick?: (site: Site) => void;
  refreshTrigger?: number; // Trigger to force refresh when filters are applied
}

const SiteListPanel: React.FC<SiteListPanelProps> = ({
  filterState,
  mapBounds,
  onSiteClick,
  refreshTrigger,
}) => {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPaginationLoading, setIsPaginationLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });

  const [initiallyLoaded, setInitiallyLoaded] = useState(false);

  const fetchSites = useCallback(
    async (page: number, isPagination: boolean = false) => {
      setLoading(true);
      setIsPaginationLoading(isPagination);
      try {
        // Build payload with only defined/non-empty values so empty strings
        // don't leak into the API request as spurious filter params.
        const apiPayload: Parameters<typeof getSiteList>[0] = {
          page: page - 1,
          limit: pagination.pageSize,
        };

        if (filterState.condition) apiPayload.conditions = filterState.condition;
        if (filterState.sponsor) apiPayload.sponsors = filterState.sponsor;
        if (filterState.facilityName) apiPayload.facility_name = filterState.facilityName;
        if (filterState.nctID) apiPayload.nct_id = filterState.nctID;
        if (filterState.organizationId) apiPayload.org_id = String(filterState.organizationId);
        if (filterState.recruitmentStatus) apiPayload.recruit_status = filterState.recruitmentStatus;

        // Array params — passed as string[] so getSiteList sends repeated keys
        // (e.g. site_tags=tagA&site_tags=tagB) which FastAPI List[str] expects.
        if (filterState.siteGroups?.length) apiPayload.site_tags = filterState.siteGroups;
        if (filterState.affiliatedGroups?.length) apiPayload.affiliated_groups = filterState.affiliatedGroups;
        if (filterState.country?.length) apiPayload.country = filterState.country.join(",");

        // Add map bounds if all four coordinates are available
        if (
          mapBounds?.west !== undefined &&
          mapBounds?.south !== undefined &&
          mapBounds?.east !== undefined &&
          mapBounds?.north !== undefined
        ) {
          apiPayload.west = mapBounds.west;
          apiPayload.south = mapBounds.south;
          apiPayload.east = mapBounds.east;
          apiPayload.north = mapBounds.north;
        }

        const responseData = await getSiteList(apiPayload);

        if (responseData.status === "error") {
          console.error(responseData.message || "Failed to fetch sites.");
          return;
        }

        const siteList = responseData.data?.sites || [];
        setSites(siteList || []);
        setPagination((p) => ({
          ...p,
          total: responseData.data?.pagination?.total_items || 0,
        }));

        // Mark that we've successfully loaded at least once
        setInitiallyLoaded(true);
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch sites.");
      } finally {
        setLoading(false);
      }
    },
    [filterState, mapBounds, pagination.pageSize]
  );

  // Fetch sites when map bounds change (for "Search this area" functionality)
  useEffect(() => {
    // Only fetch if mapBounds are actually set (not on initial render)
    if (
      mapBounds?.west !== undefined &&
      mapBounds?.south !== undefined &&
      mapBounds?.east !== undefined &&
      mapBounds?.north !== undefined
    ) {
      setPagination((p) => ({ ...p, page: 1 }));
      fetchSites(1, false); // false = not pagination, show all skeletons
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapBounds?.west, mapBounds?.south, mapBounds?.east, mapBounds?.north]);

  // Fetch sites when refreshTrigger changes (when "Apply Filters" or "Reset All" is clicked)
  useEffect(() => {
    if (refreshTrigger !== undefined && refreshTrigger > 0) {
      setPagination((p) => ({ ...p, page: 1 }));
      fetchSites(1, false); // false = not pagination, show all skeletons
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  // Fetch sites when page changes
  useEffect(() => {
    // Only trigger pagination-based fetches after the initial load has completed
    if (pagination.page >= 1 && initiallyLoaded) {
      fetchSites(pagination.page, true); // true = pagination, show only list skeleton
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page]);

  const handleSiteClick = (site: Site, event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }

    // Show popup on map when clicking the site card
    if (
      typeof window !== "undefined" &&
      window.showSitePopup
    ) {
      window.showSitePopup(site.id, site);
    } else if (onSiteClick) {
      onSiteClick(site);
    }
  };

  const handleArrowClick = (site: Site, event: React.MouseEvent) => {
    event.stopPropagation();
    window.location.href = `/s/${site.profile_id}`;
  };

  const formatAddress = (site: Site): string => {
    return [site.city, site.state, site.zip].filter(Boolean).join(", ");
  };

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  // Skeleton components
  const HeaderSkeleton = () => (
    <div className="shrink-0 px-3 pt-4 pb-2">
      <div className="mx-auto h-9 w-48 max-w-full rounded-xl border border-border/60 bg-card/90 shadow-md animate-pulse" />
    </div>
  );

  const ListItemSkeleton = () => (
    <div className="rounded-xl border border-border/50 bg-card/95 px-3.5 py-3 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="min-h-[2.5rem] flex-1 min-w-0 space-y-2">
          <div className="h-3.5 w-[85%] max-w-[220px] rounded bg-muted animate-pulse" />
          <div className="h-3 w-3/5 max-w-[160px] rounded bg-muted animate-pulse" />
          <div className="flex gap-3 pt-1">
            <div className="h-3 w-16 rounded bg-muted animate-pulse" />
            <div className="h-3 w-20 rounded bg-muted animate-pulse" />
            <div className="h-3 w-20 rounded bg-muted animate-pulse" />
          </div>
        </div>
        <div className="flex shrink-0 gap-0.5">
          <div className="h-7 w-7 rounded-full bg-muted animate-pulse" />
          <div className="h-7 w-7 rounded-full bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  );

  const PaginationSkeleton = () => (
    <div className="shrink-0 px-3 pt-2 pb-3 flex justify-center">
      <div className="bg-card/95 backdrop-blur-md rounded-xl px-2 py-1 shadow-lg border border-border/50">
        <div className="flex items-center gap-1">
          <div className="h-7 w-7 rounded-md bg-muted animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-7 w-7 rounded-md bg-muted animate-pulse" />
          ))}
          <div className="h-7 w-7 rounded-md bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full w-full min-h-0 min-w-0 flex-col bg-transparent">
      {/* Header — same rhythm as split-view w-80 column (px-3 pt-4, pill not forced full width) */}
      {loading && !isPaginationLoading ? (
        <HeaderSkeleton />
      ) : (
        <div className="shrink-0 px-3 pt-4 pb-2">
          <div className="bg-card/95 backdrop-blur-md border border-border/60 rounded-xl shadow-md px-4 py-2 flex items-center justify-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground/70 font-medium">
              Showing
            </span>
            <span className="font-display font-semibold text-foreground text-[13px] tabular-nums tracking-tight">
              {pagination.total > 100000
                ? "100,000+"
                : pagination.total.toLocaleString()}
            </span>
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground/70 font-medium">
              Sites
            </span>
          </div>
        </div>
      )}

      {/* Site list — px-3 pt-2 pb-2 matches reference scroll area inside w-80 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-2 scrollbar-hide-on-idle">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <ListItemSkeleton key={index} />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="mx-auto mt-4 flex max-w-sm items-center justify-center rounded-xl border border-border/50 bg-card/95 px-4 py-12 text-sm text-muted-foreground shadow-md">
            No sites found
          </div>
        ) : (
          <div className="space-y-2">
            {sites.map((site) => (
              <div
                key={site.id}
                role="button"
                tabIndex={0}
                className="cursor-pointer rounded-xl border border-border/50 bg-card/95 px-3.5 py-3 shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl"
                onClick={(e) => handleSiteClick(site, e)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSiteClick(site);
                  }
                }}
                onMouseEnter={() => {
                  if (
                    typeof window !== "undefined" &&
                    window.highlightMapMarker
                  ) {
                    window.highlightMapMarker(site.id);
                  }
                }}
                onMouseLeave={() => {
                  if (
                    typeof window !== "undefined" &&
                    window.clearMapMarkerHighlight
                  ) {
                    window.clearMapMarkerHighlight();
                  }
                }}
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1">
                      <h3
                        className="font-display min-w-0 flex-1 truncate text-[13.5px] font-semibold leading-snug tracking-tight text-foreground"
                        title={site.name || site.profile_id}
                      >
                        {site.name || site.profile_id}
                      </h3>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          aria-label={
                            site.is_saved ? "Saved site" : "Save site"
                          }
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${site.is_saved ? "fill-primary text-primary" : ""}`}
                            strokeWidth={2}
                          />
                        </button>
                        <a
                          href={`/s/${site.profile_id}`}
                          rel="noopener noreferrer"
                          onClick={(e) => handleArrowClick(site, e)}
                          className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          aria-label="View site details"
                        >
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
                        </a>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/90">
                      <MapPin
                        className="h-3 w-3 shrink-0 text-primary/60"
                        aria-hidden
                      />
                      <span className="truncate">{formatAddress(site)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px]">
                      <div className="flex items-center gap-1">
                        <span className="font-display font-bold tabular-nums text-primary">
                          {site.active_trials_count ?? 0}
                        </span>
                        <span className="text-muted-foreground/80">Active</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-display font-semibold tabular-nums text-foreground">
                          {site.recruiting_trials_count ?? 0}
                        </span>
                        <span className="text-muted-foreground/80">
                          Recruiting
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-display font-semibold tabular-nums text-foreground">
                          {site.unique_sponsors_count ?? 0}
                        </span>
                        <span className="text-muted-foreground/80">
                          Sponsors
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination — matches reference markup */}
      {loading && !isPaginationLoading ? (
        <PaginationSkeleton />
      ) : (
        totalPages > 1 && (
          <div className="shrink-0 px-3 pt-2 pb-3 flex justify-center">
            <div className="bg-card/95 backdrop-blur-md rounded-xl px-2 py-1 shadow-lg border border-border/50">
              <nav className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    pagination.page > 1 &&
                    !loading &&
                    setPagination((p) => ({
                      ...p,
                      page: p.page - 1,
                    }))
                  }
                  disabled={pagination.page === 1 || loading}
                  aria-label="Previous page"
                  className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronDown className="h-3.5 w-3.5 rotate-90" />
                </button>
                {(() => {
                  const maxVisible = 5;
                  const half = Math.floor(maxVisible / 2);
                  let start = Math.max(1, pagination.page - half);
                  let end = start + maxVisible - 1;
                  if (end > totalPages) {
                    end = totalPages;
                    start = Math.max(1, end - maxVisible + 1);
                  }
                  return Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setPagination((p) => ({ ...p, page }))}
                        aria-current={pagination.page === page ? "page" : undefined}
                        className={`h-7 w-7 rounded-md text-xs font-semibold tabular-nums transition-colors ${
                          pagination.page === page
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  );
                })()}
                <button
                  type="button"
                  onClick={() =>
                    pagination.page < totalPages &&
                    !loading &&
                    setPagination((p) => ({
                      ...p,
                      page: p.page + 1,
                    }))
                  }
                  disabled={pagination.page >= totalPages || loading}
                  aria-label="Next page"
                  className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
                </button>
              </nav>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default SiteListPanel;
