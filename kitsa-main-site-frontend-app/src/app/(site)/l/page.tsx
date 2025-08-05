"use client";

import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";

import SiteCardDetailModal from "@/app/(site)/s/Mapbox/MapLayerControl/SiteCardDetailModal";
import { useAuth } from "@/components/Contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/ListViewTable";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ChipItems from "@/components/SharedComponent/ChipItems";
import Spin from "@/components/ui/Spin";
import Toggle from "@/components/ui/Toggle";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import { getSiteList } from "@/app/api/site/list";
import { Site } from "@/types/sites/list";
import { LeftDrawer } from "./LeftDrawer";

const ExpandedRow = ({ row }: { row: any }) => {
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {row.all_conditions && row.all_conditions.length > 0 && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Conditions:
            </h3>
            <ChipItems items={row.all_conditions} />
          </div>
        )}
        {row.all_sponsors && row.all_sponsors.length > 0 && (
          <div className="flex flex-col gap-2 w-1/3">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Sponsors Worked for:
            </h3>
            <ChipItems items={row.all_sponsors} chipColor="warning" />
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
  const { user, token } = useAuth();

  const FILTERS_STORAGE_KEY = "list-view-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "condition",
      label: "Condition",
      chipLabel: "Condition",
      type: "text" as const,
      value: "",
      placeholder: "e.g. Breast Cancer, Diabetes",
    },
    {
      key: "sponsor",
      label: "Sponsor",
      chipLabel: "Sponsor",
      type: "text" as const,
      value: "",
      placeholder: "e.g. Pfizer, Moderna",
    },
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
      placeholder: "Enter Facility Name",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text" as const,
      value: "",
      placeholder: "Enter NCT ID",
    },
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "text" as const,
      value: "",
    },
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "text" as const,
      value: "",
    },
    {
      key: "zip",
      label: "Zip",
      chipLabel: "Zip",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (err) {
          console.log("err....", err);
        }
      }
    }
    return defaultFilters;
  });

  // Set location type based on stored filters
  useEffect(() => {
    const stateValue = filters.find((f) => f.key === "state")?.value;
    const cityValue = filters.find((f) => f.key === "city")?.value;
    const zipValue = filters.find((f) => f.key === "zip")?.value;

    if (stateValue) {
      setLocationType("state");
    } else if (cityValue) {
      setLocationType("city");
    } else if (zipValue) {
      setLocationType("zip");
    } else {
      setLocationType("state"); // Default to state if no location value
    }
  }, [filters]);

  const [locationType, setLocationType] = useState<string>("state");

  const [data, setData] = useState<Site[]>([]);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);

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
    },
    {
      label: "Total Trials",
      accessor: "total_trials_count",
      renderCell: (row: any) => (
        <div className="text-primary-900 text-body-sm font-semibold">
          {row?.total_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "recruiting_trials_count",
      renderCell: (row: any) => (
        <div className="text-primary-900 text-body-sm font-semibold">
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

  const toggleFavorite = async (row: any, isSaved: boolean) => {
    if (!token || !user) {
      showErrorToast("Please log in to manage favorites");
      return;
    }

    setLoadingRowId(row.id);

    try {
      // Update client cache to remove the favorite
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(row.id)] = false; // Set to false since we're removing
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      await updateSavedSite({
        user_id: Number(user.id),
        site_id: Number(row.id),
      });

      setData((prev) =>
        prev.map((item) =>
          item.id === row.id ? { ...item, is_saved: !isSaved } : item
        )
      );

      showSuccessToast("Updated Successfully");
    } catch (error) {
      showErrorToast("Failed to update");
    } finally {
      setLoadingRowId(null);
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSites(false, 1)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchSites(false, pagination.page);
      setLoading(false);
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
            conditions:
              filters
                .filter((f) => f.key === "condition")
                .map((f) => f.value)[0] || "",
            sponsors:
              filters
                .filter((f) => f.key === "sponsor")
                .map((f) => f.value)[0] || "",
            facility_name:
              filters
                .filter((f) => f.key === "facility_name")
                .map((f) => f.value)[0] || "",
            nct_id:
              filters
                .filter((f) => f.key === "nct_id")
                .map((f) => f.value)[0] || "",
            state:
              filters.filter((f) => f.key === "state").map((f) => f.value)[0] ||
              "",
            city:
              filters.filter((f) => f.key === "city").map((f) => f.value)[0] ||
              "",
            zip:
              filters.filter((f) => f.key === "zip").map((f) => f.value)[0] ||
              "",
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
        ...payload,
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

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchSites(false, 1);
    setPagination((p) => ({
      ...p,
      page: 1,
    }));
    setLoading(false);
  };

  const handleResetFilters = async () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("west");
    url.searchParams.delete("south");
    url.searchParams.delete("east");
    url.searchParams.delete("north");

    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }

    setLoading(true);
    await fetchSites(true, 1);
    setPagination((p) => ({
      ...p,
      page: 1,
    }));
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setPagination((p) => ({ ...p, page: 1, pageSize: 10 }));
    const updatedFilters = filters.map((f) =>
      f.key === key
        ? {
            ...f,
            value:
              f.type === "checkbox" ||
              f.type === "select" ||
              f.type === "autocomplete"
                ? []
                : "",
          }
        : f
    );

    setFilters(updatedFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(updatedFilters));
    }
  };

  return (
    <div className="flex-1 flex flex-row max-md:relative">
      <LeftDrawer
        loading={loading}
        open={drawerOpen}
        setOpen={setDrawerOpen}
        filters={filters}
        onChange={handleFilterChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        setLocationType={setLocationType}
        locationType={locationType}
      />

      <div className="flex-1 flex-col w-full">
        <Toggle
          isListView={true}
          filterCount={filters.filter((f) => f.value).length}
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
        />
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto"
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
            filters={filters}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            expandableRows={true}
            renderExpandedRow={(row) => <ExpandedRow row={row} />}
            disableColumnVisability={true}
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
