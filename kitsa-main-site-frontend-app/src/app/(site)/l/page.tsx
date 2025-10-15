"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

import SiteCardDetailModal from "@/app/(site)/ss/Mapbox/MapLayerControl/SiteCardDetailModal";
import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/ListViewTable";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import FilterMenu from "@/components/ui/sites/FilterMenu";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { FilterState, LoadingState } from "@/types/sites/site-finder";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import { getSiteList } from "@/app/api/site/list";
import { Site } from "@/types/sites/list";
import { LeftDrawer } from "./LeftDrawer";
import {
  FILTERS_STORAGE_KEY,
  DEFAULT_FILTERS,
  DEFAULT_FILTER_STATE,
} from "@/constants/sites";
import {
  urlParamsToFilterState,
  hasUrlFilters,
  updateUrlWithFilters,
} from "@/utils/urlFilters";
import { createSiteRegisterRequest } from "@/app/api/kitsa-admin/claim-request-site/register-site";
import { RegisterSiteRequestForm } from "@/types/managed_sites/site_register";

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
        locationType: stateValue
          ? "state"
          : cityValue
          ? "city"
          : zipValue
          ? "zip"
          : "state",
        locationValue: stateValue || cityValue || zipValue || "",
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
            : filter.key === "state"
            ? state.locationType === "state"
              ? state.locationValue
              : ""
            : filter.key === "city"
            ? state.locationType === "city"
              ? state.locationValue
              : ""
            : filter.key === "zip"
            ? state.locationType === "zip"
              ? state.locationValue
              : ""
            : "",
      }));
    },
    []
  );

  // Primary state - using FilterState directly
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

      // Fallback to localStorage
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const filters = JSON.parse(stored);
          return convertFiltersToState(filters);
        } catch (err) {
          console.error("err....", err);
        }
      }
    }
    return DEFAULT_FILTER_STATE;
  });

  // Only for backward compatibility with Table component
  const filters = convertStateToFilters(filterState);

  // Ref to prevent infinite loops when updating from localStorage
  const isUpdatingFromStorage = useRef(false);

  // Sync localStorage with URL parameters on initial load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (hasUrlFilters(urlParams)) {
        const urlFilters = urlParamsToFilterState(urlParams);
        const filters = DEFAULT_FILTERS.map((filter) => ({
          ...filter,
          value:
            filter.key === "condition"
              ? urlFilters.condition || ""
              : filter.key === "sponsor"
              ? urlFilters.sponsor || ""
              : filter.key === "facility_name"
              ? urlFilters.facilityName || ""
              : filter.key === "nct_id"
              ? urlFilters.nctID || ""
              : filter.key === "organizationId"
              ? urlFilters.organizationId || ""
              : filter.key === "state"
              ? filterState.locationType === "state"
                ? filterState.locationValue
                : ""
              : filter.key === "city"
              ? filterState.locationType === "city"
                ? filterState.locationValue
                : ""
              : filter.key === "zip"
              ? filterState.locationType === "zip"
                ? filterState.locationValue
                : ""
              : "",
        }));
        localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
      }
    }
  }, []); // Only run on mount

  // Listen for localStorage changes from other components/tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === FILTERS_STORAGE_KEY &&
        e.newValue &&
        !isUpdatingFromStorage.current
      ) {
        try {
          const filters = JSON.parse(e.newValue);
          const newState = convertFiltersToState(filters);

          isUpdatingFromStorage.current = true;
          setFilterState(newState);

          setTimeout(() => {
            isUpdatingFromStorage.current = false;
          }, 0);
        } catch (error) {
          console.error("Error parsing filters from localStorage:", error);
        }
      }
    };

    // Listen for changes from other tabs/windows
    window.addEventListener("storage", handleStorageChange);

    // Listen for custom events from same page (other components)
    const handleCustomStorageChange = (e: any) => {
      if (
        e.detail?.key === FILTERS_STORAGE_KEY &&
        e.detail?.value &&
        !isUpdatingFromStorage.current
      ) {
        try {
          const filters = JSON.parse(e.detail.value);
          const newState = convertFiltersToState(filters);

          isUpdatingFromStorage.current = true;
          setFilterState(newState);

          setTimeout(() => {
            isUpdatingFromStorage.current = false;
          }, 0);
        } catch (error) {
          console.error("Error parsing filters from custom event:", error);
        }
      }
    };

    window.addEventListener("localStorageChange", handleCustomStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "localStorageChange",
        handleCustomStorageChange
      );
    };
  }, [convertFiltersToState]);

  // Update FilterState and save to localStorage
  const updateFilterState = useCallback(
    (updates: Partial<FilterState>) => {
      if (!isUpdatingFromStorage.current) {
        setFilterState((prev) => {
          const newState = { ...prev, ...updates };

          // Convert to FilterField[] format for localStorage (backward compatibility)
          const newFilters = convertStateToFilters(newState);

          // Save to localStorage and emit custom event for same-page synchronization
          if (typeof window !== "undefined") {
            localStorage.setItem(
              FILTERS_STORAGE_KEY,
              JSON.stringify(newFilters)
            );

            // Emit custom event for same-page components
            window.dispatchEvent(
              new CustomEvent("localStorageChange", {
                detail: {
                  key: FILTERS_STORAGE_KEY,
                  value: JSON.stringify(newFilters),
                },
              })
            );
          }

          return newState;
        });
      }
    },
    [convertStateToFilters]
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
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(
    null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>("");
  const [drawerOpen, setDrawerOpen] = useState(false);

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
      renderCell: (row: any) => (
        <SiteDetailCell
          row={{
            site: {
              name: row.name,
              profile_id: row.profile_id,
              location: {
                city: row.city,
                state: row.state,
                zip: row.zip,
              },
            },
          }}
          onViewDetails={() => {
            setSelectedSiteId(row.profile_id || row.id || null);
            setSelectedSiteName(row.name || "");
            setIsModalOpen(true);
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
      showErrorToast("Please log in to save favourites");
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
      showErrorToast(
        isSaved
          ? "Failed to remove site from saved sites"
          : "Failed to save site"
      );
    } finally {
      setLoadingRowId(null);
    }
  };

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
            state:
              filterState.locationType === "state"
                ? filterState.locationValue
                : "",
            city:
              filterState.locationType === "city"
                ? filterState.locationValue
                : "",
            zip:
              filterState.locationType === "zip"
                ? filterState.locationValue
                : "",
          };

      // Get bounds from localStorage
      const storedBounds = localStorage.getItem("map-bounds");
      if (storedBounds && !isReset) {
        const bounds = JSON.parse(storedBounds);
        payload.west = bounds.west;
        payload.south = bounds.south;
        payload.east = bounds.east;
        payload.north = bounds.north;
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
        showErrorToast(responseData.message || "Failed to fetch sites.");
        return;
      }

      const siteList = responseData.data?.sites || [];
      setData(siteList || []);
      setPagination((p) => ({
        ...p,
        total: responseData.data?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch saved sites.");
    }
  };

  const handleApplyFilters = async () => {
    updateLoadingState(true, "filter", "Applying filters...");
    await fetchSites(false, 1);
    setPagination((p) => ({ ...p, page: 1 }));
    updateLoadingState(false);
  };

  const handleResetFilters = async () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("west");
    url.searchParams.delete("south");
    url.searchParams.delete("east");
    url.searchParams.delete("north");

    setFilterState(DEFAULT_FILTER_STATE);

    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);

      // Emit custom event for same-page components
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: {
            key: FILTERS_STORAGE_KEY,
            value: JSON.stringify(DEFAULT_FILTERS),
          },
        })
      );
    }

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
      case "state":
      case "city":
      case "zip":
        updates.locationValue = "";
        break;
    }

    updateFilterState(updates);
  };

  const router = useRouter();

  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      if (view === "map") {
        // Update URL with current filter state when switching to map view
        updateUrlWithFilters(filterState, true);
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
    <div className="flex-1 flex flex-row max-md:relative font-roboto">
      <LeftDrawer
        loading={loading}
        open={drawerOpen}
        setOpen={setDrawerOpen}
        filterState={filterState}
        updateFilterState={updateFilterState}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <div
        className="flex-1 flex-col w-full px-10 overflow-auto"
        style={{ height: "calc(100vh - 64px)" }}
      >
        <FilterMenu
          filterState={filterState}
          updateFilterState={updateFilterState}
          loadingState={loadingState}
          openFilterSidebar={drawerOpen}
          setOpenFilterSidebar={setDrawerOpen}
          isMapView={false}
          onReset={handleResetFilters}
          onApply={handleApplyFilters}
        />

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

      <SiteCardDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        facilityId={selectedSiteId || undefined}
        facilityName={selectedSiteName}
      />
    </div>
  );
}
