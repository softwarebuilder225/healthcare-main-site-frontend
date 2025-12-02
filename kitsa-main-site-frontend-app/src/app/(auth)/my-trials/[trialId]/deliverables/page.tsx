"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { SaveOutlined, LoadingOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import { showSuccessToast } from "@/components/ui/Toast";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  getTrialDetail,
  updateTrial,
  getTrialDeliverables,
  updateTrialDeliverables,
  getAvailableDeliverables,
  updateDeliverable,
} from "@/app/api/my-trials/apb";
import type { MyTrial, DeliverableRow } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import AddDocumentsModal from "./AddDocumentsModal";
import EditDocumentModal from "./EditDocumentModal";

export default function MyTrialDeliverablesPage() {
  const params = useParams();
  const trialId = params.trialId as string;
  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Table visible data (current page from backend)
  const [visibleDocuments, setVisibleDocuments] = useState<DeliverableRow[]>(
    []
  );

  // Selection (IDs) – used by modal and table if needed
  const [selectedDocuments, setSelectedDocuments] = useState<number[]>([]);

  // Add Document modal state
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [isSavingDocuments, setIsSavingDocuments] = useState(false);
  const [searchDocuments, setSearchDocuments] = useState("");
  const [isLoadingAvailableDocs, setIsLoadingAvailableDocs] = useState(false);

  // Raw available-deliverables response cache
  const [availableDeliverablesRaw, setAvailableDeliverablesRaw] = useState<
    any[] | null
  >(null);

  // Edit Document modal state
  const [showEditDocumentModal, setShowEditDocumentModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState<DeliverableRow | null>(
    null
  );
  const [isSavingEditDocument, setIsSavingEditDocument] = useState(false);

  const userData =
    typeof window !== "undefined" ? localStorage.getItem("user-data") : null;
  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch {
      return false;
    }
  }, [userData]);

  // Derived docs for modal (memoized)
  const availableDocsForModal = useMemo<DeliverableRow[]>(() => {
    if (!availableDeliverablesRaw) return [];
    return availableDeliverablesRaw.map((d: any, idx: number) => ({
      // Use real deliverable_id when present; otherwise assign a unique negative temp id
      id: d.deliverable_id != null ? d.deliverable_id : -(idx + 1),
      deliverable_uq_id: d.deliverable_uq_id,
      name: d.name,
      description: d.description,
      stage: d.stage,
      category: d.category,
      notes: d.notes,
      tags: d.tags || [],
      status: undefined,
      created_at: undefined,
      updated_at: undefined,
    }));
  }, [availableDeliverablesRaw]);

  // ---- helpers: fetch detail, deliverables, filters ----

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
      setNotes(responseData?.notes || "");
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchDeliverables = async (page: number, pageSize: number) => {
    try {
      const resp = await getTrialDeliverables(numericTrialId, {
        page: page - 1, // backend is 0-based
        limit: pageSize,
      });

      const deliverables: DeliverableRow[] = (resp?.deliverables || []).map(
        (d: any) => ({
          id: d.id,
          deliverable_uq_id: d.deliverable_uq_id,
          name: d.name,
          description: d.description,
          stage: d.stage,
          category: d.category,
          notes: d.notes,
          tags: d.tags || [],
          status: d.status,
          created_at: d.created_at,
          updated_at: d.updated_at,
        })
      );

      setVisibleDocuments(deliverables);

      // Init selection with currently added deliverables (their DB IDs)
      setSelectedDocuments(deliverables.map((d) => d.id));

      // Update total from backend pagination
      const totalItems = resp?.pagination?.total_items ?? 0;
      setPagination((p) => ({ ...p, total: totalItems }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setStatusOptions(convertStatusFilterOptions(resp?.status || []));
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status/tag options:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTrialDetail(),
          fetchDeliverables(pagination.page, pagination.pageSize),
          fetchFilterOptions(),
        ]);
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTrialId]);

  // ---- notes handlers ----

  const handleChangeNotes = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setNotes(e.target.value);
  };

  const handleUpdateNotes = async () => {
    setIsNoteUpdating(true);
    try {
      await updateTrial(numericTrialId, { notes });
      showSuccessToast("Notes updated successfully");
      await fetchTrialDetail();
    } catch (err: any) {
      console.error(err?.message || "Failed to update notes");
    } finally {
      setIsNoteUpdating(false);
    }
  };

  // ---- table pagination ----

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Fetch when page or pageSize changes (backend-based)
  useEffect(() => {
    fetchDeliverables(pagination.page, pagination.pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.pageSize]);

  // ---- modal logic: load available deliverables, select, save ----

  const openAddDocumentModal = async () => {
    setShowAddDocumentModal(true);
    try {
      setIsLoadingAvailableDocs(true);
      const resp = await getAvailableDeliverables(numericTrialId);
      const raw = resp?.deliverables || [];
      setAvailableDeliverablesRaw(raw);
      const initialSelectedIds = raw
        .filter((d: any) => d.is_added && d.deliverable_id != null)
        .map((d: any) => d.deliverable_id as number);
      setSelectedDocuments(initialSelectedIds);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch available deliverables");
    } finally {
      setIsLoadingAvailableDocs(false);
    }
  };

  const toggleSelectDocument = (docId: number) => {
    setSelectedDocuments((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const removeDocument = (docId: number) => {
    setSelectedDocuments((prev) => prev.filter((id) => id !== docId));
  };

  const handleSaveDocuments = async () => {
    setIsSavingDocuments(true);
    try {
      // Map selected deliverable IDs back to deliverable_uq_ids using memoized docs
      const selected = availableDocsForModal.filter((d) =>
        selectedDocuments.includes(d.id)
      );
      const deliverable_uq_ids = selected.map((d) => d.deliverable_uq_id);

      await updateTrialDeliverables(numericTrialId, deliverable_uq_ids);

      // Refresh table deliverables from backend
      await fetchDeliverables(pagination.page, pagination.pageSize);

      showSuccessToast("Documents selection saved.");
      setShowAddDocumentModal(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to save documents selection");
    } finally {
      setIsSavingDocuments(false);
    }
  };

  const handleOpenEditDocument = (row: DeliverableRow) => {
    setEditingDocument(row);
    setShowEditDocumentModal(true);
  };

  const handleSaveEditDocument = async (payload: {
    description?: string;
    stage?: string;
    category?: string;
    notes?: string;
    status?: string;
    tags?: string[];
  }) => {
    if (!editingDocument) return;
    setIsSavingEditDocument(true);

    const chosenStatus = payload.status;

    // Optimistic
    setVisibleDocuments(prev =>
      prev.map(d =>
        d.id === editingDocument.id
          ? {
              ...d,
              description: payload.description ?? d.description,
              stage: payload.stage ?? d.stage,
              category: payload.category ?? d.category,
              notes: payload.notes ?? d.notes,
              status: payload.status ?? d.status,
              tags: payload.tags ?? d.tags,
            }
          : d
      )
    );

    try {
      await updateDeliverable(editingDocument.id, payload);
      const beforeStatus = chosenStatus;
      await fetchDeliverables(pagination.page, pagination.pageSize);
      // Reapply if backend stale
      if (beforeStatus) {
        setVisibleDocuments(prev =>
          prev.map(d =>
            d.id === editingDocument.id ? { ...d, status: beforeStatus } : d
          )
        );
      }
      showSuccessToast("Document updated successfully.");
      setShowEditDocumentModal(false);
      setEditingDocument(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to update deliverable");
    } finally {
      setIsSavingEditDocument(false);
    }
  };

  // ---- table columns & header ----
  // (keep your existing columns; only shortened here for brevity)
  const columns = [
    {
      label: "Document",
      accessor: "name",
      renderCell: (row: DeliverableRow) => {
        const displayTitle = row.name;
        return (
          <Button
            variant="primary"
            title={displayTitle}
            onClick={() => {
              window.open(
                `/my-trials/${trialId}/deliverables/${row.id}/section`,
                "_blank"
              );
            }}
            className="text-black text-[0.75rem] py-[0.25rem] w-full"
          />
        );
      },
      width: "320px",
      sortable: true,
    },
    {
      label: "Description",
      accessor: "description",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">{row.description || ""}</span>
      ),
      sortable: true,
      width: "320px",
    },
    {
      label: "Regulatory Stage",
      accessor: "stage",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">{row.stage || ""}</span>
      ),
      sortable: true,
      width: "120px",
    },
    {
      label: "Category",
      accessor: "category",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">{row.category || ""}</span>
      ),
      sortable: true,
      width: "100px",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          key={`${row.id}-${row.status}`} // force remount on status change
          row={row}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, status: string) => ({ status })}
          availableStatus={statusOptions}
          className={"min-w-[130px]"}
          onSave={(newStatus: string) => {
            setVisibleDocuments((prev) =>
              prev.map((d) =>
                d.id === row.id ? { ...d, status: newStatus } : d
              )
            );
          }}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: DeliverableRow,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          // Optimistically reflect saved notes in parent state too
          onSave={(newNotes: string) => {
            onEdit(newNotes);
            setVisibleDocuments((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, notes: newNotes } : d))
            );
          }}
        />
      ),
      sortable: true,
      width: "450px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: DeliverableRow,
        _value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          value={row.tags || []}
          onSave={(newTags: string[]) => {
            onEdit(newTags);
            setVisibleDocuments((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, tags: newTags } : d))
            );
          }}
        />
      ),
      width: "100px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: DeliverableRow) => {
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
            onClick: () => {},
            ariaLabel: "trial-edit",
            title: "Edit Trial",
          },
          {
            icon: (
              <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />
            ),
            onClick: () => handleOpenEditDocument(row),
            ariaLabel: "trial-edit",
            title: "Edit Document",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  const tableButtons = isKitsaAdmin
    ? [
        {
          onClick: openAddDocumentModal,
          ariaLabel: "add-document",
          title: "Add Document",
          variant: "primary" as const,
        },
      ]
    : [];

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: trialDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}`,
    },
    { title: "Deliverables" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
              ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
              : trialDetails.trial_id
          }
          subheading={"KScribe Design Studio"}
        />

        {/* Trial Header */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          <div className="col-span-12">
            <hr className="border-gray-300 my-3" />
          </div>

          <div className="col-span-12 lg:col-span-9">
            {trialDetails?.conditions &&
              Array.isArray(trialDetails?.conditions) && (
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0">
                    <h6 className="text-sm font-medium text-gray-900 whitespace-nowrap">
                      Conditions:
                    </h6>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {trialDetails.conditions
                        .slice(0, 15)
                        .map((condition: string, index: number) => (
                          <Chip
                            key={index}
                            label={condition}
                            status="tag"
                            className="text-xs"
                          />
                        ))}
                      {trialDetails.conditions.length > 15 && (
                        <span className="text-xs text-gray-500">
                          +{trialDetails.conditions.length - 15} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
          </div>

          <div className="col-span-12 lg:col-span-3 flex justify-end">
            <div className="flex items-center gap-2 w-full max-w-[400px]">
              <div className="flex-1">
                <TextField
                  multiple
                  rows={2}
                  placeholder="Notes"
                  value={notes}
                  onChange={handleChangeNotes}
                  variant="primary"
                  className="w-full"
                />
              </div>
              <button
                onClick={handleUpdateNotes}
                disabled={!notes.trim() || isNoteUpdating}
                className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="save-notes"
              >
                {isNoteUpdating ? <LoadingOutlined /> : <SaveOutlined />}
              </button>
            </div>
          </div>
        </div>

        <Table
          id="my-trial-deliverables-table"
          columns={columns}
          data={visibleDocuments}
          loading={loading}
          filters={[]}
          buttons={tableButtons}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onResetFilters={() => {}}
          onRemoveFilter={() => {}}
          pagination={pagination}
        />
      </MainCard>

      <AddDocumentsModal
        isOpen={showAddDocumentModal}
        onClose={() => setShowAddDocumentModal(false)}
        allDocuments={availableDocsForModal}
        selectedDocuments={selectedDocuments}
        onToggleSelect={toggleSelectDocument}
        onRemoveSelected={removeDocument}
        searchValue={searchDocuments}
        onSearchChange={setSearchDocuments}
        onSave={handleSaveDocuments}
        isSaving={isSavingDocuments}
        isLoading={isLoadingAvailableDocs}
      />

      <EditDocumentModal
        isOpen={showEditDocumentModal}
        onClose={() => {
          setShowEditDocumentModal(false);
          setEditingDocument(null);
        }}
        document={editingDocument}
        isSaving={isSavingEditDocument}
        statusOptions={statusOptions}
        availableTags={availableTags}
        onSave={handleSaveEditDocument}
      />
    </div>
  );
}
