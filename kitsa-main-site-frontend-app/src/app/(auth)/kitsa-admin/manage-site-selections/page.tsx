"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  TeamOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import {
  AdminSiteSelection,
  AdminSiteSelectionForm,
} from "@/types/site-selection";
import { AdminOrganization } from "@/types/user";
import { FilterField } from "@/types";
import { formatDate } from "@/utils/datetime";
import AdminSiteSelectionModal from "@/components/ui/site-selection/AdminSiteSelectionModal";
import AdminSiteSelectionDeleteConfirmModal from "@/components/ui/site-selection/AdminSiteSelectionDeleteConfirmModal";

import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  adminCreateSiteSelection,
  adminUpdateSiteSelection,
  adminDeleteSiteSelection,
  adminFilterSiteSelections,
} from "@/app/api/kitsa-admin/manage/site-selections";
import Button from "@/components/ui/Button";

export default function AdminSiteSelectionsPage() {
  const router = useRouter();

  const [data, setData] = useState<AdminSiteSelection[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const FILTERS_STORAGE_KEY = "site-selections-table-filters";
  const [selectedSite, setSelectedSite] = useState<AdminSiteSelection | null>(
    null
  );
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);

  // NEW: Tabs state
  const [activeTab, setActiveTab] = useState<"trials" | "forms">("trials");

  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "Trial ID",
      chipLabel: "Trial ID",
      type: "text" as const,
      value: "",
      placeholder: "Search by trial ID...",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "select" as const,
      value: "",
      options: [
        { value: "", label: "All" },
        { value: "in_progress", label: "In Progress" },
        { value: "completed", label: "Completed" },
        { value: "archived", label: "Archived" },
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

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const fetchSites = async (isReset: boolean) => {
    const { page, pageSize } = pagination;
    setLoading(true);
    try {
      const response = await adminFilterSiteSelections({
        trial_id: isReset
          ? undefined
          : filters.find((f) => f.key === "keyword")?.value || undefined,
        status: isReset
          ? undefined
          : filters.find((f) => f.key === "status")?.value
          ? [filters.find((f) => f.key === "status")?.value as string]
          : undefined,
        page: page - 1, // API uses 0-based pagination
        limit: pageSize,
      });

      setData(response.site_selections || []);
      setPagination((p) => ({
        ...p,
        total: response.pagination?.total_items || 0,
      }));
    } catch (error) {
      console.error("Failed to fetch site selections:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    websiteGeneralFilterValues({ module: "all_org_list" })
      .then(({ organizations = [] }) => {
        setOrganizations(organizations);
      })
      .catch((error: any) => {
        console.error(error);
      });
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchSites(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchSites(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value: f.type === "select" ? "" : "",
            }
          : f
      )
    );
  };

  const handleAddSite = () => {
    setSelectedSite(null);
    setEditMode(false);
    setShowModal(true);
  };

  const handleDeleteButton = (row: AdminSiteSelection) => {
    setSelectedSite(row);
    setShowDeleteModal(true);
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    fetchSites(false);
  }, [pagination.page, pagination.pageSize]);

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: handleAddSite,
      ariaLabel: "add-site",
      title: "Add New",
      variant: "primary" as const,
    },
  ];

  const onSave = async (data: AdminSiteSelectionForm & { id?: number }) => {
    setLoading(true);

    try {
      if (editMode && data.id) {
        await adminUpdateSiteSelection({
          org_id: data.org_id,
          site_selection_id: data.id,
          trial_id: data.trial_id,
          version_name: data.version_name,
          status: data.status,
          tags: data.tags,
          notes: data.notes,
        });
      } else {
        await adminCreateSiteSelection({
          org_id: data.org_id,
          trial_id: data.trial_id,
          version_name: data.version_name,
          status: data.status,
          tags: data.tags,
          notes: data.notes,
        });
      }
      await fetchSites(false);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const onDelete = async () => {
    if (!selectedSite) {
      return;
    }

    setLoading(true);

    try {
      await adminDeleteSiteSelection(selectedSite.id);
      setShowDeleteModal(false);
      await fetchSites(false);
    } catch (error) {
      console.error("Failed to delete site selection:", error);
      setLoading(false);
    }
  };

  const columns = [
    {
      label: "ORG ID",
      accessor: "org_id",
      sortable: true,
      renderCell: (row: AdminSiteSelection, value: number) => {
        const curOrg = organizations.find((item) => item.org_id === value);
        const orgName = curOrg ? curOrg.name : value.toString();
        return (
          <span className="font-mono text-sm" title={orgName}>
            {orgName}
          </span>
        );
      },
    },
    {
      label: "Trial ID",
      accessor: "trial_id",
      sortable: true,
      renderCell: (row: AdminSiteSelection, value: string) => (
        <span className="w-32 truncate line-clamp-1" title={value}>
          {value}
        </span>
      ),
    },
    {
      label: "Version",
      accessor: "version_name",
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          readonly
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
      label: "Trial Info",
      accessor: "trial_info",
      sortable: false,
      renderCell: (row: AdminSiteSelection, value: any) => (
        <div className="text-sm max-w-48">
          {value?.trial_title ? (
            <div className="truncate" title={value.trial_title}>
              {value.trial_title}
            </div>
          ) : (
            <span className="text-gray-400">-</span>
          )}
          {value?.study_phase && (
            <span className="text-xs text-gray-500">{value.study_phase}</span>
          )}
        </div>
      ),
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: false,
      renderCell: (row: AdminSiteSelection, value: string[]) => (
        <div className="flex flex-wrap gap-1 max-w-48">
          {value && value.length > 0 ? (
            <>
              {value.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
              {value.length > 2 && (
                <span className="text-xs text-gray-500">
                  +{value.length - 2}
                </span>
              )}
            </>
          ) : (
            <span className="text-gray-400 text-sm">-</span>
          )}
        </div>
      ),
    },
    {
      label: "Sites",
      accessor: "site_count",
      sortable: true,
      renderCell: (row: AdminSiteSelection, value: number) => (
        <span className="text-sm">{value !== undefined ? value : "-"}</span>
      ),
    },
    {
      label: "Created At",
      accessor: "created_at",
      sortable: true,
      renderCell: (row: AdminSiteSelection, value: string) => formatDate(value),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: AdminSiteSelection) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => {
                router.push(
                  `/kitsa-admin/manage-site-selections/${row.org_id}/${row.id}`
                );
              },
              ariaLabel: "edit-site-selection",
            },
            {
              icon: <TeamOutlined className="text-blue-500" />,
              onClick: () => {
                router.push(
                  `/kitsa-admin/manage-site-selections/${row.org_id}/${row.id}/members`
                );
              },
              ariaLabel: "edit-site-selection",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteButton(row),
              ariaLabel: "delete-site-selection",
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Site Selection Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage all site selections in the system.
        </p>
      </div>

      {/* NEW: Tabs header (like MyTrialDocumentHubPage) */}
      <div className="mb-3">
        <nav className="flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {[
            { key: "trials" as const, label: "Manage Trials" },
            { key: "forms" as const, label: "Manage Forms" },
          ].map((t) => {
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  isActive
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 min-h-0">
        {/* Manage Trials tab: show current page/table */}
        {activeTab === "trials" && (
          <Table
            id={"site-selections-table"}
            buttons={tableButtons}
            columns={columns}
            data={data}
            loading={loading}
            filters={filters}
            pagination={pagination}
            searchPlaceholder="search site selections..."
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        )}

        {/* Manage Forms tab: show Create Form button */}
        {activeTab === "forms" && (
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-end">
              <Button
                title="Create Form"
                variant="secondary"
                size="default"
                onClick={() => {
                  router.push("/kitsa-admin/manage-site-selections/form-builder");
                }}
                startIcon={<PlusOutlined />}
                aria-label="create-form"
              />
            </div>

            <div className="mt-4 text-sm text-gray-600">
              Forms management UI goes here.
            </div>
          </div>
        )}
      </div>

      <AdminSiteSelectionModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        site={selectedSite}
        orgOptions={organizations.map((item) => ({
          label: item.name,
          value: item.org_id.toString(),
        }))}
        onSave={onSave}
        mode={editMode ? "edit" : "add"}
      />
      <AdminSiteSelectionDeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
        }}
        site={selectedSite}
        loading={loading}
        onConfirm={onDelete}
      />
    </div>
  );
}
