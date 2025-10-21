"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { EditOutlined, TeamOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { Protocol, ProtocolDetails } from "@/types/protocol-agent";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  myProtocolsUpdate,
  myProtocolsDetail,
} from "@/app/api/my-protocols";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import Button from "@/components/ui/Button";

export default function MyTrialDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const { protocolId } = params;
  const FILTERS_STORAGE_KEY = "my-trials-dashboard-table-filters";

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
  const [protocolDetails, setProtocolDetails] = useState<ProtocolDetails | null>(null);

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

  const handleEditProtocol = async (protocolId: number) => {
    router.push(`/my-trials/${protocolId}`);
  };

  const [data, setData] = useState<Protocol[]>([]);
  const columns = [
    {
      label: "Document",
      accessor: "trial_id",
      renderCell: (row: Protocol) => (
        <Button
          variant="primary"
          title="Protocol"
          size="medium"
          onClick={() => router.push(`/my-trials/${row.id}/section`)}
        />
      ),
      sortable: false,
      width: "150px",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={myProtocolsUpdate}
          buildPayload={(row, status) => ({
            protocol_id: row.id,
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
      renderCell: (row: Protocol, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={myProtocolsUpdate}
          buildPayload={(row, notes) => ({
            protocol_id: row.id,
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
          api={myProtocolsUpdate}
          buildPayload={(row: any, tags: any) => ({
            protocol_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags}
        />
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => {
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
                onClick: () => handleEditProtocol(row.id),
                ariaLabel: "trial-edit",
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
                  router.push(`/my-trials/${row.id}/members`);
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
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchMyTrialsDashboard = async (isReset: boolean) => {
    try {
      if (!protocolId) {
        throw new Error("Protocol ID is required");
      }

      const responseData = await myProtocolsDetail({
        protocol_id: parseInt(protocolId as string),
      });

      // Store protocol details for breadcrumb
      setProtocolDetails(responseData);

      // Transform single protocol into array format for the table
      setData(responseData ? [responseData] : []);
      setPagination((p) => ({
        ...p,
        total: responseData ? 1 : 0,
      }));
    } catch (err: any) {
      // showErrorToast(err?.message || "Failed to fetch my protocols");
      console.log(err?.message || "Failed to fetch protocol details");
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

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: "Dashboard" },
  ];

  const breadcrumbHeading = protocolDetails
    ? protocolDetails.trial_title
      ? `${protocolDetails.trial_id}: ${protocolDetails.trial_title}`
      : protocolDetails.trial_id
    : undefined;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} heading={breadcrumbHeading} />

        <Table
          id={"my-trial-dashboard-table"}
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
