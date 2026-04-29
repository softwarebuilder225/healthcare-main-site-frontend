"use client";
import React, { useEffect, useState } from "react";

import {
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Chip from "@/components/ui/Chip";
import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { listApps, addApp, deleteApp } from "@/app/api/kitsa-admin/apps/index";
import { FilterField } from "@/types";
import AddNewAppModal, { AddNewAppFormData } from "./AddNewAppModal";

export default function ManageAppsListPage() {
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "manage-apps-app-list-table-filters";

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
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of categories...",
    },
    {
      key: "type",
      label: "Type",
      chipLabel: "Type",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of types...",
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
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);

  const columns = [
    {
      label: "ID",
      accessor: "id",
      sortable: true,
    },
    {
      label: "Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Unique Name ID",
      accessor: "app_uq_name_id",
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
              icon: <DeleteOutlined className="text-red-500" />,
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
  const [isAdding, setIsAdding] = useState(false);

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
          name: undefined,
          description: undefined,
          category: undefined,
          type: undefined,
          vendor: undefined,
          is_featured: undefined,
          is_active: undefined,
          is_verified: undefined,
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
        setTotalCount(response?.data?.pagination?.total_items || 0);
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
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete"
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
      setPagination((p) => ({
        ...p,
        total: totalCount - 1,
      }));
      setTotalCount(totalCount - 1);
      showSuccessToast("App deleted successfully");
      setShowConfirmDeleteModal(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to delete app");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddNewApp = async (appData: AddNewAppFormData) => {
    setIsAdding(true);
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
    } finally {
      setIsAdding(false);
    }
  };

  const tabs = [
    { name: "Org Management", href: "/kitsa-admin/manage-apps/org-management" },
    { name: "Apps List", href: "/kitsa-admin/manage-apps/apps-list" },
  ];

  return (
    <>
      <PageHeader
        label="Application Management"
        title="Apps List"
        actions={
          <Button
            title="New App"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={() => setShowAddNewModal(true)}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${pathname?.startsWith(tab.href)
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
        <Table
          id={"manage-apps-app-list-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={filters}
          pagination={pagination}
          searchPlaceholder="Search..."
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>

      {/* Delete Confirmation Modal */}
      {selectedApp && (
        <ConfirmModal
          isOpen={showConfirmDeleteModal}
          onClose={() => setShowConfirmDeleteModal(false)}
          onConfirm={handleDeleteApp}
          title="Delete App"
          description="Are you sure you want to delete this app?"
          confirmText="Delete"
          loading={isDeleting}
          confirmLoadingStartIcon={<Spin size="small" color="white" />}
        />
      )}

      {/* Add New App Modal */}
      <AddNewAppModal
        isOpen={showAddNewModal}
        onClose={() => setShowAddNewModal(false)}
        onSave={handleAddNewApp}
        loading={isAdding}
      />
    </>
  );
}
