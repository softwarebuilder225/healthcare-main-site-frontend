"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getSiteSelectionDashboardTrials } from "@/app/api/site-selection";
import { convertStatusFilterOptions } from "@/utils";

type SiteSelectionTrialListItem = {
  id: number;
  trial_uq_id?: string;
  trial_display_id?: string;
  trial_title?: string;
  phase?: string | null;
  status?: string | null;
  conditions?: string[];
  tags?: string[];
  site_selection_module?: {
    module_id?: number;
    status?: string | null;
  };
};

export default function SiteSelectionPage() {
  const FILTERS_STORAGE_KEY = "site-selection-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "search",
      label: "Search Term",
      chipLabel: "Search Term",
      type: "text" as const,
      value: "",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
  ];

  const [statusOptions, setStatusOptions] = useState<any[]>([]);
  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<SiteSelectionTrialListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Table columns
  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_display_id",
      renderCell: (row: SiteSelectionTrialListItem) => {
        const moduleId = row.site_selection_module?.module_id;
        const label = row.trial_display_id || row.trial_uq_id || row.id;

        if (!moduleId) {
          return <span className="text-muted-foreground">{label}</span>;
        }

        return (
          <Link
            href={`/site-selection/${row.id}/${moduleId}/dashboard`}
            className="text-primary hover:underline cursor-pointer font-normal"
          >
            {label}
          </Link>
        );
      },
      sortable: true,
      width: "150px",
    },
    {
      label: "Trial Title",
      accessor: "trial_title",
      sortable: true,
      renderCell: (row: SiteSelectionTrialListItem) => row.trial_title || "",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: SiteSelectionTrialListItem) => (
        <StatusCell
          row={row}
          readonly={true}
          availableStatus={statusOptions}
          defaultValue={row.status || "Unknown"}
        />
      ),
      sortable: true,
      width: "140px",
    },
    {
      label: "Phase",
      accessor: "phase",
      renderCell: (row: SiteSelectionTrialListItem) => row.phase || "-",
      sortable: true,
      width: "140px",
    },
  ];

  // Fetch filter values
  const fetchFilterValues = async () => {
    try {
      const responseData = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "status":
              return {
                ...f,
                options: convertStatusFilterOptions(responseData?.status || []),
              };
            default:
              return f;
          }
        })
      );
      setStatusOptions(convertStatusFilterOptions(responseData?.status || []));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  // Fetch trials for Site Selection dashboard
  const fetchTrials = async (isReset: boolean) => {
    try {
      const sortDir: "asc" | "desc" = "desc";
      const payload = isReset
        ? {
          search: "",
          status: [],
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "updated_at",
          sort_dir: sortDir,
        }
        : {
          search:
            filters
              .filter((f) => f.key === "search")
              .map((f) => f.value)[0] || "",
          status:
            filters
              .filter((f) => f.key === "status")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "updated_at",
          sort_dir: sortDir,
        };

      const responseData = await getSiteSelectionDashboardTrials(payload);

      setData(responseData?.trials || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch Site Selection trials");
    }
  };

  // Initial load
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchFilterValues(), fetchTrials(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, []);

  // Pagination changes
  useEffect(() => {
    if (isInitialLoad) return;
    const fetchData = async () => {
      setLoading(true);
      await fetchTrials(false);
      setLoading(false);
    };
    fetchData();
  }, [pagination.page, pagination.pageSize]);

  // Filter change
  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  // Apply filters
  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchTrials(false);
    setLoading(false);
  };

  // Reset filters
  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.key === "search" ? "" : [],
        options: f.key === "status" ? statusOptions : f.options,
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchTrials(true);
    setLoading(false);
  };

  // Remove filter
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

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Site Selection"
        title="Site Selection"
      />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Table
          id={"site-selection-trials-table"}
          columns={columns}
          data={data}
          loading={loading}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
    </div>
  );
}
