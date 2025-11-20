"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MailOutlined, PhoneOutlined, PlusOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ChipItems from "@/components/ui/ChipItems";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { filterManagedSites } from "@/app/api/manage-sites";
import { ManageSite } from "@/types/sites/manage-site";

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

export default function ManageSitesPage() {
  const router = useRouter();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "manage-sites-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of conditions...",
    },
    {
      key: "sponsors",
      label: "Sponsors",
      chipLabel: "Sponsors",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of sponsors...",
    },
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
      placeholder: "Filter Facility Name",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text" as const,
      value: "",
      placeholder: "Filter NCT ID",
    },
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "text" as const,
      value: "",
      placeholder: "Filter State",
    },
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "text" as const,
      value: "",
      placeholder: "Filter City",
    },
    {
      key: "zip",
      label: "Zip",
      chipLabel: "Zip",
      type: "text" as const,
      value: "",
      placeholder: "Filter Zip",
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

  const [data, setData] = useState<ManageSite[]>([]);

  const columns = [
    {
      label: "Sites",
      accessor: "location",
      renderCell: (row: ManageSite, value: any, onEdit: (val: any) => void) => (
        <SiteDetailCell
          title="Edit Site Details"
          name={row.location.name}
          profile_id={row.profile_id}
          city={row.location.city}
          state={row.location.state}
          zip={row.location.zip}
          onViewDetails={() => {
            // setSelectedSiteId(row.profile_id || row.id || null);
            // setSelectedSiteName(row.name || "");
            // setIsModalOpen(true);
            router.push(
              `/manage-sites/${row.profile_id || row.id}/information`
            );
          }}
        />
      ),
      sortable: true,
      width: "50%",
    },
    {
      label: "Total Trials",
      accessor: "statistics.total_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.statistics?.total_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "statistics.recruiting_trials_count",
      renderCell: (row: any) => (
        <div className="text-[#262626] text-sm font-semibold">
          {row?.statistics?.recruiting_trials_count || 0}
        </div>
      ),
      sortable: true,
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

  // const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  // const [selectedSiteId, setSelectedSiteId] = useState<string | number | null>(
  //   null
  // );
  // const [selectedSiteName, setSelectedSiteName] = useState<string>("");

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
                .filter((f) => f.key === "conditions")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || undefined,
            sponsors:
              filters
                .filter((f) => f.key === "sponsors")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || undefined,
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

      const responseData = await filterManagedSites({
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
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch manage sites.");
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
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete"
                  ? []
                  : "",
            }
          : f
      )
    );
  };

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () =>
        router.push(`/manage-org/${activeOrganization?.profile_id}`),
      ariaLabel: "manage-organization",
      title: "Manage Organization",
      variant: "primary" as const,
    },
  ];

  const breadcrumbLinks = [
    { title: "Manage Sites", to: "/manage-sites" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />
        <Table
          id={"manage-sites-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={tableButtons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          expandableRows={true}
          renderExpandedRow={(row) => <ExpandedRow row={row} />}
        />
      </MainCard>
    </div>
  );
}
