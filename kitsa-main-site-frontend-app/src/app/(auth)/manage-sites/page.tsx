"use client";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";

import ManagedSiteDetailModal from "@/app/(site)/s/Mapbox/MapLayerControl/ManagedSiteDetailModal";
import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { FilterManagedSites } from "@/app/api/manage-sites";

const ExpandedRow = ({ row }: { row: any }) => {
  const { statistics } = row;
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {statistics.conditions && statistics.conditions.length > 0 && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Conditions
            </h3>
            <ChipItems items={statistics.conditions} />
          </div>
        )}
        {statistics.sponsors && statistics.sponsors.length > 0 && (
          <div className="flex flex-col gap-2 w-1/3">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Sponsors
            </h3>
            <ChipItems items={statistics.sponsors} chipColor="warning" />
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
      accessor: "location",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <SiteDetailCell
          row={{ site: row }}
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
    // {
    //   label: "Action",
    //   accessor: "action",
    //   renderCell: (row: any) => (
    //     <ActionCell
    //       buttons={[
    //         {
    //           icon:
    //             loadingRowId === row.id ? (
    //               <Spin size="small" />
    //             ) : (
    //               <Icon
    //                 icon={"tabler:heart-filled"}
    //                 width="20"
    //                 height="20"
    //                 color={"#ed8936"}
    //               />
    //             ),
    //           onClick: () => {
    //             console.log(row);
    //           },
    //           ariaLabel: "remove-favorite",
    //         },
    //       ]}
    //     />
    //   ),
    // },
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchManagedSites(false)]);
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
      await fetchManagedSites(false);
      setLoading(false);
    };

    if (loading) return;

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchManagedSites = async (isReset: boolean) => {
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

      const responseData = await FilterManagedSites({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      const { sites } = responseData.data;

      setData(sites || []);
      setPagination((p) => ({
        ...p,
        total: responseData.data.pagination?.total_items || 0,
      }));
      setTotalCount(responseData.data.pagination?.total_items || 0);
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
    await fetchManagedSites(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchManagedSites(true);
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
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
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
      <ManagedSiteDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        facilityId={selectedSiteId || undefined}
        facilityName={selectedSiteName}
      />
    </div>
  );
}
