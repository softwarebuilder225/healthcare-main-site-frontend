"use client";

import React, { useState } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import Table from "@/components/ui/table/Table";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import ConfirmModal from "@/components/ui/ConfirmModal";
import type { FilterField } from "@/types";

import {
  defaultFilters,
  FILTERS_STORAGE_KEY,
  MOCK_DOCUMENTS,
  MOCK_STATUS_OPTIONS,
  type GDDocument,
  type GenerationStatus,
} from "./_types";

// ─── Props ────────────────────────────────────────────────────────────────────
interface DocumentsTableProps {
  generationStatus: GenerationStatus;
  showAgentPanel: boolean;
  onGenerateClick: () => void;
}

// ─── DocumentsTable ───────────────────────────────────────────────────────────
export function DocumentsTable({
  generationStatus,
  showAgentPanel,
  onGenerateClick,
}: DocumentsTableProps) {
  // ── Document data ──
  const [data, setData] = useState<GDDocument[]>(MOCK_DOCUMENTS);

  // ── Delete flow ──
  const [rowToDelete, setRowToDelete] = useState<GDDocument | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Knowledge-base toggle ──
  const [kbSavingIds, setKbSavingIds] = useState<Set<number>>(new Set());
  const [rowToRemoveFromKB, setRowToRemoveFromKB] = useState<GDDocument | null>(null);
  const [showKBRemoveModal, setShowKBRemoveModal] = useState(false);

  // ── Filters ──
  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try { return JSON.parse(stored); } catch { /* ignore */ }
      }
    }
    return defaultFilters;
  });

  // ── Pagination ──
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: MOCK_DOCUMENTS.length,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) => setPagination((p) => ({ ...p, pageSize })),
  });

  // ── Filter handlers ──
  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined")
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined")
      localStorage.removeItem(FILTERS_STORAGE_KEY);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" || f.type === "select" || f.type === "autocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  // ── Columns ──
  const columns = [
    {
      label: "Document",
      accessor: "document_title",
      sortable: true,
      renderCell: (row: GDDocument) => (
        <div className="flex items-center gap-2">
          <Icon icon="mdi:file-document-outline" color="#1890ff" width="18" height="18" />
          <span className="font-medium">{row.document_title}</span>
        </div>
      ),
    },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      renderCell: (row: GDDocument) => (
        <StatusCell
          row={row}
          readonly={true}
          availableStatus={MOCK_STATUS_OPTIONS}
          defaultValue={row.status || "Draft"}
        />
      ),
      width: "140px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: GDDocument) => (
        <ActionCell
          buttons={[
            {
              icon: <Icon icon="mdi:eye-outline" color="#1890ff" width="16" height="16" />,
              onClick: () => { },
              ariaLabel: "view-document",
              title: "View",
            },
            {
              icon: <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />,
              onClick: () => { },
              ariaLabel: "edit-document",
              title: "Edit",
            },
            {
              icon: <DeleteOutlined className="text-[#EF4444]" />,
              onClick: () => {
                setRowToDelete(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "delete-document",
              title: "Delete",
            },
          ]}
        />
      ),
      width: "140px",
    },
    {
      label: "Data Hub",
      accessor: "data_hub",
      renderCell: (row: GDDocument) => {
        const isInKB = row.in_kb ?? false;
        const isSaving = kbSavingIds.has(row.id);
        return (
          <ActionCell
            buttons={[
              {
                icon: null,
                onClick: () => { },
                ariaLabel: "toggle-knowledge-base",
                render: (
                  <div
                    title={isInKB ? "Added to Knowledge Base" : "Add to Knowledge Base"}
                    className="flex items-center gap-1"
                  >
                    <ToggleSwitch
                      checked={isInKB}
                      disabled={isSaving}
                      onChange={() => {
                        if (isInKB) {
                          setRowToRemoveFromKB(row);
                          setShowKBRemoveModal(true);
                        } else {
                          setKbSavingIds((prev) => new Set(prev).add(row.id));
                          setTimeout(() => {
                            setData((prev) =>
                              prev.map((r) => (r.id === row.id ? { ...r, in_kb: true } : r))
                            );
                            setKbSavingIds((prev) => {
                              const s = new Set(prev);
                              s.delete(row.id);
                              return s;
                            });
                          }, 500);
                        }
                      }}
                      className="h-4 w-8"
                    />
                    {isSaving && (
                      <span className="animate-spin text-[#1677ff] text-xs">
                        <Icon icon="mdi:loading" width="14" height="14" />
                      </span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        );
      },
      width: "140px",
    },
  ];

  return (
    <>
      <Table
        id="kscribe-trial-sections-gd-table"
        columns={columns}
        data={data}
        loading={false}
        pagination={pagination}
        filters={filters}
        buttons={[
          {
            type: "Button",
            icon: <PlusOutlined />,
            title:
              generationStatus === "complete" || generationStatus === "error"
                ? "Regenerate"
                : "Generate New",
            variant: "primary",
            disabled: showAgentPanel,
            onClick: onGenerateClick,
          },
        ]}
        onFilterChange={handleFilterChange}
        onApplyFilters={() => { }}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
        isColumnVisibilityEnabled={false}
      />

      {/* Delete confirmation */}
      {rowToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setRowToDelete(null);
            }
          }}
          onConfirm={() => {
            setIsDeleting(true);
            setTimeout(() => {
              setData((prev) => prev.filter((r) => r.id !== rowToDelete.id));
              setIsDeleting(false);
              setShowDeleteModal(false);
              setRowToDelete(null);
            }, 500);
          }}
          title="Confirm to delete"
          description={
            <>Are you sure to delete the <b>{rowToDelete.document_title}</b> document?</>
          }
          loading={isDeleting}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
        />
      )}

      {/* KB remove confirmation */}
      {rowToRemoveFromKB && (
        <ConfirmModal
          isOpen={showKBRemoveModal}
          onClose={() => {
            setShowKBRemoveModal(false);
            setRowToRemoveFromKB(null);
          }}
          onConfirm={() => {
            setData((prev) =>
              prev.map((r) =>
                r.id === rowToRemoveFromKB.id ? { ...r, in_kb: false } : r
              )
            );
            setShowKBRemoveModal(false);
            setRowToRemoveFromKB(null);
          }}
          title="Remove from Knowledge Base"
          description={
            <>
              Are you sure you want to remove{" "}
              <b>{rowToRemoveFromKB.document_title}</b> from the Knowledge Base?
            </>
          }
          confirmText="Remove"
          cancelText="Cancel"
        />
      )}
    </>
  );
}
