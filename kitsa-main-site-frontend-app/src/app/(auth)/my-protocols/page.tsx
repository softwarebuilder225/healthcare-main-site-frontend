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
import { Protocol } from "@/types/protocol-agent";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { myProtocolsDashboard } from "@/app/api/my-protocols";
import { updateTrial } from "@/app/api/my-trials/apb";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

export default function MyProtocolsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "my-protocols-table-filters";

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

  const [data, setData] = useState<Protocol[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());
  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_nct_id",
      renderCell: (row: Protocol) => (
        <Link
          href={`/my-trials/${row.trial_id}/deliverables/${row.deliverable_id}/section`}
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.trial_nct_id}
        </Link>
      ),
      sortable: true,
      width: "150px",
    },
    {
      label: "Trial Title",
      accessor: "trial_info",
      sortable: true,
      renderCell: (row: Protocol) => row.trial_info?.trial_title || "",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(row.trial_id, { status: payload.status });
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
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await updateTrial(row.trial_id, { notes: payload.notes });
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
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(row.trial_id, { tags: payload.tags });
          }}
          buildPayload={(row: Protocol, tags: any) => ({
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
      renderCell: (row: any) => {
        const isDeleting = deletingRows.has(row.protocol_uq_id);
        return (
          <ActionCell
            buttons={[
              {
                icon: (
                  <div className="group relative">
                    <EditOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      Edit Protocol
                    </div>
                  </div>
                ),
                onClick: () => {
                  router.push(`/my-protocols/${row.trial_id}`);
                },
                ariaLabel: "protocol-edit",
                disabled: isDeleting,
              },
              {
                icon: (
                  <div className="group relative">
                    <TeamOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      Manage Protocol Members
                    </div>
                  </div>
                ),
                onClick: () => {
                  router.push(`/my-protocols/${row.trial_id}/members`);
                },
                ariaLabel: "protocol-members",
              },
            ]}
          />
        );
      },
    },
  ];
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchFilterValues(), fetchMyTrialsDashboard(false)]);
        // await Promise.all([fetchMyTrialsDashboard(false)]);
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
      await fetchMyTrialsDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await agenticPlatformGeneralFilterValues({
        module: "my_protocol_dashboard",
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

  const fetchMyTrialsDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            trial_id: "",
            status: [],
            tags: [],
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
          };

      const responseData = await myProtocolsDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.protocols || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      // console.error(err?.message || "Failed to fetch my protocols");
      console.log(err?.message || "Failed to fetch my protocols");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    console.log("newFilters", newFilters);
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchMyTrialsDashboard(false);
    setLoading(false);
  };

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
    await fetchMyTrialsDashboard(true);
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
          id={"my-protocols-table"}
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
