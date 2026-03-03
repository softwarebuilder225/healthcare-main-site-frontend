"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  getTrialDetail,
  getKnowledgeBaseList,
  deleteKnowledgeBase,
  updateKnowledgeBase,
} from "@/app/api/my-trials/apb";
import { convertSingleOptions } from "@/utils";
import { AutocompleteOption } from "@/types/pipelines";
import { MyTrial } from "@/types/my-trials";

interface KnowledgeBaseItem {
  id: number;
  kb_id: number;
  trial_id: number;
  module_id: number | null;
  deliverable_id: number | null;
  section_id: number | null;
  scope: string;
  source_type: string;
  title: string | null;
  url: string | null;
  nct_id: string | null;
  file_name: string | null;
  tags: string[] | null;
  notes: string | null;
}

export default function MyTrialDeliverableSectionKnowledgeBasePage({
  params,
}: {
  params: { trialId: number; moduleId: number; deliverableId: number; sectionId: number };
}) {
  const router = useRouter();
  const { trialId, moduleId, deliverableId, sectionId } = params;

  const FILTERS_STORAGE_KEY = "knowledge-base-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "title",
      label: "Title",
      chipLabel: "Title",
      type: "text" as const,
      value: "",
    },
    {
      key: "source_type",
      label: "Source Type",
      chipLabel: "Source",
      type: "autocomplete" as const,
      value: "",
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

  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);
  const [knowledgeBaseData, setKnowledgeBaseData] = useState<KnowledgeBaseItem[]>([]);

  const [filterTags, setFilterTags] = useState<AutocompleteOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Delete state
  const [rowToDelete, setRowToDelete] = useState<KnowledgeBaseItem | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit (update tags/notes) state
  const [rowToEdit, setRowToEdit] = useState<KnowledgeBaseItem | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editNotes, setEditNotes] = useState("");
  const [editTags, setEditTags] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  const columns = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: KnowledgeBaseItem) =>
        row.url ? (
          <a
            href={row.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
          >
            {row.title}
          </a>
        ) : (
          <span>{row.title}</span>
        ),
      width: "600px",
    },
    {
      label: "Source",
      accessor: "source_type",
      sortable: true,
      width: "150px",
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: true,
      renderCell: (row: KnowledgeBaseItem) => (
        <span className="text-sm text-gray-700">{row.notes ?? ""}</span>
      ),
      width: "400px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: KnowledgeBaseItem) => (
        <span className="text-sm text-gray-700">
          {row.tags?.join(", ") ?? ""}
        </span>
      ),
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: KnowledgeBaseItem) => {
        const buttons = [
          {
            icon: (
              <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />
            ),
            onClick: () => {
              setRowToEdit(row);
              setEditNotes(row.notes ?? "");
              setEditTags((row.tags ?? []).join(", "));
              setShowEditModal(true);
            },
            ariaLabel: "edit-knowledge-base",
            title: "Edit",
          },
          {
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setRowToDelete(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "delete-knowledge-base",
            title: "Delete",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "100px",
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchKnowledgeBaseDashboard(false),
          fetchMyTrialsDetail(),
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
      await fetchKnowledgeBaseDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const { tags = [] } = await agenticPlatformGeneralFilterValues({
        module: "knowledge_base_dashboard",
        deliverable_id: deliverableId,
      });

      setFilterTags(convertSingleOptions(tags));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchKnowledgeBaseDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          document_name: undefined,
          source_type: undefined,
        }
        : {
          document_name:
            (filters.find((f) => f.key === "title")?.value as string) ||
            undefined,
          source_type:
            ((filters.find((f) => f.key === "source_type")?.value as string) ||
            undefined) as "research_agent" | "ctgov" | "data_hub" | undefined,
        };

      const { knowledge_base_items = [], pagination: paginationResponse = {} } =
        await getKnowledgeBaseList({
          trial_id: Number(trialId),
          deliverable_id: Number(deliverableId),
          section_id: Number(sectionId),
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "id",
          sort_dir: "desc",
          ...payload,
        });

      setKnowledgeBaseData(knowledge_base_items);
      setPagination((p) => ({
        ...p,
        total: paginationResponse.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch knowledge base entries");
    }
  };

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await getTrialDetail(Number(trialId));
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial detail");
    }
  };

  const handleConfirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      await deleteKnowledgeBase({
        trial_id: Number(trialId),
        kb_id: rowToDelete.kb_id,
        module_id: moduleId ? Number(moduleId) : undefined,
        deliverable_id: deliverableId ? Number(deliverableId) : undefined,
        section_id: sectionId ? Number(sectionId) : undefined,
      });
      setKnowledgeBaseData((prev) => prev.filter((r) => r.id !== rowToDelete.id));
    } catch (err: any) {
      console.error(err?.message || "Failed to delete knowledge base entry");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setRowToDelete(null);
    }
  };

  const handleSaveEdit = async () => {
    if (!rowToEdit) return;
    setIsSavingEdit(true);
    try {
      const tagsArray = editTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await updateKnowledgeBase({
        trial_id: Number(trialId),
        kb_id: rowToEdit.kb_id,
        module_id: moduleId ? Number(moduleId) : undefined,
        deliverable_id: deliverableId ? Number(deliverableId) : undefined,
        section_id: sectionId ? Number(sectionId) : undefined,
        tags: tagsArray.length ? tagsArray : undefined,
        notes: editNotes || undefined,
      });
      setKnowledgeBaseData((prev) =>
        prev.map((r) =>
          r.id === rowToEdit.id
            ? { ...r, notes: editNotes, tags: tagsArray }
            : r
        )
      );
      setShowEditModal(false);
      setRowToEdit(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to update knowledge base entry");
    } finally {
      setIsSavingEdit(false);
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
    await fetchKnowledgeBaseDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchKnowledgeBaseDashboard(true);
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

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: (trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId)) + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: "Sections",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Knowledge Base" },
  ];

  const buttons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {
        router.push(
          `/kscribe/${trialId}/${moduleId}/${deliverableId}/${sectionId}/kb/add`
        );
      },
      ariaLabel: "add-knowledge-base",
      title: "Add Knowledge Base",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <Table
          id={"knowledge-base-table"}
          columns={columns}
          data={knowledgeBaseData}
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

      {rowToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setRowToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          title="Confirm Delete"
          description={
            <>
              Are you sure you want to delete <b>{rowToDelete.title || `KB #${rowToDelete.kb_id}`}</b> from the knowledge base?
            </>
          }
          loading={isDeleting}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
        />
      )}

      <Modal
        isOpen={showEditModal}
        onClose={() => {
          if (!isSavingEdit) {
            setShowEditModal(false);
            setRowToEdit(null);
          }
        }}
        title="Edit Knowledge Base Entry"
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              title="Cancel"
              onClick={() => {
                setShowEditModal(false);
                setRowToEdit(null);
              }}
              disabled={isSavingEdit}
            />
            <Button
              variant="primary"
              title={isSavingEdit ? "Saving..." : "Save"}
              onClick={handleSaveEdit}
              disabled={isSavingEdit}
            />
          </div>
        }
      >
        <div className="px-4 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags <span className="text-gray-400 font-normal">(comma-separated)</span>
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              placeholder="e.g. oncology, phase-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Add notes..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
