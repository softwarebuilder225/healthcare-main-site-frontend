"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DeleteOutlined,
  PlusOutlined,
  TeamOutlined,
  EditOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import {
  agenticPlatformGeneralFilterValues,
  websiteGeneralFilterValues,
} from "@/app/api/common";
import {
  adminListMyTrials,
  adminAddMyTrial,
  adminDeleteMyTrial,
  adminUpdateTrial,
} from "@/app/api/kitsa-admin/manage/my-trials";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import { AdminOrganization } from "@/types/user";
import NewProtocolModal from "./AddMyTrialsModal";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function ManageMyTrialsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "manage-my-trials-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "org_id",
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "trial_id",
      label: "Trial",
      chipLabel: "Trial",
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
  const [selectedTrial, setSelectedTrial] = useState<any | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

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

  const [data, setData] = useState<any[]>([]);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());

  const columns = useMemo(
    () => [
      {
        label: "Organization",
        accessor: "org_id",
        renderCell: (row: any) => {
          const org = organizations.find((item) => item.org_id === row.org_id);
          return !!org ? org.name : row.org_id;
        },
      },
      {
        label: "Trial ID",
        accessor: "trial_id",
        sortable: true,
      },
      {
        label: "Trial Title",
        accessor: "trial_info.trial_title",
        sortable: true,
        renderCell: (row: any) => row.trial_info?.trial_title || "—",
      },
      {
        label: "Version",
        accessor: "my_trials_version_name",
        sortable: true,
      },
      {
        label: "Status",
        accessor: "status",
        renderCell: (row: any) => (
          <StatusCell
            row={row}
            api={(payload: any) =>
              adminUpdateTrial(payload.my_trials_id, payload)
            }
            buildPayload={(row, status) => ({
              my_trials_id: row.id,
              org_id: row.org_id,
              user_id: row.user_id,
              status,
            })}
            availableStatus={
              filters
                .filter((f) => f.key === "status")
                .map((f) => f.options)[0] || []
            }
            className="min-w-[130px] max-w-[150px]"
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
            api={(payload: any) =>
              adminUpdateTrial(payload.my_trials_id, payload)
            }
            buildPayload={(row: any, tags: any) => ({
              my_trials_id: row.id,
              org_id: row.org_id,
              user_id: row.user_id,
              status: row.status,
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
          const isDeleting = deletingRows.has(row.my_trials_uq_id);
          return (
            <ActionCell
              buttons={[
                {
                  icon: <EditOutlined className="text-[#1890ff]" />,
                  onClick: () => {
                    router.push(
                      `/kitsa-admin/manage-my-trials/${row.org_id}/${row.id}`
                    );
                  },
                  ariaLabel: "my-trials-edit",
                  disabled: isDeleting,
                },
                {
                  icon: <TeamOutlined className="text-[#1890ff]" />,
                  onClick: () => {
                    router.push(
                      `/kitsa-admin/manage-my-trials/${row.org_id}/${row.id}/members`
                    );
                  },
                  ariaLabel: "my-trials-members",
                },
                {
                  icon: isDeleting ? (
                    <Spin size="small" />
                  ) : (
                    <DeleteOutlined className="text-[#EF4444]" />
                  ),
                  onClick: () => {
                    setSelectedTrial(row);
                    setShowDeleteModal(true);
                  },
                  ariaLabel: "my-trials-delete",
                  disabled: isDeleting,
                },
              ]}
            />
          );
        },
      },
    ],
    [data]
  );

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchAllOrganizations(),
          fetchTrials(false),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      await fetchTrials(false);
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
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchAllOrganizations = async () => {
    try {
      const { organizations } = await websiteGeneralFilterValues({
        module: "all_org_list",
      });
      setOrganizations(organizations);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch organizations");
    }
  };

  const fetchTrials = async (isReset: boolean) => {
    try {
      setLoading(true);

      const org_id = filters.find((f) => f.key === "org_id")?.value || "";
      const trial_id = filters.find((f) => f.key === "trial_id")?.value || "";

      const payload: any = {
        status: isReset
          ? []
          : (filters.find((f) => f.key === "status")?.value || []).map(
            (v: any) => v.value
          ),
        tags: isReset
          ? []
          : (filters.find((f) => f.key === "tags")?.value || []).map(
            (v: any) => v.value
          ),
        page: pagination.page - 1,
        limit: pagination.pageSize,
      };

      if (org_id && !isReset) {
        payload.org_id = org_id;
      }
      if (trial_id && !isReset) {
        payload.trial_id = trial_id;
      }

      const responseData = await adminListMyTrials(payload);

      setData(responseData?.trials || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch trials");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrial = async (orgId: number, trialId: number) => {
    if (!selectedTrial) return;
    try {
      setDeletingRows((prev) => new Set(prev).add(selectedTrial.trial_id));
      await adminDeleteMyTrial(orgId, trialId);
      setData((prevData) =>
        prevData.filter((item: any) => item.id !== trialId)
      );
      showSuccessToast("Deleted successfully");
      setShowDeleteModal(false);
    } catch (err: any) {
      showErrorToast(err.message);
    } finally {
      setDeletingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(selectedTrial.trial_id);
        return newSet;
      });
    }
  };

  const handleFilterChange: (newFilters: FilterField[]) => void = (
    newFilters: FilterField[]
  ) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchTrials(false);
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

    await fetchTrials(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" || f.type === "autocomplete" ? [] : "",
          }
          : f
      )
    );
  };

  const createTrialHandler = async (data: any) => {
    setSaving(true);
    try {
      await adminAddMyTrial(data);
      showSuccessToast("Created new trial successfully");
      setSaving(false);
      setShowNewModal(false);
      await fetchTrials(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to create new trial");
      setSaving(false);
      setShowNewModal(false);
      return;
    }
  };

  const buttons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {
        setShowNewModal(true);
      },
      ariaLabel: "add-trial",
      title: "Add New Trial",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="w-full flex-1 min-h-0">
      <div className="mb-2 md:mb-4">
        <h1 className="text-xl font-medium text-[#262626]">
          Manage My Trials
        </h1>
        <p className="text-sm text-gray-500">
          View and manage your clinical trials.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <Table
          id={"my-trials-table"}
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
        loading={saving}
        onSave={createTrialHandler}
      />
      {selectedTrial && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          loading={deletingRows.has(selectedTrial.trial_id)}
          title="Confirmation!"
          description={`Are you sure to delete the trial - ${selectedTrial.trial_id}?`}
          onConfirm={() =>
            handleDeleteTrial(selectedTrial.org_id, selectedTrial.id)
          }
        />
      )}
    </div>
  );
}
