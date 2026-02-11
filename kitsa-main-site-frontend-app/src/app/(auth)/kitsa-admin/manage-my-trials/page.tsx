"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DeleteOutlined,
  PlusOutlined,
  EditOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ChipItems from "@/components/ui/ChipItems";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  adminListMyTrials,
  adminAddMyTrial,
  adminDeleteMyTrial,
} from "@/app/api/kitsa-admin/manage/my-trials";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import AddMyTrialModal from "./AddMyTrialModal";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function ManageMyTrialsPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "manage-my-trials-table-filters";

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
        label: "Trial ID",
        accessor: "trial_display_id",
        sortable: true,
      },
      {
        label: "Trial Title",
        accessor: "trial_title",
        sortable: true,
        renderCell: (row: any) => row.trial_title || "—",
      },
      {
        label: "Phase",
        accessor: "phase",
        renderCell: (row: any) => row.phase || "—",
        sortable: true,
      },
      {
        label: "Conditions",
        accessor: "conditions",
        renderCell: (row: any) =>
          Array.isArray(row.conditions) && row.conditions.length > 0 ? (
            <div className="flex flex-wrap">
              <ChipItems
                size="small"
                items={row.conditions}
                chipColor="condition"
                maxVisible={3}
              />
            </div>
          ) : (
            "—"
          ),
        sortable: true,
      },
      {
        label: "Action",
        accessor: "action",
        renderCell: (row: any) => {
          const isDeleting = deletingRows.has(row.trial_uq_id);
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
                  icon: null,
                  onClick: () => { },
                  ariaLabel: "my-trials-manage",
                  render: (
                    <Button
                      title="Manage"
                      size="small"
                      variant="primary"
                      aria-label="my-trials-manage"
                      onClick={(event) => {
                        event.stopPropagation();
                        router.push(
                          `/kitsa-admin/manage-my-trials/${row.id}/manage`
                        );
                      }}
                    />
                  ),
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

  const fetchTrials = async (isReset: boolean) => {
    try {
      setLoading(true);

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

  const handleDeleteTrial = async (trialId: number) => {
    if (!selectedTrial) return;
    try {
      setDeletingRows((prev) => new Set(prev).add(selectedTrial.trial_uq_id));
      await adminDeleteMyTrial(trialId);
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
        newSet.delete(selectedTrial.trial_uq_id);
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
      <AddMyTrialModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        loading={saving}
        onSave={createTrialHandler}
      />
      {selectedTrial && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          loading={deletingRows.has(selectedTrial.trial_uq_id)}
          title="Delete Confirmation"
          confirmText="Delete"
          description={
            <span>
              Are you sure you want to delete the trial{" "}
              <strong>{selectedTrial.trial_display_id}</strong>?
            </span>
          }
          onConfirm={() => handleDeleteTrial(selectedTrial.id)}
        />
      )}
    </div>
  );
}
