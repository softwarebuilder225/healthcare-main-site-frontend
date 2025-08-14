"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { Protocol, ProtocolFormData } from "@/types/protocol-agent";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { myProtocolsUpdate } from "@/app/api/my-protocols";
import {
  adminFilterProtocols,
  adminCreateProtocol,
  adminDeleteProtocol,
} from "@/app/api/kitsa-admin/manage/protocols";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import { getOrgUsers } from "@/app/api/kitsa-admin/org";
import { createProtocolMember } from "@/app/api/my-protocols";
import { AdminOrganization } from "@/types/user";
import NewProtocolModal from "./NewProtocolModal";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function MyProtocolsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "manage-protocols-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "org_id",
      label: "Organization",
      chipLabel: "org",
      type: "select" as const,
      value: "",
      options: [],
    },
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
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);
  const [showNewModal, setShowNewModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(
    null
  );
  const [showDelteModal, setShowDeleteModal] = useState(false);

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

  const handleDeleteProtocol = async (protocolId: number) => {
    if (!selectedProtocol) return;

    try {
      setDeletingRows((prev) =>
        new Set(prev).add(selectedProtocol.protocol_uq_id)
      );
      const responseData = await adminDeleteProtocol(protocolId);
      setData((prevData) =>
        prevData.filter((item: Protocol) => item.id !== protocolId)
      );
      showSuccessToast(responseData?.message || "Deleted successfully");
      setShowDeleteModal(false);
    } catch (err: any) {
      showErrorToast(err.message);
    } finally {
      setDeletingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(selectedProtocol.protocol_uq_id);
        return newSet;
      });
    }
  };

  const [data, setData] = useState<Protocol[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());
  const columns = [
    {
      label: "ORG",
      accessor: "org_id",
      renderCell: (row: Protocol) => {
        const org = organizations.find((item) => item.org_id === row.org_id);

        return !!org ? org.name : row.org_id;
      },
    },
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
      accessor: "trial_info",
      sortable: true,
      renderCell: (row: Protocol) => row.trial_info?.trial_title,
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
      renderCell: (row: Protocol) => {
        const isDeleting = deletingRows.has(row.protocol_uq_id);
        return (
          <ActionCell
            buttons={[
              // {
              //   icon: <EditOutlined className="text-[#1890ff]" />,
              //   onClick: () => handleEditProtocol(row.id),
              //   ariaLabel: "protocol-edit",
              //   disabled: isDeleting,
              // },
              {
                icon: isDeleting ? (
                  <Spin size="small" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
                onClick: () => {
                  setSelectedProtocol(row);
                  setShowDeleteModal(true);
                },
                ariaLabel: "protocol-delete",
                disabled: isDeleting,
              },
            ]}
          />
        );
      },
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchProtocols(false),
          fetchOrganizations(),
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
      await fetchProtocols(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    setFilters((prev) =>
      prev.map((f) => {
        switch (f.key) {
          case "org_id":
            return {
              ...f,
              options: organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              })),
            };
          default:
            return f;
        }
      })
    );
  }, [organizations]);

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

  const fetchOrganizations = async () => {
    return getOrgUsers({
      page: 0,
      limit: 100,
      kitsa_admin: true,
    })
      .then(({ data }) => {
        const { organizations = [] } = data;
        setOrganizations(organizations);
      })
      .catch((err) => {
        console.error(err);
        showErrorToast(err?.message || "Failed to fetch organizations");
      });
  };

  const fetchProtocols = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            org_id: null,
            trial_id: "",
            status: [],
            tags: [],
          }
        : {
            org_id:
              filters
                .filter((f) => f.key === "org_id")
                .map((f) => f.value)[0] || null,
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

      const responseData = await adminFilterProtocols({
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
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchProtocols(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.key === "status" || f.key === "tags" ? [] : null,
        options:
          f.key === "status"
            ? statusOptions
            : f.key === "tags"
            ? availableTags
            : f.key === "org_id"
            ? organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              }))
            : [],
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchProtocols(true);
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

  const handleClickKnowledgeBase = () => {
    router.push("/protocol-repository/dashboard");
  };

  const createProtocolHandler = async (data: ProtocolFormData) => {
    setSaving(true);
    try {
      const { id: protocolId } = await adminCreateProtocol(data);
      showSuccessToast(
        "Created protocol and adding the admin to the protocol..."
      );
      console.log(protocolId);

      const memberResponse = await createProtocolMember({
        protocol_id: protocolId,
        team_members: [
          {
            user_id: data.admin_user_id,
            role: data.role,
            can_edit: data.can_edit,
            can_manage_team: data.can_manage_team,
          },
        ],
      });

      showSuccessToast(`Added the member(${data.admin_user_id}) successfully.`);

      setSaving(false);
      setShowNewModal(false);
      setLoading(true);
      await fetchProtocols(false);
      setLoading(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to create new protocol");
      setSaving(false);
      setShowNewModal(false);
      return;
    }
  };

  const buttons = [
    {
      icon: <BarChartOutlined />,
      onClick: handleClickKnowledgeBase,
      ariaLabel: "knowledge-base",
      title: "Knowledge Base",
      variant: "primary" as const,
    },
    {
      icon: <PlusOutlined />,
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-protocol",
      title: "Add New Protocol",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Protocol Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage all protocols in the system.
        </p>
      </div>
      <div className="flex-1 min-h-0">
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
      </div>
      <NewProtocolModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        organizations={organizations}
        workflow_definitions={[
          { label: "Fake workflow definition", value: "1" },
        ]}
        loading={saving}
        onSave={createProtocolHandler}
      />
      {selectedProtocol && (
        <ConfirmModal
          isOpen={showDelteModal}
          onClose={() => setShowDeleteModal(false)}
          loading={deletingRows.has(selectedProtocol.protocol_uq_id)}
          title="Confirmation!"
          description={`Are you sure to delete the protocol - ${selectedProtocol.trial_id}(${selectedProtocol.protocol_version_name})?`}
          onConfirm={() => handleDeleteProtocol(selectedProtocol.id)}
        />
      )}
    </div>
  );
}
