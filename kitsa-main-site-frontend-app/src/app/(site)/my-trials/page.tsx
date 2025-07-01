"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TrialIDCell from "@/components/ui/table/cell/TrialIDCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { generalFilterValues } from "@/app/api/common";
import {
  myTrialsDashboard,
  myTrialsStatistics,
  myTrialsUpdateDetails,
} from "@/app/api/my-trials";
import { protocolSponsorTrialsDashboard } from "@/app/api/protocol";
import {
  protocolSponsorTrialsAdd,
  protocolSponsorTrialsDelete,
} from "@/app/api/protocol";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import { isSponsor } from "@/hooks";

export default function MyTrialsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "my-trials-table-filters";

  // Call isSponsor at component level to avoid hook call issues
  const isSponsorUser = isSponsor();

  const defaultFilters: FilterField[] = [
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "checkbox" as const,
      value: ["active", "prospect", "null"],
      options: [],
      horizontal: false,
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

  const handleEditTrial = async (trialId: string) => {
    router.push(`/my-trials/protocol-feasibility/trial/${trialId}`);
  };

  const handleDeleteTrial = async (trialId: string) => {
    const payload = { trial_id: trialId };
    try {
      const responseData = await protocolSponsorTrialsDelete(payload);
      setData((prevData) =>
        prevData.filter((item: any) => item.trial_id !== trialId)
      );
      showSuccessToast(responseData.message);
    } catch (err: any) {
      showErrorToast(err.message || "Failed to delete trial");
    }
  };

  const [data, setData] = useState<any[]>([]);
  const columns = isSponsorUser
    ? [
        {
          label: "Trial ID",
          accessor: "trial_id",
          renderCell: (row: any) => (
            <Link
              href={`/my-trials/protocol-feasibility/${row.trial_id}`}
              className="text-[#1677FF] hover:underline cursor-pointer font-normal"
            >
              {row.trial_display_name
                ? `${row.trial_display_name} (${row.trial_id})`
                : row.trial_id}
            </Link>
          ),
          sortable: true,
          width: "150px",
        },
        {
          label: "Trial Title",
          accessor: "brief_title",
          sortable: true,
        },
        {
          label: "Status",
          accessor: "status",
          renderCell: (row: any) => (
            <StatusCell
              row={row}
              api={myTrialsUpdateDetails}
              buildPayload={(row, status) => ({
                trial_id: row.trial_id,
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
          label: "Tags",
          accessor: "tags",
          sortable: true,
          renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
            <TagCell
              row={row}
              api={protocolSponsorTrialsAdd}
              buildPayload={(row: any, tags: any) => ({
                trial_id: row.trial_id,
                tags: tags,
              })}
              tagOptions={[]}
              onSave={onEdit}
              volunteerListNames={row.tags}
            />
          ),
        },
        {
          label: "Action",
          accessor: "action",
          renderCell: (row: any) => (
            <ActionCell
              buttons={[
                {
                  icon: <EditOutlined className="text-[#1890ff]" />,
                  onClick: () => handleEditTrial(row.trial_id),
                  ariaLabel: "trial-edit",
                },
                {
                  icon: <DeleteOutlined className="text-[#EF4444]" />,
                  onClick: () => handleDeleteTrial(row.trial_id),
                  ariaLabel: "trial-delete",
                },
              ]}
            />
          ),
        },
      ]
    : [
        {
          label: "Trial ID",
          accessor: "nct_id",
          sortable: true,
          renderCell: (row: any) => <TrialIDCell row={row} />,
        },
        {
          label: "Trial Title",
          accessor: "brief_title",
          sortable: true,
        },
        {
          label: "Sponsor",
          accessor: "lead_sponsor",
          sortable: true,
        },
        {
          label: "Status",
          accessor: "status",
          editable: true,
          renderCell: (row: any) => (
            <StatusCell
              row={row}
              api={myTrialsUpdateDetails}
              buildPayload={(row, status) => ({
                nct_id: row.nct_id,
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
          label: "Tags",
          accessor: "tags",
          editable: true,
          renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
            <TagCell
              row={row}
              api={myTrialsUpdateDetails}
              buildPayload={(row: any, tags: any) => ({
                nct_id: row.nct_id,
                tags: tags,
              })}
              tagOptions={[]}
              onSave={onEdit}
              volunteerListNames={row.tags}
            />
          ),
          sortable: true,
          width: "200px",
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

  const [statisticsData, setStatisticsData] = useState({});

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMyTrialsStatistics(),
          fetchFilterValues(),
          fetchMyTrialsDashboard(false),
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
      await fetchMyTrialsDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchMyTrialsStatistics = async () => {
    try {
      const responseData = await myTrialsStatistics({});
      setStatisticsData(responseData);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch table definitions");
    }
  };

  const fetchFilterValues = async () => {
    try {
      const responseData = await generalFilterValues({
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
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchMyTrialsDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            status: ["active", "prospect", "null"],
            tags: [],
          }
        : {
            status:
              filters
                .filter((f) => f.key === "status")
                .map((f) => f.value)[0] || [],
            tags:
              filters
                .filter((f) => f.key === "tags")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
          };

      const responseData = isSponsorUser
        ? await protocolSponsorTrialsDashboard({
            page: pagination.page - 1,
            limit: pagination.pageSize,
            ...payload,
          })
        : await myTrialsDashboard({
            page: pagination.page - 1,
            limit: pagination.pageSize,
            ...payload,
          });

      setData(responseData.data);
      setPagination((p) => ({ ...p, total: responseData.total }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch my trials");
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
    await fetchMyTrialsDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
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

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-scroll md:overflow-hidden"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />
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
