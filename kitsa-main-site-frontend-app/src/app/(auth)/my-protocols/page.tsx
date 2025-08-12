"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeleteOutlined, EditOutlined, TeamOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { Protocol } from "@/types/protocol-agent";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  myProtocolsDashboard,
  myProtocolsDelete,
  myProtocolsUpdate,
} from "@/app/api/my-protocols";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

export default function MyProtocolsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "my-protocols-table-filters";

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
        } catch {}
      }
    }
    return defaultFilters;
  });

  const handleEditProtocol = async (protocolId: number) => {
    router.push(`/my-protocols/${protocolId}`);
  };

  const handleDeleteTrial = async (protocol_uq_id: string) => {
    const payload = { protocol_uq_id };
    try {
      setDeletingRows((prev) => new Set(prev).add(protocol_uq_id));
      const responseData = await myProtocolsDelete(payload);
      setData((prevData) =>
        prevData.filter((item: any) => item.protocol_uq_id !== protocol_uq_id)
      );
      showSuccessToast(responseData?.message);
    } catch (err: any) {
      showErrorToast(err.message);
    } finally {
      setDeletingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(protocol_uq_id);
        return newSet;
      });
    }
  };

  const [data, setData] = useState<Protocol[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());
  const columns = [
    {
      label: "Trial ID",
      accessor: "trial_id",
      renderCell: (row: Protocol) => (
        <Link
          href={`/my-protocols/protocol-feasibility/${row.id}`}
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
      accessor: "brief_title",
      sortable: true,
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
          volunteerListNames={row.tags}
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
                icon: <EditOutlined className="text-[#1890ff]" />,
                onClick: () => handleEditProtocol(row.id),
                ariaLabel: "protocol-edit",
                disabled: isDeleting,
              },
              {
                icon: <TeamOutlined className="text-[#1890ff]" />,
                onClick: () => {
                  router.push(`/my-protocols/${row.id}/members`);
                },
                ariaLabel: "protocol-members",
              },
              {
                icon: isDeleting ? (
                  <Spin size="small" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
                onClick: () => handleDeleteTrial(row.protocol_uq_id),
                ariaLabel: "protocol-delete",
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
      const payload = isReset
        ? {
            status: [],
            tags: [],
          }
        : {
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
      // showErrorToast(err?.message || "Failed to fetch my protocols");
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

  const handleClickAddTrial = () => {
    router.push("/my-protocols//add");
  };

  const handleClickKnowledgeBase = () => {
    router.push("/protocol-repository/dashboard");
  };

  const buttons = [
    {
      onClick: handleClickKnowledgeBase,
      ariaLabel: "knowledge-base",
      title: "Knowledge Base",
      variant: "primary" as const,
    },
    {
      onClick: handleClickAddTrial,
      ariaLabel: "add-protocol",
      title: "Add New Protocol",
      variant: "secondary" as const,
    },
  ];

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />
        <Table
          id={"my-protocols-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={buttons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
    </div>
  );
}
