"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditOutlined, EyeOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { PreScreening } from "@/types/prescreenings";
import {
  filterPrescreenings,
  updatePrescreeningDetails,
} from "@/app/api/pre-screening";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

export default function PreScreeningPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "pre-screening-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "trial_id",
      label: "Trial ID",
      chipLabel: "Trial ID",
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

  const [data, setData] = useState<PreScreening[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());

  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_id",
      renderCell: (row: PreScreening) => (
        <Link
          href={`/prescreening/${row.trial_id}`}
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
      renderCell: (row: PreScreening) => row.trial_info?.trial_title || "N/A",
    },
    {
      label: "Sponsor",
      accessor: "sponsor",
      sortable: true,
      renderCell: (row: PreScreening) => {
        const sponsors = row.trial_info?.sponsors || [];
        if (sponsors.length === 0) return "N/A";
        if (sponsors.length === 1) return sponsors[0];
        return (
          <div className="group relative">
            <span>{sponsors[0]}</span>
            {sponsors.length > 1 && (
              <>
                <span className="text-gray-500 ml-1">
                  +{sponsors.length - 1} more
                </span>
                <div className="absolute bottom-full left-0 mb-2 px-3 py-2 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 max-w-xs">
                  {sponsors.join(", ")}
                </div>
              </>
            )}
          </div>
        );
      },
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: PreScreening) => (
        <StatusCell
          row={row}
          api={updatePrescreeningDetails}
          buildPayload={(row: PreScreening, status) => ({
            trial_id: row.trial_id,
            status,
          })}
          availableStatus={statusOptions}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: PreScreening, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={updatePrescreeningDetails}
          buildPayload={(row: PreScreening, notes) => ({
            trial_id: row.trial_id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "300px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: PreScreening,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={updatePrescreeningDetails}
          buildPayload={(row: PreScreening, tags) => ({
            trial_id: row.trial_id,
            tags: tags,
          })}
          tagOptions={availableTags}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: PreScreening) => {
        const isDeleting = deletingRows.has(row.pre_screening_uq_id);
        return (
          <ActionCell
            buttons={[
              {
                icon: (
                  <div className="group relative">
                    <EyeOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      View Details
                    </div>
                  </div>
                ),
                onClick: () => router.push(`/pre-screening/${row.id}/details`),
                ariaLabel: "view-details",
                disabled: isDeleting,
              },
              {
                icon: (
                  <div className="group relative">
                    <EditOutlined className="text-[#1890ff]" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      Edit Pre-Screening
                    </div>
                  </div>
                ),
                onClick: () => router.push(`/pre-screening/${row.id}/edit`),
                ariaLabel: "edit-prescreening",
                disabled: isDeleting,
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
        await Promise.all([
          fetchFilterValues(),
          fetchPreScreeningDashboard(false),
        ]);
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
      await fetchPreScreeningDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "my_prescreenings_dashboard",
      });

      const statusOpts = convertStatusFilterOptions(responseData?.status || []);
      const tagOpts = convertSingleOptions(responseData?.tags || []);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "status":
              return {
                ...f,
                options: statusOpts,
              };
            case "tags":
              return {
                ...f,
                options: tagOpts,
              };
            default:
              return f;
          }
        })
      );
      setAvailableTags(tagOpts);
      setStatusOptions(statusOpts);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchPreScreeningDashboard = async (isReset: boolean) => {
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

      const {
        data: {
          prescreenings = [],
          pagination: { total_items },
        },
      } = await filterPrescreenings({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(prescreenings);
      setPagination((p) => ({
        ...p,
        total: total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch pre-screening data");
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
    await fetchPreScreeningDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.type === "text" ? "" : [],
        options:
          f.key === "status"
            ? statusOptions
            : f.key === "tags"
            ? availableTags
            : [],
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchPreScreeningDashboard(true);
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
          id={"pre-screening-table"}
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
