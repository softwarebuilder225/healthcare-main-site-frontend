"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditOutlined, TeamOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getKScribeTrialList } from "@/app/api/kscribe";
import { updateTrial } from "@/app/api/my-trials/apb";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

type KScribeTrialListItem = {
  id: number;
  trial_uq_id?: string;
  trial_display_id?: string;
  trial_title?: string;
  phase?: string | null;
  status?: string | null;
  conditions?: string[];
  tags?: string[];
  kscribe_module?: Record<string, any>;
};

export default function KScribeDashboardPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "kscribe-trials-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
  ];

  const [availableTags, setAvailableTags] = useState<any[]>([]);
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

  const [data, setData] = useState<KScribeTrialListItem[]>([]);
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
  const [search, setSearch] = useState("");

  // Table columns
  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_display_id",
      renderCell: (row: KScribeTrialListItem) => (
        <Link
          href={`/kscribe/${row.id}/deliverables`}
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.trial_display_id || row.trial_uq_id || row.id}
        </Link>
      ),
      sortable: true,
      width: "150px",
    },
    {
      label: "Trial Title",
      accessor: "trial_title",
      sortable: true,
      renderCell: (row: KScribeTrialListItem) => row.trial_title || "",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: KScribeTrialListItem) => (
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
      renderCell: (row: KScribeTrialListItem) => row.phase || "-",
      sortable: true,
      width: "140px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: KScribeTrialListItem,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(row.id, { tags: payload.tags });
          }}
          buildPayload={(row: KScribeTrialListItem, tags: any) => ({ tags })}
          tagOptions={availableTags.map((t: any) => t.value ?? t)}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
    },
    // {
    //   label: "Action",
    //   accessor: "action",
    //   renderCell: (row: KScribeTrialListItem) => {
    //     return (
    //       <ActionCell
    //         buttons={[
    //           {
    //             icon: (
    //               <div className="group relative">
    //                 <EditOutlined className="text-[#1890ff]" />
    //                 <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
    //                   Open KScribe
    //                 </div>
    //               </div>
    //             ),
    //             onClick: () => router.push(`/kscribe/${row.id}`),
    //             ariaLabel: "trial-edit",
    //             title: "Open KScribe",
    //           },
    //           {
    //             icon: (
    //               <div className="group relative">
    //                 <TeamOutlined className="text-[#1890ff]" />
    //                 <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
    //                   Manage Trial Members
    //                 </div>
    //               </div>
    //             ),
    //             onClick: async () => {
    //               // Optionally fetch team members before navigating
    //               router.push(`/kscribe/${row.id}/members`);
    //             },
    //             ariaLabel: "trial-members",
    //             title: "Manage Trial Members",
    //           },
    //         ]}
    //       />
    //     );
    //   },
    // },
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
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.tags || []),
              };
            default:
              return f;
          }
        })
      );
      setAvailableTags(convertSingleOptions(responseData?.tags || []));
      setStatusOptions(convertStatusFilterOptions(responseData?.status || []));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  // Fetch trials for KScribe dashboard
  const fetchTrials = async (isReset: boolean) => {
    try {
      const sortDir: "asc" | "desc" = "desc";
      const payload = isReset
        ? {
          search: "",
          status: [],
          tags: [],
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "updated_at",
          sort_dir: sortDir,
        }
        : {
          search: search || "",
          status:
            filters
              .filter((f) => f.key === "status")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          tags:
            filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "updated_at",
          sort_dir: sortDir,
        };

      const responseData = await getKScribeTrialList(payload);

      setData(responseData?.trials || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch KScribe trials");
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
        value: [],
        options: f.key === "status" ? statusOptions : availableTags,
      }))
    );
    setSearch("");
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
    { title: "KScribe", to: "/kscribe" },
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
          id={"kscribe-trials-table"}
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
        />
      </MainCard>
    </div>
  );
}
