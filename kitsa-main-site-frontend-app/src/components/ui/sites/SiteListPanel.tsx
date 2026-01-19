"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Icon } from "@iconify/react";
import { EnvironmentOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";

import Spin from "@/components/ui/Spin";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { getSiteList } from "@/app/api/site/list";
import { updateSavedSite } from "@/app/api/user/saved-sites";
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
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPaginationLoading, setIsPaginationLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);

  const fetchSites = useCallback(
    async (page: number, isPagination: boolean = false) => {
      setLoading(true);
      setIsPaginationLoading(isPagination);
      try {
        const payload: {
          conditions?: string;
          sponsors?: string;
          facility_name?: string;
          nct_id?: string;
          org_id?: string | number;
          site_tags?: string;
          west?: number;
          south?: number;
          east?: number;
          north?: number;
        } = {
          conditions: filterState.condition || "",
          sponsors: filterState.sponsor || "",
          facility_name: filterState.facilityName || "",
          nct_id: filterState.nctID || "",
          org_id: filterState.organizationId || "",
          site_tags: filterState.siteGroups?.join(",") || "",
        };

        // Add map bounds if available
        if (
          mapBounds?.west &&
          mapBounds?.south &&
          mapBounds?.east &&
          mapBounds?.north
        ) {
          payload.west = mapBounds.west;
          payload.south = mapBounds.south;
          payload.east = mapBounds.east;
          payload.north = mapBounds.north;
        }

        const responseData = await getSiteList({
          page: page - 1,
          limit: pagination.pageSize,
          ...{
            ...payload,
            org_id:
              payload.org_id !== undefined ? String(payload.org_id) : undefined,
          },
        });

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
    if (pagination.page >= 1) {
      fetchSites(pagination.page, true); // true = pagination, show only list skeleton
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page]);

  const toggleFavorite = async (
    site: Site,
    isSaved: boolean,
    event: React.MouseEvent
  ) => {
    event.stopPropagation();

    if (!isAuthenticated || !user) {
      showErrorToast("Please log in to save favourites");
      return;
    }

    setLoadingRowId(site.id);

    try {
      // Update local cache
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(site.id)] = !isSaved;
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      await updateSavedSite({
        user_id: Number(user?.id),
        site_id: Number(site.id),
      });

      setSites((prev) =>
        prev.map((item) =>
          item.id === site.id ? { ...item, is_saved: !isSaved } : item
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

  const handleSiteClick = (site: Site, event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }

    if (onSiteClick) {
      onSiteClick(site);
    } else {
      // Open in new tab
      window.open(`/s/${site.profile_id}`, "_blank");
    }
  };

  const formatAddress = (site: Site): string => {
    return [site.city, site.state, site.zip].filter(Boolean).join(", ");
  };

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  // Skeleton components
  const HeaderSkeleton = () => (
    <div className="mb-3 px-4 py-3 bg-white rounded-lg shadow-sm h-[52px] flex items-center">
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
        <div className="mb-3 px-4 py-3 bg-white border-b border-gray-200 h-[52px] flex items-center">
          <div className="text-sm font-medium text-gray-700">
            Showing <span className="font-semibold">{pagination.total}</span>{" "}
            sites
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
                className="mb-3 px-4 py-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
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

                    <button
                      onClick={(e) => handleSiteClick(site, e)}
                      className="hover:bg-gray-100 rounded transition-colors cursor-pointer"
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
                      className={`px-3 py-1 text-sm rounded ${
                        pagination.page === pageNum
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
