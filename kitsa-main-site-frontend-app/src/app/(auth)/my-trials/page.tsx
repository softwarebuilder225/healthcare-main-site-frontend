"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditOutlined, TeamOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import type { MyTrial } from "@/types/my-trials";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  getTrials,
  updateTrial,
  getTeamMembers,
} from "@/app/api/my-trials/apb";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

// Infer the list item shape used in this page from the API response and usages here
type MyTrialsListItem = MyTrial & {
  id: number; // backend list item identifier
  // trial_info can be a string or an object with trial_title depending on backend
  trial_info?: string | { trial_title?: string } | null;
};

// TODO: Replace with actual user id from context/auth
const USER_ID = 1;

export default function MyTrialsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "my-trials-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "trial_id",
      label: "Trial",
      chipLabel: "trial",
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
        } catch {}
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<MyTrialsListItem[]>([]);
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
      accessor: "trial_id",
      renderCell: (row: MyTrialsListItem) => (
        <Link
          href={`/my-trials/${row.id}/deliverables`}
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.trial_id}
        </Link>
      ),
      sortable: true,
      width: "150px",
    },
    {
      label: "Trial Title",
      accessor: "trial_info",
      sortable: true,
      renderCell: (row: MyTrialsListItem) => {
        if (row.trial_title) return row.trial_title;
        if (typeof row.trial_info === "string") return row.trial_info || "";
        return (row.trial_info as any)?.trial_title || "";
      },
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: MyTrialsListItem) => (
        <StatusCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(row.id, { status: payload.status });
          }}
          buildPayload={(row, status) => ({
            status,
          })}
          availableStatus={
            filters
              .filter((f) => f.key === "status")
              .map((f) => f.options)[0] || []
          }
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: MyTrialsListItem,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await updateTrial(row.id, { notes: payload.notes });
          }}
          buildPayload={(row, notes) => ({
            notes,
          })}
        />
      ),
      sortable: true,
      width: "500px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: MyTrialsListItem,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(row.id, { tags: payload.tags });
          }}
          buildPayload={(row: MyTrialsListItem, tags: any) => ({
            id: row.id,
            tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: MyTrialsListItem) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: (
                  <div className="group relative">
                    <EditOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      Edit Trial
                    </div>
                  </div>
                ),
                onClick: () => router.push(`/my-trials/${row.id}`),
                ariaLabel: "trial-edit",
              },
              {
                icon: (
                  <div className="group relative">
                    <TeamOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      Manage Trial Members
                    </div>
                  </div>
                ),
                onClick: async () => {
                  // Optionally fetch team members before navigating
                  // await getTeamMembers(row.id);
                  router.push(`/my-trials/${row.id}/members`);
                },
                ariaLabel: "trial-members",
              },
            ]}
          />
        );
      },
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

  // Fetch trials using adminListMyTrials
  const fetchTrials = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            trial_id: "",
            status: [],
            tags: [],
            notes: "",
            page: pagination.page - 1,
            limit: pagination.pageSize,
            user_id: USER_ID,
          }
        : {
            trial_id:
              filters
                .filter((f) => f.key === "trial_id")
                .map((f) => f.value)[0] || "",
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
            notes: "",
            page: pagination.page - 1,
            limit: pagination.pageSize,
            user_id: USER_ID,
          };

      const responseData = await getTrials(payload);

      setData(responseData?.trials || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my trials");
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

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Table
          id={"my-trials-table"}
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
