"use client";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";

import SiteCardDetailModal from "@/app/(site)/s/Mapbox/MapLayerControl/SiteCardDetailModal";
import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { getSavedSites, updateSavedSite } from "@/app/api/user/saved-sites";

const ExpandedRow = ({ row }: { row: any }) => {
  const { site } = row;
  const { statistics } = site;
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {statistics.conditions && statistics.conditions.length > 0 && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Conditions
            </h3>
            <ChipItems items={statistics.conditions} size="small" />
          </div>
        )}
        {statistics.sponsors && statistics.sponsors.length > 0 && (
          <div className="flex flex-col gap-2 w-1/3">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Sponsors
            </h3>
            <ChipItems
              items={statistics.sponsors}
              size="small"
              chipColor="warning"
            />
          </div>
        )}
        {site.email ||
          (site.phone && (
            <div className="flex flex-col gap-2 w-1/6">
              <h3 className="text-body-sm font-semibold text-secondary-900">
                Contact
              </h3>
              {site.email && (
                <div className="flex items-center text-body-sm text-secondary-900">
                  <MailOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{site.email}</span>
                </div>
              )}
              {site.phone && (
                <div className="flex items-center text-body-sm text-secondary-900">
                  <PhoneOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
                  {site.phone}
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default function SavedSitesPage() {
  const { user, token } = useAuth();

  const FILTERS_STORAGE_KEY = "saved-sites-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "condition",
      label: "Condition",
      chipLabel: "Condition",
      type: "text" as const,
      value: "",
    },
    {
      key: "sponsor",
      label: "Sponsor",
      chipLabel: "Sponsor",
      type: "text" as const,
      value: "",
    },
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text" as const,
      value: "",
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
        } catch {}
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);

  const columns = [
    {
      label: "Sites",
      accessor: "site.name",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <SiteDetailCell
          row={row}
          onViewDetails={() => {
            setSelectedSiteId(row.site.profile_id || row.site.id || null);
            setSelectedSiteName(row.site.name || "");
            setIsModalOpen(true);
          }}
        />
      ),
      sortable: true,
      width: "50%",
      searchable_columns: [
        "site.name",
        "site.profile_id",
        "site.location.city",
        "site.location.state",
        "site.location.zip",
      ],
    },
    {
      label: "Total Trials",
      accessor: "site.statistics.total_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.site?.statistics?.total_trials_count}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "site.statistics.active_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.site?.statistics?.active_trials_count || 0}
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
                    icon={"tabler:heart-filled"}
                    width="20"
                    height="20"
                    color={"#ed8936"}
                  />
                ),
              onClick: () => toggleFavorite(row),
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

  const toggleFavorite = async (row: any) => {
    if (!token || !user) {
      showErrorToast("Please log in to save favourites");
      return;
    }

    const { site } = row;
    setLoadingRowId(row.id);

    try {
      // Update client cache to remove the favorite
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(site.id)] = false; // Set to false since we're removing
        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }

      await updateSavedSite({
        user_id: Number(user.id),
        site_id: Number(site.id),
      });
      setData((prev) => prev.filter((item) => item.id !== row.id));
      setPagination((p) => ({
        ...p,
        total: totalCount - 1,
      }));
      setTotalCount(totalCount - 1);

      showSuccessToast("Site removed from saved sites");
    } catch (error) {
      showErrorToast("Failed to remove site from saved sites");
    } finally {
      setLoadingRowId(null);
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSavedSites(false)]);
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
      await fetchSavedSites(false);
      setLoading(false);
    };

    if (loading) return;

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSavedSites = async (isReset: boolean) => {
    try {
      const payload = isReset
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

      const responseData = await getSavedSites({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      const savedSites = responseData.data.saved_sites;

      setData(savedSites);
      setPagination((p) => ({
        ...p,
        total: responseData.data.pagination?.total_items || 0,
      }));
      setTotalCount(responseData.data.pagination?.total_items || 0);

      // Update client-favorites-cache with all loaded saved sites
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);

        // Set all loaded sites as favorites in the cache
        savedSites.forEach((item: any) => {
          if (item.site && item.site.id) {
            favorites[String(item.site.id)] = true;
          }
        });

        localStorage.setItem(
          "client-favorites-cache",
          JSON.stringify(favorites)
        );
      } catch (e) {
        console.warn("Error updating favorites cache:", e);
      }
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
    await fetchSavedSites(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSavedSites(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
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
      )
    );
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Table
          id={"saved-sites-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          expandableRows={true}
          renderExpandedRow={(row) => <ExpandedRow row={row} />}
        />
      </MainCard>
      <SiteCardDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        facilityId={selectedSiteId || undefined}
        facilityName={selectedSiteName}
        onFavoriteToggle={(siteId, isFavorite) => {
          // If the site was unfavorited in the modal, remove it from the table
          if (!isFavorite) {
            setData((prev) => prev.filter((item) => item.site.id !== siteId));
            setPagination((p) => ({
              ...p,
              total: totalCount - 1,
            }));
            setTotalCount(totalCount - 1);
          }
        }}
      />
    </div>
  );
}
