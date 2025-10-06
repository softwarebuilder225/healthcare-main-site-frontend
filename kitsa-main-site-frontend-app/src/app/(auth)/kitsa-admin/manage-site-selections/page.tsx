"use client";
import React, { useEffect, useState } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  EyeOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import { formatDate } from "@/utils/datetime";

// Types
interface SiteSelection {
  id: number;
  site_selection_uq_id: string; // e.g., "KP-12345678"
  org_id: number;
  trial_id: string;
  version_name: string;
  status: "draft" | "in_progress" | "completed" | "archived";
  tags: string[];
  notes?: string;
  created_at: string;
  updated_at: string;

  // Related data (populated from relationships)
  trial_info?: {
    trial_title?: string;
    conditions?: string[];
    study_phase?: string;
  };
  team_members?: Array<{
    user_id: number;
    role: string;
    can_edit: boolean;
  }>;
  site_count?: number; // Count of associated sites
}

interface SiteSelectionForm {
  trial_id: string;
  version_name: string;
  status: "draft" | "in_progress" | "completed" | "archived";
  tags?: string[];
  notes?: string;
}

import {
  createSiteSelection as createSiteSelectionAPI,
  updateSiteSelection as updateSiteSelectionAPI,
  deleteSiteSelection as deleteSiteSelectionAPI,
  filterSiteSelections as filterSiteSelectionsAPI,
} from "@/app/api/site-selection/manage";

// Modal Components (simplified - you may want to create separate files)
interface SiteSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: SiteSelection | null;
  onSave: (data: SiteSelectionForm & { id?: number }) => Promise<void>;
  mode: "add" | "edit";
}

const SiteSelectionModal: React.FC<SiteSelectionModalProps> = ({
  isOpen,
  onClose,
  site,
  onSave,
  mode,
}) => {
  const [formData, setFormData] = useState<SiteSelectionForm>({
    trial_id: site?.trial_id || "",
    version_name: site?.version_name || "",
    status: site?.status || "draft",
    tags: site?.tags || [],
    notes: site?.notes || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const dataToSave =
        mode === "edit" && site ? { ...formData, id: site.id } : formData;
      await onSave(dataToSave);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save site selection");
    } finally {
      setSaving(false);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((tag) => tag !== tagToRemove) || [],
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">
          {mode === "edit"
            ? "Edit Site Selection"
            : "Create New Site Selection"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trial ID *
              </label>
              <input
                type="text"
                required
                value={formData.trial_id}
                onChange={(e) =>
                  setFormData({ ...formData, trial_id: e.target.value })
                }
                placeholder="e.g., NCT12345678"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Version Name *
              </label>
              <input
                type="text"
                required
                value={formData.version_name}
                onChange={(e) =>
                  setFormData({ ...formData, version_name: e.target.value })
                }
                placeholder="e.g., v1.0, Initial, Q1-2025"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as
                      | "draft"
                      | "in_progress"
                      | "completed"
                      | "archived",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), handleAddTag())
                  }
                  placeholder="Add a tag..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Additional notes or comments..."
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: SiteSelection | null;
  loading: boolean;
  onConfirm: () => Promise<void>;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  site,
  loading,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Confirm Delete</h2>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete site selection "
          {site?.site_selection_uq_id}" (Trial: {site?.trial_id})? This action
          cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Page Component
export default function SiteSelectionsPage() {
  const [data, setData] = useState<SiteSelection[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const FILTERS_STORAGE_KEY = "site-selections-table-filters";
  const [selectedSite, setSelectedSite] = useState<SiteSelection | null>(null);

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
        { value: "draft", label: "Draft" },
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
      const response = await filterSiteSelectionsAPI({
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

  const handleEditButton = (row: SiteSelection) => {
    setSelectedSite(row);
    setEditMode(true);
    setShowModal(true);
  };

  const handleDeleteButton = (row: SiteSelection) => {
    setSelectedSite(row);
    setShowDeleteModal(true);
  };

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

  const onSave = async (data: SiteSelectionForm & { id?: number }) => {
    setLoading(true);

    try {
      if (editMode && data.id) {
        await updateSiteSelectionAPI(data.id, {
          trial_id: data.trial_id,
          version_name: data.version_name,
          status: data.status,
          tags: data.tags,
          notes: data.notes,
        });
      } else {
        await createSiteSelectionAPI({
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
      await deleteSiteSelectionAPI(selectedSite.id);
      setShowDeleteModal(false);
      await fetchSites(false);
    } catch (error) {
      console.error("Failed to delete site selection:", error);
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: "bg-gray-100 text-gray-800",
      in_progress: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      archived: "bg-yellow-100 text-yellow-800",
    };

    const labels = {
      draft: "Draft",
      in_progress: "In Progress",
      completed: "Completed",
      archived: "Archived",
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          styles[status as keyof typeof styles] || styles.draft
        }`}
      >
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const columns = [
    {
      label: "Selection ID",
      accessor: "site_selection_uq_id",
      sortable: true,
      renderCell: (row: SiteSelection, value: string) => (
        <span className="font-mono text-sm" title={value}>
          {value}
        </span>
      ),
    },
    {
      label: "Trial ID",
      accessor: "trial_id",
      sortable: true,
      renderCell: (row: SiteSelection, value: string) => (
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
      sortable: true,
      renderCell: (row: SiteSelection, value: string) => getStatusBadge(value),
    },
    {
      label: "Trial Info",
      accessor: "trial_info",
      sortable: false,
      renderCell: (row: SiteSelection, value: any) => (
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
      renderCell: (row: SiteSelection, value: string[]) => (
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
      renderCell: (row: SiteSelection, value: number) => (
        <span className="text-sm">{value !== undefined ? value : "-"}</span>
      ),
    },
    {
      label: "Created At",
      accessor: "created_at",
      sortable: true,
      renderCell: (row: SiteSelection, value: string) => formatDate(value),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: SiteSelection) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditButton(row),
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
        <h2 className="text-lg font-medium text-gray-800">Site Selections</h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage all site selections in the system.
        </p>
      </div>
      <div className="flex-1 min-h-0">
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
      </div>
      <SiteSelectionModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        site={selectedSite}
        onSave={onSave}
        mode={editMode ? "edit" : "add"}
      />
      <DeleteConfirmModal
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
