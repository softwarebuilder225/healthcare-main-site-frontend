"use client";
import React, { useEffect, useState } from "react";

import { EditOutlined } from "@ant-design/icons";

import Chip from "@/components/ui/Chip";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ChipItems from "@/components/ui/ChipItems";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import {
  listOrgAppAccess,
  updateOrgAppAccess,
} from "@/app/api/kitsa-admin/apps/index";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { FilterField } from "@/types";
import UpdateOrgAppAccessModal from "./UpdateOrgAppAccess";

export default function ManageAppsListPage() {
  const FILTERS_STORAGE_KEY = "manage-apps-org-app-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "access_level",
      label: "Access Level",
      chipLabel: "Access Level",
      type: "text" as const,
      value: "",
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
  const [allApps, setAllApps] = useState<any[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const columns = [
    {
      label: "Org Name",
      accessor: "org_name",
      sortable: true,
    },
    {
      label: "Org Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: any) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : row.org_type === "company"
              ? "bg-blue-100 text-blue-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {row.org_type || "Unknown"}
        </span>
      ),
    },
    {
      label: "Access Level",
      accessor: "access_level",
      sortable: true,
    },
    {
      label: "Subscription Start",
      accessor: "subscription_start",
      sortable: true,
    },
    {
      label: "Subscription End",
      accessor: "subscription_end",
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
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell readonly row={row} value={row.tags} />
      ),
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any) => (
        <NoteCell row={row} value={value} readonly />
      ),
      sortable: true,
      width: "200px",
    },
    {
      label: "Accessible Apps",
      accessor: "accessible_apps",
      sortable: true,
      renderCell: (row: any) => (
        <div className="flex flex-col">
          {row.accessible_apps && row.accessible_apps.length > 0 && (
            <div className="mt-1">
              <ChipItems
                size="small"
                items={row.accessible_apps.map((app: any) => `${app.app_name}`)}
              />
            </div>
          )}
          {row.org_app_count === 0 && (
            <span className="text-xs text-gray-500 mt-1">
              No apps accessible
            </span>
          )}
        </div>
      ),
      width: "400px",
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => handleEditOrg(row),
              ariaLabel: "org-app-edit",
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchOrgApps(false), fetchAllApps()]);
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
      await fetchOrgApps(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchAllApps = async () => {
    try {
      const apiParams = {
        module: "all_app_list",
      };
      const response = await websiteGeneralFilterValues(apiParams);
      setAllApps(response?.apps);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch groups.");
    }
  };

  const fetchOrgApps = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            access_level: "",
            is_active: undefined,
          }
        : {
            access_level:
              filters
                .filter((f) => f.key === "access_level")
                .map((f) => f.value)[0] || "",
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
          };

      const response = await listOrgAppAccess({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      if (response?.status === "success") {
        setData(response?.data?.orgs);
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
    await fetchOrgApps(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchOrgApps(true);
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
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete"
                  ? []
                  : "",
            }
          : f
      )
    );
  };

  const handleEditOrg = (org: any) => {
    setSelectedOrg(org);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedOrg(null);
  };

  const handleSaveApps = async (selectedApps: any[]) => {
    if (!selectedOrg) return;

    setIsSaving(true);
    try {
      const response = await updateOrgAppAccess({
        target_org_id: selectedOrg.org_id,
        target_app_ids: selectedApps.map((app) => app.id),
        // access_level: selectedOrg.access_level,
        // subscription_start: selectedOrg.subscription_start || '',
        // subscription_end: selectedOrg.subscription_end || '',
        // tags: selectedOrg.tags,
        // notes: selectedOrg.notes || ''
      });

      if (response?.status === "success") {
        // Refresh the data to show updated accessible apps
        await fetchOrgApps(false);
        showSuccessToast("Organization app access updated successfully");
        handleCloseModal();
      } else {
        showErrorToast(
          response?.message || "Failed to update organization app access"
        );
      }
    } catch (error) {
      console.error("Error updating organization app access:", error);
      showErrorToast("Failed to update organization app access");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <Table
        id={"manage-apps-org-app-table"}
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

      <UpdateOrgAppAccessModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        organization={selectedOrg}
        allApps={allApps}
        onSave={handleSaveApps}
        isSaving={isSaving}
      />
    </div>
  );
}
