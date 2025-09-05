"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

import { DeleteOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { formatDate } from "date-fns";

import Chip from "@/components/ui/Chip";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";

import { listApps, addApp, deleteApp } from "@/app/api/kitsa-admin/apps/index";
import { FilterField } from "@/types";
// @ts-ignore
import AddNewAppModal, { AddNewAppFormData } from "./AddNewAppModal";

export default function ManageAppsListPage() {
  const FILTERS_STORAGE_KEY = "manage-apps-list-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "name",
      label: "Name",
      chipLabel: "Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "description",
      label: "Description",
      chipLabel: "Description",
      type: "text" as const,
      value: "",
    },
    {
      key: "category",
      label: "Category",
      chipLabel: "Category",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "type",
      label: "Type",
      chipLabel: "Type",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "vendor",
      label: "Vendor",
      chipLabel: "Vendor",
      type: "text" as const,
      value: "",
    },
    {
      key: "is_featured",
      label: "Featured",
      chipLabel: "Featured",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
    },
    {
      key: "is_active",
      label: "Active",
      chipLabel: "Active",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
    },
    {
      key: "is_verified",
      label: "Verified",
      chipLabel: "Verified",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Yes",
          value: "true",
        },
        {
          label: "No",
          value: "false",
        },
      ],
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

  const [data, setData] = useState<any[]>([]);

  const columns = [
    {
      label: "Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Description",
      accessor: "description",
      sortable: true,
    },
    {
      label: "Vendor",
      accessor: "vendor",
      sortable: true,
    },
    {
      label: "Featured",
      accessor: "is_featured",
      renderCell: (row: any) => (
        <Chip
          label={row?.is_featured ? "Yes" : "No"}
          status={row?.is_featured ? "yes" : "no"}
        />
      ),
      sortable: true,
    },
    {
      label: "Active",
      accessor: "is_active",
      renderCell: (row: any) => (
        <Chip
          label={row?.is_active ? "Yes" : "No"}
          status={row?.is_active ? "yes" : "no"}
        />
      ),
      sortable: true,
    },
    {
      label: "Verified",
      accessor: "is_verified",
      renderCell: (row: any) => (
        <Chip
          label={row?.is_verified ? "Yes" : "No"}
          status={row?.is_verified ? "yes" : "no"}
        />
      ),
      sortable: true,
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: (
                <DeleteOutlined
                  style={{ fontSize: "16px", color: "#1890ff" }}
                />
              ),
              onClick: () => {
                setSelectedApp(row);
                setShowConfirmDeleteModal(true);
              },
              ariaLabel: "delete-app",
              title: "Delete the app",
            },
          ]}
        />
      ),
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

  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [showAddNewModal, setShowAddNewModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchApps(false)]);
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
      await fetchApps(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchApps = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            name: "",
            description: "",
            category: [],
            type: [],
            vendor: "",
            is_featured: false,
            is_active: false,
            is_verified: false,
          }
        : {
            name:
              filters.filter((f) => f.key === "name").map((f) => f.value)[0] ||
              "",
            description:
              filters
                .filter((f) => f.key === "description")
                .map((f) => f.value)[0] || "",
            category:
              filters
                .filter((f) => f.key === "category")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || undefined,
            type:
              filters
                .filter((f) => f.key === "type")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || undefined,
            vendor:
              filters
                .filter((f) => f.key === "vendor")
                .map((f) => f.value)[0] || "",
            is_featured: (() => {
              const value = filters
                .filter((f) => f.key === "is_featured")
                .map((f) => f.value)[0];
              return value === "true"
                ? true
                : value === "false"
                ? false
                : undefined;
            })(),
            is_active: (() => {
              const value = filters
                .filter((f) => f.key === "is_active")
                .map((f) => f.value)[0];
              return value === "true"
                ? true
                : value === "false"
                ? false
                : undefined;
            })(),
            is_verified: (() => {
              const value = filters
                .filter((f) => f.key === "is_verified")
                .map((f) => f.value)[0];
              return value === "true"
                ? true
                : value === "false"
                ? false
                : undefined;
            })(),
          };

      const response = await listApps({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      if (response?.status === "success") {
        setData(response?.data?.items);
        setPagination((p) => ({
          ...p,
          total: response?.data?.pagination?.total_items || 0,
        }));
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch apps");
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
    await fetchApps(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchApps(true);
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

  const handleDeleteApp = async () => {
    if (!selectedApp) return;

    setIsDeleting(true);
    try {
      await deleteApp({ app_id: selectedApp.id });
      setData((prevData) =>
        prevData.filter((item: any) => item.id !== selectedApp.id)
      );
      showSuccessToast("App deleted successfully");
      setShowConfirmDeleteModal(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete app");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddNewApp = async (appData: AddNewAppFormData) => {
    try {
      const response = await addApp(appData);
      showSuccessToast("App created successfully");
      setShowAddNewModal(false);
      // Refresh the data
      setLoading(true);
      await fetchApps(false);
      setLoading(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to create app");
    }
  };

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => setShowAddNewModal(true),
      ariaLabel: "add-app",
      title: "Add New App",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Table
        id={"manage-apps-list-table"}
        columns={columns}
        data={data}
        loading={loading}
        filters={filters}
        pagination={pagination}
        buttons={tableButtons}
        searchPlaceholder="Search..."
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
      />

      {/* Delete Confirmation Modal */}
      {selectedApp && (
        <ConfirmModal
          isOpen={showConfirmDeleteModal}
          onClose={() => setShowConfirmDeleteModal(false)}
          onConfirm={handleDeleteApp}
          title="Delete App"
          description={
            <div>
              <p className="mb-3">
                Are you sure you want to delete the app{" "}
                <strong>"{selectedApp.name}"</strong>?
              </p>
              <p className="text-sm text-gray-600">
                Please type the app name <strong>"{selectedApp.name}"</strong>{" "}
                to confirm deletion.
              </p>
              <p className="text-red-600 font-semibold mt-2">
                This action cannot be undone.
              </p>
            </div>
          }
          confirmText="Delete App"
          loading={isDeleting}
        />
      )}

      {/* Add New App Modal */}
      <AddNewAppModal
        isOpen={showAddNewModal}
        onClose={() => setShowAddNewModal(false)}
        onSave={handleAddNewApp}
      />
    </div>
  );
}
