"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import MainCard from "@/components/ui/MainCard";
import { ChevronRight } from "lucide-react";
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
import {
  adminListMyTrials,
  adminAddMyTrial,
  adminDeleteMyTrial,
} from "@/app/api/kitsa-admin/manage/my-trials";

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
  ];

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
        width: "180px",
      },
      {
        label: "Trial Title",
        accessor: "trial_title",
        sortable: true,
        renderCell: (row: any) => row.trial_title || "",
      },
      {
        label: "Phase",
        accessor: "phase",
        renderCell: (row: any) => row.phase || "",
        sortable: true,
        width: "180px",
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
            null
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
                      `/kitsa-admin/manage-my-trials/${row.id}`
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
                    <button
                      type="button"
                      aria-label="my-trials-manage"
                      className="inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-border bg-card text-foreground hover:bg-secondary shadow-sm px-4 h-8 rounded-md text-xs font-medium"
                      onClick={(event) => {
                        event.stopPropagation();
                        router.push(
                          `/kitsa-admin/manage-my-trials/${row.id}/manage`
                        );
                      }}
                    >
                      Manage
                      <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                    </button>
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
        await fetchTrials(false);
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
    setFilters(defaultFilters);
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

  const breadcrumbLinks = [
    { title: "Kitsa Admin" },
    { title: "Manage My Trials" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Trial Management"
        title="Manage My Trials"
        actions={
          <Button
            title="New Trial"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={() => setShowNewModal(true)}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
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
