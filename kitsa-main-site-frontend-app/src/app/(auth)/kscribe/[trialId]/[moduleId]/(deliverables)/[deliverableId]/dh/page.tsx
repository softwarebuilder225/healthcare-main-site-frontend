"use client";

import React from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import ToggleSwitch from "@/components/ui/ToggleSwitch";

import UploadDocumentsModal from "../../../dh/UploadModal";

import { type HubRow, formatFileSize } from "../../../dh/types";
import { useDataHub } from "./useDataHub";

export default function MyTrialDataHubPage({
  params,
}: {
  params: { trialId: number; moduleId: string; deliverableId: string };
}) {
  const { trialId, moduleId, deliverableId: deliverableIdParam } = params;
  const numericTrialId = Number(trialId);
  const numericModuleId = Number(moduleId);
  const deliverableId = Number(deliverableIdParam);

  const {
    trialDetails,
    loading,
    tableLoading,
    deliverableName,
    activeTab,
    setActiveTab,
    hubRows,
    setHubRows,
    deliverableOptions,
    availableTags,
    deliverableRows,
    hubPagination,
    deliverablePagination,
    rowToDelete,
    setRowToDelete,
    showDeleteModal,
    setShowDeleteModal,
    isDeleting,
    handleConfirmDelete,
    uploadModalOpen,
    setUploadModalOpen,
    uploadModalMode,
    setUploadModalMode,
    editingRow,
    setEditingRow,
    handleUploadModalSave,
    assocSavingIds,
    embeddingSavingIds,
    filters,
    handleFilterChange,
    handleApplyFilters,
    handleResetFilters,
    handleRemoveFilter,
    handleTagsSave,
    handleNotesSave,
    handleAssocDeliverablesSave,
    handleMakeSearchable,
    showDocumentViewer,
    selectedDocument,
    handleOpenDocument,
    handleCloseDocumentViewer,
  } = useDataHub({
    trialId: numericTrialId,
    moduleId: numericModuleId,
    deliverableId,
  });

  // ---------------------------------------------------------------------------
  // Column definitions
  // ---------------------------------------------------------------------------

  const hubColumnsAll = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: HubRow) => (
        <button
          type="button"
          className="text-sm text-primary hover:underline font-medium"
          onClick={() => handleOpenDocument(row)}
        >
          {row.title}
        </button>
      ),
    },
    {
      label: "Associated Deliverables",
      accessor: "associatedDeliverables",
      sortable: false,
      renderCell: (row: HubRow, value: any, onEdit: (val: any) => void) => (
        <div>
          <Autocomplete
            fullWidth
            isMulti
            options={deliverableOptions}
            value={row.associatedDeliverables || []}
            placeholder="Select deliverables"
            loading={assocSavingIds.has(row.id)}
            isDisabled={assocSavingIds.has(row.id)}
            onChange={(selected: any) => {
              const next = Array.isArray(selected)
                ? selected
                : selected
                  ? [selected]
                  : [];
              setHubRows((prev) =>
                prev.map((r) =>
                  r.id === row.id ? { ...r, associatedDeliverables: next } : r
                )
              );
              if (onEdit) onEdit(next);
              handleAssocDeliverablesSave(row, next);
            }}
            menuPortalTarget={
              typeof window !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      ),
    },
    {
      label: "Category",
      accessor: "category",
      sortable: true,
      renderCell: (row: HubRow) => (
        <span className="text-sm text-foreground">{row.category}</span>
      ),
    },
    {
      label: "Source",
      accessor: "source",
      sortable: true,
      renderCell: (row: HubRow) => (
        <span className="text-sm text-foreground">{row.source}</span>
      ),
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: HubRow,
        _value: any,
        onEdit: (val: string[]) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, tags: payload.tags || [] } : f
              )
            );
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={(val: string[]) => {
            setHubRows((prev) =>
              prev.map((f) => (f.id === row.id ? { ...f, tags: val } : f))
            );
            onEdit(val);
            handleTagsSave(row, val);
          }}
          value={row.tags || []}
        />
      ),
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: true,
      editable: true,
      renderCell: (row: HubRow, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={async (_payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, notes: value || "" } : f
              )
            );
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          onSave={(val?: string) => {
            handleNotesSave(row, val || "");
          }}
        />
      ),
    },
    {
      label: "File Size",
      accessor: "file_size_bytes",
      sortable: false,
      renderCell: (row: HubRow) => (
        <span className="text-sm text-muted-foreground">
          {formatFileSize(row.file_size_bytes)}
        </span>
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: HubRow) => {
        const buttons = [
          {
            icon: (
              <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />
            ),
            onClick: () => {
              setEditingRow(row);
              setUploadModalMode("edit");
              setUploadModalOpen(true);
            },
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
        ];
        return <ActionCell buttons={buttons} />;
      },
    },
    {
      label: "Searchable",
      accessor: "is_searchable",
      renderCell: (row: HubRow) => {
        const isSearchable = row.is_searchable ?? false;
        const isSaving = embeddingSavingIds.has(row.id);
        const buttons = [
          {
            icon: null,
            onClick: () => { },
            ariaLabel: "toggle-knowledge-base",
            render: (
              <div
                title={
                  isSearchable ? "Searchable" : "Make Searchable"
                }
                className="flex items-center gap-1"
              >
                <ToggleSwitch
                  checked={isSearchable}
                  disabled={isSaving || isSearchable}
                  onChange={() => {
                    if (!isSearchable) {
                      handleMakeSearchable(row);
                    }
                  }}
                  className="h-4 w-8"
                />
                {isSaving && (
                  <span className="animate-spin text-primary text-xs">
                    <Icon icon="mdi:loading" width="14" height="14" />
                  </span>
                )}
              </div>
            ),
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  const hubColumnsDeliverable = hubColumnsAll.filter(
    (col) => col.accessor !== "associatedDeliverables"
  );

  // ---------------------------------------------------------------------------
  // Breadcrumbs / tabs
  // ---------------------------------------------------------------------------

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title:
        trialDetails?.trial_display_id ||
        String(trialId),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: deliverableName || "",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Data Hub" },
  ];

  const tabs = [
    {
      key: "deliverable",
      label: deliverableName || "",
      count: deliverablePagination.total,
    },
    { key: "all", label: "All Data", count: hubPagination.total },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Data Hub"
        title={
          !trialDetails
            ? "..."
            : trialDetails.trial_title
              ? `${trialDetails.trial_id || trialDetails?.trial_display_id}: ${trialDetails.trial_title}`
              : trialDetails.trial_id || trialDetails?.trial_display_id || "..."
        }
      />
      <MainCard
        className="relative w-full p-[20px] flex-1"
        border={true}
      >

        {/* Tabs + Upload button */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <nav className="flex space-x-1 overflow-x-auto" aria-label="Tabs">
            {tabs.map((t) => {
              const isActive = activeTab === (t.key as "deliverable" | "all");
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() =>
                    setActiveTab(t.key as "deliverable" | "all")
                  }
                  className={`whitespace-nowrap py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-[#212121] hover:text-foreground hover:border-border"
                    }`}
                >
                  {t.label}
                  {typeof t.count === "number" && (
                    <span
                      className={`ml-2 text-xs ${isActive ? "text-primary" : "text-muted-foreground"
                        }`}
                    >
                      ({t.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <div className="sm:shrink-0">
            <Button
              variant="secondary"
              title="Upload File"
              onClick={() => setUploadModalOpen(true)}
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        {loading ? (
          <div className="min-h-[200px] flex items-center justify-center">
            <Spin size="medium" color="#1677ff" />
          </div>
        ) : (
          <div className="space-y-6">
            <section className="border border-border rounded-lg p-4 mt-4">
              {activeTab === "all" && (
                <Table
                  id="document-hub-table-all"
                  columns={hubColumnsAll}
                  data={hubRows}
                  loading={tableLoading}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onApplyFilters={handleApplyFilters}
                  onResetFilters={handleResetFilters}
                  onRemoveFilter={handleRemoveFilter}
                  pagination={hubPagination}
                />
              )}

              {activeTab === "deliverable" && (
                <div className="space-y-2">
                  <Table
                    id="document-hub-table-deliverable"
                    columns={hubColumnsDeliverable}
                    data={deliverableRows}
                    loading={tableLoading}
                    filters={filters}
                    staticFilterChips={
                      deliverableName
                        ? [`Associated Deliverable: ${deliverableName}`]
                        : []
                    }
                    onFilterChange={handleFilterChange}
                    onApplyFilters={handleApplyFilters}
                    onResetFilters={handleResetFilters}
                    onRemoveFilter={handleRemoveFilter}
                    pagination={deliverablePagination}
                  />
                </div>
              )}
            </section>
          </div>
        )}
      </MainCard>

      {/* Upload / Edit modal */}
      <UploadDocumentsModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setEditingRow(null);
          setUploadModalMode("add");
        }}
        onSave={handleUploadModalSave}
        mode={uploadModalMode}
        initialRow={
          editingRow
            ? {
              id: editingRow.id,
              title: editingRow.title,
              category: editingRow.category,
              source: editingRow.source || "",
              tags: editingRow.tags || [],
              notes: editingRow.notes || "",
              file_name: editingRow.file_name || "",
              associatedDeliverables:
                editingRow.associatedDeliverables || [],
            }
            : null
        }
        tagOptions={availableTags.map((t) => String(t.value))}
        categoryOptions={(filters.find((f) => f.key === "category")?.options || []).map((o: any) => String(o.value))}
        sourceOptions={(filters.find((f) => f.key === "source")?.options || []).map((o: any) => String(o.value))}
        deliverableOptions={deliverableOptions}
      />

      {/* Delete confirm */}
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
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{rowToDelete.title}</b> document?
            </>
          }
          loading={isDeleting}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
        />
      )}

      {/* Document Viewer modal */}
      <Modal
        isOpen={showDocumentViewer}
        onClose={handleCloseDocumentViewer}
        title="Document Viewer"
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button
              variant="primary"
              title="Close"
              onClick={handleCloseDocumentViewer}
              className="px-6 py-2"
            />
          </div>
        }
      >
        <div className="px-6 py-6">
          {selectedDocument && (
            <DocumentViewer
              src={selectedDocument.src}
              fileName={selectedDocument.file_name}
              fileSizeBytes={selectedDocument.file_size_bytes}
              className="w-full"
              showPreview={true}
              compact={true}
              onDownload={() => {
                console.log(
                  `📄 [DataHub] Document downloaded: ${selectedDocument.file_name}`
                );
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
