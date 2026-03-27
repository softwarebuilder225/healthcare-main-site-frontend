"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Icon } from "@iconify/react";
import { EnvironmentOutlined } from "@ant-design/icons";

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
    <div className="mb-3 px-4 py-3 bg-white rounded-lg shadow-sm h-[60px] flex items-center">
      <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
    </div>
  );

  const ListItemSkeleton = () => (
    <div className="mb-3 px-4 py-3 bg-white rounded-lg shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
          <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />
          <div className="flex items-center gap-4 mt-2">
            <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
          <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );

  const PaginationSkeleton = () => (
    <div className="mt-3 px-4 py-3 bg-white rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-8 w-8 bg-gray-200 rounded animate-pulse"
            />
          ))}
        </div>
        <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      {loading && !isPaginationLoading ? (
        <HeaderSkeleton />
      ) : (
        <div className="mb-3 px-4 py-3 bg-white border-b border-gray-200 h-[60px] flex items-center">
          <div className="text-sm font-medium text-gray-700">
            {pagination.total > 100000 ? (
              <>
                Showing <span className="font-semibold">100,000+</span>{" "}
                sites
              </>
            ) : (
              <>
                Showing <span className="font-semibold">{pagination.total}</span>{" "}
                sites
              </>
            )}
          </div>
        </div>
      )}

      {/* Site List */}
      <div className="flex-1 overflow-y-auto scrollbar-hide-on-idle">
        {loading ? (
          <div>
            {Array.from({ length: 5 }).map((_, index) => (
              <ListItemSkeleton key={index} />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-500 bg-white rounded-lg shadow-sm">
            No sites found
          </div>
        ) : (
          <div className="px-2">
            {sites.map((site) => (
              <div
                key={site.id}
                className="mb-3 px-4 py-3 bg-white rounded-lg shadow-sm transition-all duration-20 hover:shadow-lg hover:shadow-grey-200/50"
                onClick={(e) => handleSiteClick(site, e)}
                onMouseEnter={() => {
                  // Highlight the corresponding marker on the map
                  if (
                    typeof window !== "undefined" &&
                    window.highlightMapMarker
                  ) {
                    window.highlightMapMarker(site.id);
                  }
                }}
                onMouseLeave={() => {
                  // Clear the highlight when mouse leaves
                  if (
                    typeof window !== "undefined" &&
                    window.clearMapMarkerHighlight
                  ) {
                    window.clearMapMarkerHighlight();
                  }
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    {/* Site Name or Profile ID */}
                    <div
                      className="text-sm font-semibold text-gray-900 truncate"
                      title={site.name || site.profile_id}
                    >
                      {site.name || site.profile_id}
                    </div>
                    {/* Address */}
                    <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                      <EnvironmentOutlined className="h-3 w-3 text-gray-500 flex-shrink-0" />
                      <span>{formatAddress(site)}</span>
                    </div>
                    {/* Trial Counts */}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-xs text-gray-600">
                        <span className="font-medium">Total Trials:</span>{" "}
                        <span className="text-[#1677FF] font-medium">
                          {site.total_trials_count || 0}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        <span className="font-medium">Active Trials:</span>{" "}
                        <span className="text-[#1677FF] font-medium">
                          {site.recruiting_trials_count || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Favorite Button */}
                    {/* <button
                      onClick={(e) =>
                        toggleFavorite(site, site.is_saved || false, e)
                      }
                      className="hover:bg-gray-100 rounded transition-colors cursor-pointer p-1"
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
                    </button> */}
                    {/* View Details Arrow */}
                    <a
                      href={`/s/${site.profile_id}`}
                      rel="noopener noreferrer"
                      onClick={(e) => handleArrowClick(site, e)}
                      className="hover:bg-gray-100 rounded transition-colors cursor-pointer"
                      aria-label="View site details"
                    >
                      <Icon
                        icon="mdi:chevron-right"
                        width="20"
                        height="20"
                        color="#9CA3AF"
                      />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {loading && !isPaginationLoading ? (
        <PaginationSkeleton />
      ) : (
        totalPages > 1 && (
          <div className="mt-3 px-4 py-3 bg-white rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <button
                onClick={() =>
                  setPagination((p) => ({
                    ...p,
                    page: Math.max(1, p.page - 1),
                  }))
                }
                disabled={pagination.page === 1 || loading}
                className="px-1 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                      className={`px-3 py-1 text-sm rounded ${pagination.page === pageNum
                        ? "bg-blue-500 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() =>
                  setPagination((p) => ({
                    ...p,
                    page: Math.min(totalPages, p.page + 1),
                  }))
                }
                disabled={pagination.page >= totalPages || loading}
                className="px-1 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default SiteListPanel;
