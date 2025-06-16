"use client";

import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";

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
import { X } from "lucide-react";

type LeftDrawerProps = {
  loading: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  filters: FilterField[];
  onChange: (filters: FilterField[]) => void;
  onApply: () => void;
  onReset: () => void;
  locationType: string;
  setLocationType: (locationType: string) => void;
};

// --- LeftDrawer ---
export function LeftDrawer({
  loading,
  open,
  setOpen,
  filters,
  onChange,
  onApply,
  onReset,
  locationType,
  setLocationType,
}: LeftDrawerProps) {
  return (
    open && (
      <aside
        className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10 border-r border-gray-200`}
        style={{ height: "calc(100vh - 64px)" }}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 h-[72px]">
          <h2 className="text-lg font-semibold text-gray-900 text-[#133882]">
            Filters
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={onReset}
              className="text-sm text-[#8FA0C1] hover:underline focus:outline-none"
              type="button"
            >
              Clear all
            </button>
            <button
              onClick={() => {
                setOpen(false);
              }}
              aria-label="Close filters"
              className="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none"
              type="button"
            >
              <span className="sr-only">Close</span>
              <X size={24} />
            </button>
          </div>
        </div>

        <div className={`bg-white p-6 w-full max-w-sm flex-1 overflow-y-auto`}>
          {filters
            .filter((f) => !["state", "city", "zip"].includes(f.key))
            .map((filter, idx) => (
              <div key={filter.key} className={`mb-6`}>
                <label
                  htmlFor={`${filter.key}-input`}
                  className="block text-sm font-medium text-[#1F4BA4] mb-2"
                >
                  {filter.label}
                </label>
                <input
                  id={`${filter.key}-input`}
                  name={filter.key}
                  type="text"
                  placeholder={filter.placeholder}
                  value={filter.value}
                  onChange={(e) => {
                    const newFilters = [...filters];
                    newFilters[idx].value = e.target.value;
                    onChange(newFilters);
                  }}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
                />
              </div>
            ))}
          <div className="mb-1">
            <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
              Location Filters
            </label>
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                  locationType === "state"
                    ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                }`}
                onClick={() => setLocationType("state")}
              >
                State
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                  locationType === "city"
                    ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                }`}
                onClick={() => setLocationType("city")}
              >
                City
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                  locationType === "zip"
                    ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                }`}
                onClick={() => setLocationType("zip")}
              >
                ZIP
              </button>
            </div>
          </div>

          <div className="py-1 mb-2">
            <label
              htmlFor="location-input"
              className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2"
            >
              {locationType === "city"
                ? "Enter City"
                : locationType === "state"
                ? "Enter State"
                : "Enter ZIP"}
            </label>
            <input
              id="location-input"
              type="text"
              value={filters.find((f) => f.key === locationType)?.value}
              onChange={(e) => {
                const newFilters = [...filters];
                // Reset all location type values first
                newFilters.forEach((filter) => {
                  if (["state", "city", "zip"].includes(filter.key)) {
                    filter.value = "";
                  }
                });
                // Set the value for the current location type
                const locationFilter = newFilters.find(
                  (f) => f.key === locationType
                );
                if (locationFilter) {
                  locationFilter.value = e.target.value;
                }
                onChange(newFilters);
              }}
              placeholder={
                locationType === "city"
                  ? "e.g. San Francisco"
                  : locationType === "state"
                  ? "e.g. California"
                  : "e.g. 94103"
              }
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div>
          <div className="flex gap-4 mt-16">
            <button
              onClick={() => {
                onReset?.();
              }}
              className="w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-white text-gray-700 font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              Reset
            </button>
            <button
              onClick={onApply}
              disabled={loading}
              className={`w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-blue-600 text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                loading ? "opacity-80 cursor-wait" : ""
              }`}
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              {loading ? "Applying..." : "Apply"}
            </button>
          </div>
        </div>
      </aside>
    )
  );
}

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
                  <MailOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{row.email}</span>
                </div>
              )}
              {row.phone && (
                <div className="flex items-center text-body-sm text-secondary-900">
                  <PhoneOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
                  {row.phone}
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
      accessor: "site",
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
      width: "40%",
    },
    {
      label: "Total Trials",
      accessor: "Total Trials",
      renderCell: (row: any) => (
        <div className="text-primary-900 text-body-sm font-semibold">
          {row?.total_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "Active Trials",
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

      const url = new URL(window.location.href);
      const bounds = {
        west: url.searchParams.get("west"),
        south: url.searchParams.get("south"),
        east: url.searchParams.get("east"),
        north: url.searchParams.get("north"),
      };
      if (bounds.west && bounds.south && bounds.east && bounds.north) {
        payload.west = parseFloat(bounds.west);
        payload.south = parseFloat(bounds.south);
        payload.east = parseFloat(bounds.east);
        payload.north = parseFloat(bounds.north);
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
    <div className="flex-1 flex flex-row">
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

      <div className="flex-1 flex-col">
        <Toggle
          isListView={true}
          filterCount={filters.filter((f) => f.value).length}
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
        />
        <MainCard className="relative w-full p-[20px] flex-1" border={true}>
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
