"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/ListViewTable";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { FilterState, LoadingState } from "@/types/sites/site-finder";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import { getSiteList } from "@/app/api/site/list";
import { Site } from "@/types/sites/list";
import FilterSidebar from "@/components/ui/sites/FilterSidebar";
import {
  DEFAULT_FILTERS,
  DEFAULT_FILTER_STATE,
} from "@/constants/sites";
import {
  filterStateToUrlParams,
  urlParamsToFilterState,
  hasUrlFilters,
} from "@/utils/urlFilters";

const ExpandedRow = ({ row }: { row: any }) => {
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {row.all_conditions && row.all_conditions.length > 0 && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Conditions
            </h3>
            <ChipItems items={row.all_conditions} size="small" />
          </div>
        )}
        {row.all_sponsors && row.all_sponsors.length > 0 && (
          <div className="flex flex-col gap-2 w-1/3">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Sponsors
            </h3>
            <ChipItems
              items={row.all_sponsors}
              size="small"
              chipColor="warning"
            />
          </div>
        )}
        {row.email ||
          (row.phone && (
            <div className="flex flex-col gap-2 w-1/6">
              <h3 className="text-body-sm font-semibold text-secondary-900">
                Contact
              </h3>
              {row.email && (
                <div className="flex items-center text-body-sm text-secondary-900">
                  <Icon
                    icon="mdi-light:email"
                    color="#3E3E3E"
                    width="16"
                    height="16"
                  />
                  <span className="truncate ml-1">{row.email}</span>
                </div>
              )}
              {row.phone && (
                <div className="flex items-center text-body-sm text-secondary-900">
                  <Icon
                    icon="iconamoon:phone-light"
                    color="#3E3E3E"
                    width="16"
                    height="16"
                  />
                  <span className="ml-1">{row.phone}</span>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default function ListViewPage() {
  const { user, isAuthenticated } = useAuth();

  // Helper function to convert FilterField[] to FilterState (for reading from localStorage only)
  const convertFiltersToState = useCallback(
    (filters: FilterField[]): FilterState => {
      const stateValue = filters.find((f) => f.key === "state")?.value || "";
      const cityValue = filters.find((f) => f.key === "city")?.value || "";
      const zipValue = filters.find((f) => f.key === "zip")?.value || "";

      return {
        condition: filters.find((f) => f.key === "condition")?.value || "",
        sponsor: filters.find((f) => f.key === "sponsor")?.value || "",
        facilityName:
          filters.find((f) => f.key === "facility_name")?.value || "",
        nctID: filters.find((f) => f.key === "nct_id")?.value || "",
        organizationId:
          filters.find((f) => f.key === "organizationId")?.value || "",
        siteGroups: filters.find((f) => f.key === "siteGroups")?.value || [],
        searchQuery: "",
      };
    },
    []
  );

  // Helper function to convert FilterState to FilterField[] (for backward compatibility with Table component)
  const convertStateToFilters = useCallback(
    (state: FilterState): FilterField[] => {
      return DEFAULT_FILTERS.map((filter) => ({
        ...filter,
        value:
          filter.key === "condition"
            ? state.condition
            : filter.key === "sponsor"
            ? state.sponsor
            : filter.key === "facility_name"
            ? state.facilityName
            : filter.key === "nct_id"
            ? state.nctID
            : filter.key === "organizationId"
            ? state.organizationId || ""
            : filter.key === "siteGroups"
            ? state.siteGroups || []
            : "",
      }));
    },
    []
  );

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

  // Only for backward compatibility with Table component
  const filters = convertStateToFilters(filterState);

  // Update FilterState and keep URL query params in sync (filters via compact keys)
  const updateFilterState = useCallback(
    (updates: Partial<FilterState>) => {
      setFilterState((prev) => {
        const newState = { ...prev, ...updates };
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          const currentParams = new URLSearchParams(url.search);

          // Remove existing filter params
          ["f", "s", "c", "t", "o", "g"].forEach((param) => {
            currentParams.delete(param);
          });

          // Add new filter params based on updated state
          const filterParams = filterStateToUrlParams(newState);
          filterParams.forEach((value, key) => {
            currentParams.set(key, value);
          });

          // Preserve any non-filter params (e.g., x/y/z)
          const newUrl = `${url.pathname}${
            currentParams.toString() ? `?${currentParams.toString()}` : ""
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
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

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

  const columns = [
    {
      label: "Sites",
      accessor: "name",
      renderCell: (row: Site) => (
        <SiteDetailCell
          name={row.name}
          profile_id={row.profile_id}
          city={row.city}
          state={row.state}
          zip={row.zip}
          onViewDetails={() => {
            router.push(`/s/${row.profile_id}`);
          }}
        />
      ),
      sortable: true,
      width: "50%",
      searchable_columns: ["name", "profile_id", "city", "state", "zip"],
    },
    {
      label: "Total Trials",
      accessor: "total_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.total_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "recruiting_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.recruiting_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon:
                loadingRowId === row.id ? (
                  <Spin size="small" />
                ) : (
                  <Icon
                    icon={row.is_saved ? "tabler:heart-filled" : "tabler:heart"}
                    width="20"
                    height="20"
                    color={"#ed8936"}
                  />
                ),
              onClick: () => toggleFavorite(row, row.is_saved),
              ariaLabel: "remove-favorite",
            },
          ]}
        />
      ),
    },
  ];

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
        await fetchSites(false, 1);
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

  const fetchSites = async (isReset: boolean, page: number) => {
    try {
      type PayloadType = {
        conditions?: string;
        sponsors?: string;
        facility_name?: string;
        nct_id?: string;
        org_id?: string | number;
        site_tags?: string;
        state?: string;
        city?: string;
        zip?: string;
        west?: number;
        south?: number;
        east?: number;
        north?: number;
      };

      const payload: PayloadType = isReset
        ? {}
        : {
            conditions: filterState.condition || "",
            sponsors: filterState.sponsor || "",
            facility_name: filterState.facilityName || "",
            nct_id: filterState.nctID || "",
            org_id: filterState.organizationId || "",
            site_tags: filterState.siteGroups?.join(",") || "",
          };

      // Get bounds from localStorage, but only if URL has map position (x, y, z)
      if (typeof window !== "undefined" && !isReset) {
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
      ["f", "s", "c", "t", "o", "g"].forEach((param) => {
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

  const handleRemoveFilter = (key: string) => {
    setPagination((p) => ({ ...p, page: 1, pageSize: 10 }));

    const updates: Partial<FilterState> = {};

    switch (key) {
      case "condition":
        updates.condition = "";
        break;
      case "sponsor":
        updates.sponsor = "";
        break;
      case "facility_name":
        updates.facilityName = "";
        break;
      case "nct_id":
        updates.nctID = "";
        break;
      case "organizationId":
        updates.organizationId = undefined;
        break;
    }

    updateFilterState(updates);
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

  const toggleButton = () => (
    <div className="flex items-center gap-2">
      {/* Map/List Toggle */}
      <div
        className="flex bg-white rounded-full overflow-hidden z-20"
        style={{
          height: "40px",
          width: "133px",
          border: "1px solid #DDDDDD",
          padding: "4px 2px",
        }}
      >
        <button
          id="map-view-button"
          name="mapView"
          className="flex-1 flex items-center justify-center rounded-full transition-colors text-xs md:text-sm font-normal"
          style={{
            color: "#3E3E3E",
          }}
          onClick={() => handleToggleView("map")}
          disabled={false}
          title="Switch to map view"
        >
          Map
        </button>
        <div
          style={{
            width: "1px",
            height: "24px",
            backgroundColor: "#DDDDDD",
            alignSelf: "center",
          }}
        />
        <button
          id="list-view-button"
          name="listView"
          className="flex-1 flex items-center justify-center rounded-full transition-colors text-xs md:text-sm font-normal"
          style={{
            color: "#0E82FF",
          }}
          disabled={true}
          title={"Already in list view"}
        >
          List
        </button>
      </div>
    </div>
  );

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
      <div
        className="flex-1 flex-col w-full px-10 overflow-auto pt-10"
        style={{ height: "calc(100vh - 64px)" }}
      >
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-auto"
          border={true}
        >
          <Table
            id={"list-view-table"}
            columns={columns}
            data={data}
            loading={loading}
            searchValue={search}
            onSearch={setSearch}
            pagination={pagination}
            filters={filters.filter(
              (item: any) =>
                item.key !== "siteGroups" && item.key !== "organizationId"
            )}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            expandableRows={true}
            renderExpandedRow={(row) => <ExpandedRow row={row} />}
            disableColumnVisability={true}
            toggleButton={toggleButton}
          />
        </MainCard>
      </div>
    </FilterSidebar>
  );
}
