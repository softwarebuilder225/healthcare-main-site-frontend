"use client";
import React, { useEffect, useState } from "react";
import { EyeOutlined, ReloadOutlined, StopOutlined } from "@ant-design/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import { filterPipelineRuns, rerunPipeline } from "@/app/api/pipelines/runs";
import {
  PipelineRun,
  PipelineRunStatus,
  PipelineRunDashboard,
  StageReference,
  ParameterValue,
  ResourceOption,
  PipelineRunForm,
} from "@/types/pipelines";
import RerunModal from "./RerunModal";
import RunDetailsModal from "./RunDetailsModal";
import { formatRelativeTime } from "@/utils";

export default function PipelineRunsPage() {
  const pathname = usePathname();
  const [data, setData] = useState<PipelineRun[]>([]);
  const [loading, setLoading] = useState(false);
  const FILTERS_STORAGE_KEY = "pipeline-runs-table-filters";
  const [selectedRun, setSelectedRun] = useState<PipelineRun | null>(null);
  const [showRerunModal, setShowRerunModal] = useState(false);
  const [viewRunId, setViewRunId] = useState<number | null>(null);

  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "Keyword",
      chipLabel: "Keyword",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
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

  // Handle URL hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#run-")) {
        const runId = hash.replace("#run-", "");
        setViewRunId(parseInt(runId));
      } else {
        setViewRunId(null);
      }
    };

    // Check hash on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!viewRunId) return;

    const run = data.find((r) => r.id === viewRunId);
    if (run) {
      setSelectedRun(run);
    } else {
      // If run not found in current data, clear selection
      setSelectedRun(null);
    }
  }, [viewRunId, data]);

  const fetchRuns = async (isReset: boolean) => {
    const { page, pageSize } = pagination;
    setLoading(true);
    try {
      const filterParams: PipelineRunDashboard = {
        keyword: isReset
          ? ""
          : filters.find((f) => f.key === "keyword")?.value || "",
        page: page - 1,
        limit: pageSize,
      };

      const {
        data: {
          pipeline_runs,
          pagination: { total_items: total },
        },
      } = await filterPipelineRuns(filterParams);

      setData(pipeline_runs);
      setPagination((p) => ({ ...p, total: total }));
    } catch (error) {
      console.error("Failed to fetch pipeline runs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify(newFilters)
      );
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchRuns(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchRuns(true);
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

  const handleViewDetails = (row: PipelineRun) => {
    // Update URL hash instead of navigating
    window.location.hash = `run-${row.id}`;
  };

  const handleCloseDetailsModal = () => {
    // Clear the hash without adding a new entry in the browser history
    window.history.replaceState(
      null,
      document.title,
      window.location.pathname + window.location.search
    );
    setViewRunId(null);
  };

  const handleCancelRun = async (row: PipelineRun) => {
    if (row.status !== "running" && row.status !== "queued") {
      return;
    }

    // setLoading(true);
    // try {
    //   await cancelPipelineRun(row.id);
    //   await fetchRuns(false);
    // } catch (error) {
    //   console.error("Failed to cancel run:", error);
    // } finally {
    //   setLoading(false);
    // }
  };

  const onClickRerun = (row: PipelineRun) => {
    setSelectedRun(row);
    setShowRerunModal(true);
  };

  const handleRetryRun = async (
    stages: StageReference[],
    parameters: ParameterValue[],
    resource_config: ResourceOption
  ) => {
    if (!selectedRun) {
      return;
    }

    setLoading(true);
    try {
      await rerunPipeline(selectedRun.id, {
        stages: stages.map(({ id }) => id),
        parameters,
        resource_config,
      } as PipelineRunForm);
      await fetchRuns(false);
      setShowRerunModal(false);
    } catch (error) {
      console.error("Failed to retry run:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRuns(false);
  }, [pagination.page, pagination.pageSize]);

  const getStatusColor = (status: PipelineRunStatus) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-100";
      case "failed":
        return "text-red-600 bg-red-100";
      case "running":
        return "text-primary bg-primary/10";
      case "queued":
        return "text-yellow-600 bg-yellow-100";
      case "cancelled":
        return "text-muted-foreground bg-muted";
      case "timeout":
        return "text-orange-600 bg-orange-100";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  const formatDuration = (startedAt: string, completedAt?: string) => {
    const start = new Date(startedAt);
    const end = completedAt ? new Date(completedAt) : new Date();
    const durationMs = end.getTime() - start.getTime();

    const seconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const columns = [
    {
      label: "Run ID",
      accessor: "id",
      sortable: true,
      renderCell: (row: PipelineRun) => `#${row.id}`,
    },
    {
      label: "Pipeline",
      accessor: "pipeline_name",
      sortable: true,
      renderCell: (row: PipelineRun) => (
        <div>
          <div className="font-medium">{row.pipeline_name}</div>
          <div className="text-xs text-muted-foreground">{row.pipeline_id}</div>
        </div>
      ),
    },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      renderCell: (row: PipelineRun) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
            row.status
          )}`}
        >
          {row.status.toUpperCase()}
        </span>
      ),
    },
    {
      label: "Duration",
      accessor: "duration",
      sortable: false,
      renderCell: (row: PipelineRun) => {
        if (!row.started_at) return "Not started";
        if (!row.completed_at) return "-";
        return formatDuration(row.started_at, row.completed_at);
      },
    },
    {
      label: "Started At",
      accessor: "started_at",
      sortable: true,
      renderCell: (row: PipelineRun) => {
        if (!row.started_at) return "Not started";
        return formatRelativeTime(row.started_at);
      },
    },
    {
      label: "Owner",
      accessor: "run_owner",
      sortable: false,
      renderCell: (row: PipelineRun) => row.run_owner || "System",
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: PipelineRun) => (
        <ActionCell
          buttons={[
            {
              icon: <EyeOutlined className="text-primary" />,
              onClick: () => handleViewDetails(row),
              ariaLabel: "view-run-details",
            },
            ...(row.status === "running" || row.status === "queued"
              ? [
                {
                  icon: <StopOutlined className="text-red-500" />,
                  onClick: () => handleCancelRun(row),
                  ariaLabel: "cancel-run",
                },
              ]
              : []),
            ...[
              {
                icon: <ReloadOutlined className="text-green-500" />,
                onClick: () => onClickRerun(row),
                ariaLabel: "retry-run",
              },
            ],
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader label="Pipeline Management" title="Pipeline Jobs" />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {[
              { name: "Pipelines", href: "/kitsa-admin/pipelines/definitions" },
              { name: "Jobs", href: "/kitsa-admin/pipelines/runs" },
            ].map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${
                    pathname?.startsWith(tab.href)
                      ? "border-b-2 border-primary font-bold text-primary"
                      : "font-semibold text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <Table
            id={"pipeline-runs-table"}
            columns={columns}
            data={data}
            loading={loading}
            filters={filters}
            pagination={pagination}
            searchPlaceholder="search pipeline runs..."
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
      </MainCard>
      {!!selectedRun && (
        <RerunModal
          isOpen={showRerunModal}
          onClose={() => setShowRerunModal(false)}
          pipelineRun={selectedRun}
          loading={loading}
          setLoading={setLoading}
          onRerun={handleRetryRun}
        />
      )}
      {selectedRun && (
        <RunDetailsModal
          runDetails={selectedRun}
          isOpen={!!viewRunId}
          onClose={handleCloseDetailsModal}
        />
      )}
    </>
  );
}
