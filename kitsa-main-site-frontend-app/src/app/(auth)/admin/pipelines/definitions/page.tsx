// Updated UserManagementPage.tsx - Converted to PipelineDefinitionsPage
"use client";
import React, { useEffect, useState } from "react";
import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import { FilterField } from "@/types";
import { filterPipelineDefinitions } from "@/app/api/pipelines/definitions";

type PipelineDefinition = {
  id: string;
  name: string;
  description: string;
  created_at: string;
  status: string;
};

export default function PipelineDefinitionsPage() {
  const [data, setData] = useState<PipelineDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const FILTERS_STORAGE_KEY = "pipelines-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "keyword",
      chipLabel: "keyword",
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

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const fetchPipelines = async (isReset: boolean) => {
    const { page, pageSize } = pagination;
    setLoading(true);
    try {
      const {
        data: {
          pipelines,
          pagination: { total_items: total },
        },
      } = await filterPipelineDefinitions({
        keyword: isReset
          ? ""
          : filters.find((f) => f.key === "keyword")?.value || "",
        page: page,
        limit: pageSize,
      });
      setData(pipelines);
      setPagination((p) => ({ ...p, total: total }));
    } catch (error) {
      console.error("Failed to fetch pipeline definitions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchPipelines(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchPipelines(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value: f.type === "select" ? "" : "",
            }
          : f
      )
    );
  };

  useEffect(() => {
    fetchPipelines(false);
  }, []);

  const columns = [
    { label: "id", accessor: "pipeline_id", sortable: true },
    { label: "Name", accessor: "pipeline_name", sortable: true },
    {
      label: "Stages",
      accessor: "stages",
      sortable: false,
      renderCell: (row: Object, value: Array<string>) => value.join(","),
    },
    { label: "Created At", accessor: "created_at", sortable: true },
  ];

  return (
    <div className="flex-1 min-h-0">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Pipeline Definitions
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Browse all pipeline definitions in the system.
          </p>
        </div>
        <div className="flex-1 min-h-0">
          <Table
            id={"pipeline-definitions-table"}
            columns={columns}
            data={data}
            loading={loading}
            filters={filters}
            pagination={pagination}
            searchPlaceholder="search pipeline definitions..."
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
      </MainCard>
    </div>
  );
}
